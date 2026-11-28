/** Opaque encrypted vault snapshot storage for one-owner Compass.
 * UPLOAD requires the existing Cloudflare bearer session; RECOVERY uses
 * an unguessable password-derived capability, never a plaintext password.
 */
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const locatorOK=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const idOK=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
const hashOK=locatorOK;
const te=new TextEncoder();
const MAX_RECOVERY_BYTES=90000000;
const MAX_RECOVERY_PARTS=Math.ceil(MAX_RECOVERY_BYTES/160000);
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
async function parseBody(req,max){const raw=await req.text();if(raw.length>max)throw Error('too-large');return JSON.parse(raw);}
/** The remote D1 migration may not have been applied although Pages/Worker deployed.
 * Bootstrap only on an authenticated /begin, never on anonymous recovery GETs.
 * CREATE IF NOT EXISTS is compatible with later applying migration 0021.
 */
const VAULT_SCHEMA_DDL=[
 `CREATE TABLE IF NOT EXISTS vault_recovery_snapshots (
   id TEXT PRIMARY KEY, locator TEXT NOT NULL, owner_sub TEXT NOT NULL,
   parts INTEGER NOT NULL, byte_length INTEGER NOT NULL, sha256 TEXT NOT NULL,
   status TEXT NOT NULL DEFAULT 'staging', created_at TEXT NOT NULL, completed_at TEXT)`,
 'CREATE INDEX IF NOT EXISTS idx_vault_recovery_locator ON vault_recovery_snapshots(locator,status,completed_at)',
 `CREATE TABLE IF NOT EXISTS vault_recovery_parts (
   snapshot_id TEXT NOT NULL REFERENCES vault_recovery_snapshots(id) ON DELETE CASCADE,
   part_index INTEGER NOT NULL, part TEXT NOT NULL, PRIMARY KEY(snapshot_id,part_index))`
];
async function ensureVaultRecoverySchema(db){
 // SQLite's catalog is readable even when migration 0021 is not installed.
 // The bound lookup avoids accidentally relying on an inaccessible table.
 const snapshot=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind('vault_recovery_snapshots').first();
 const chunks=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind('vault_recovery_parts').first();
 if(snapshot&&chunks)return;
 for(const ddl of VAULT_SCHEMA_DDL)await db.prepare(ddl).run();
 // Verify both tables before accepting any ciphertext.
 const ready=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind('vault_recovery_snapshots').first();
 const readyParts=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").bind('vault_recovery_parts').first();
 if(!ready||!readyParts)throw Error('vault schema was not installed');
}
function vaultStorageError(error,phase){
 const message=String(error?.message||'');
 const code=/no such table/i.test(message)?'vault-schema-unavailable'
  :/quota|limit exceeded|database or disk is full|SQLITE_FULL|maximum database size/i.test(message)?'vault-storage-capacity-reached'
  :'vault-storage-unavailable';
 // Log only a safe classification, NOT passwords, ciphertext, locators, SQL bound args.
 console.error('Compass vault storage',code,phase,String(error?.name||'Error').slice(0,60));
 return json({error:code,phase},503);
}
async function vaultRecoveryPublicInner(req,env){
 if(req.method!=='GET')return json({error:'method-not-allowed'},405);
 const parts=new URL(req.url).pathname.split('/').filter(Boolean),locator=parts[2];
 if(!locatorOK(locator))return json({error:'not-found'},404);
 if(parts.length===3){
   const rows=await env.DB.prepare("SELECT id,parts,sha256,completed_at FROM vault_recovery_snapshots WHERE locator=? AND status='ready' ORDER BY completed_at DESC LIMIT 3").bind(locator).all();
   if(!rows.results?.length)return json({error:'not-found'},404);
   return json({versions:rows.results.map(row=>({id:row.id,parts:row.parts,hash:row.sha256,at:row.completed_at}))});
 }
 if(parts.length!==5||!idOK(parts[3])||!/^\d{1,3}$/.test(parts[4]))return json({error:'not-found'},404);
 const index=Number(parts[4]);
 const row=await env.DB.prepare("SELECT part FROM vault_recovery_parts WHERE snapshot_id=? AND part_index=? AND EXISTS(SELECT 1 FROM vault_recovery_snapshots WHERE id=? AND locator=? AND status='ready')").bind(parts[3],index,parts[3],locator).first();
 return row?json({part:row.part}):json({error:'not-found'},404);
}
async function vaultRecoveryPrivateInner(req,env,identity){
 if(req.method!=='POST')return json({error:'method-not-allowed'},405);
 let body;try{body=await parseBody(req,350000);}catch{return json({error:'invalid-json-or-too-large'},400);}
 if(!locatorOK(body?.locator)||!idOK(body?.id))return json({error:'invalid-id'},400);
 const owner=identity.sub, path=new URL(req.url).pathname;
 if(path.endsWith('/begin')){
   await ensureVaultRecoverySchema(env.DB);
   if(!Number.isInteger(body.parts)||body.parts<1||body.parts>MAX_RECOVERY_PARTS||!Number.isInteger(body.length)||body.length<1||body.length>MAX_RECOVERY_BYTES||!hashOK(body.hash))return json({error:'invalid-manifest'},400);
   const now=new Date().toISOString();
   const expired=new Date(Date.now()-86400000).toISOString();
   // Clear unfinished uploads after one day; finished backups are kept (last three).
   const abandoned=await env.DB.prepare("SELECT id FROM vault_recovery_snapshots WHERE owner_sub=? AND status='staging' AND created_at<? LIMIT 50").bind(owner,expired).all();
   for(const row of abandoned.results||[])await env.DB.prepare('DELETE FROM vault_recovery_snapshots WHERE id=? AND owner_sub=?').bind(row.id,owner).run();
   await env.DB.prepare("INSERT INTO vault_recovery_snapshots(id,locator,owner_sub,parts,byte_length,sha256,status,created_at) VALUES(?,?,?,?,?,?,'staging',?)").bind(body.id,body.locator,owner,body.parts,body.length,body.hash,now).run();
   return json({ok:true});
 }
 const snapshot=await env.DB.prepare('SELECT * FROM vault_recovery_snapshots WHERE id=? AND locator=? AND owner_sub=?').bind(body.id,body.locator,owner).first();
 if(!snapshot||snapshot.status!=='staging')return json({error:'unknown-transfer'},404);
 if(path.endsWith('/part')){
   if(!Number.isInteger(body.index)||body.index<0||body.index>=snapshot.parts||typeof body.part!=='string'||body.part.length>160000)return json({error:'invalid-part'},400);
   // New clients authenticate each part before it becomes persistent. Older
   // 0.5.91.71 uploads without per-part hashes remain valid (backward compatibility).
   if(body.sha256!==undefined){
     if(!hashOK(body.sha256)||hex(new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(body.part))))!==body.sha256)return json({error:'part-hash-mismatch'},422);
   }
   await env.DB.prepare('INSERT OR REPLACE INTO vault_recovery_parts(snapshot_id,part_index,part) VALUES(?,?,?)').bind(body.id,body.index,body.part).run();
   return json({ok:true});
 }
 if(path.endsWith('/commit')){
   // Scalar SQL aggregates: do not SELECT/JOIN the complete ciphertext.
   // A single large query can exceed D1's 50 MB response or the Worker's 128 MB memory.
   const summary=await env.DB.prepare('SELECT COUNT(*) AS count, MIN(part_index) AS first, MAX(part_index) AS last, SUM(LENGTH(CAST(part AS BLOB))) AS bytes FROM vault_recovery_parts WHERE snapshot_id=?').bind(body.id).first();
   if(Number(summary?.count)!==snapshot.parts||Number(summary?.first)!==0||Number(summary?.last)!==snapshot.parts-1)return json({error:'parts-missing'},409);
   if(Number(summary?.bytes)!==snapshot.byte_length)return json({error:'integrity-mismatch'},422);
   // Every 0.5.91.72 part is hash-verified on upload; the receiver also checks
   // the manifest's end-to-end SHA-256 before attempting AES-GCM decryption.
   // Only an authenticated owner can create a snapshot; public reads see only completed ones.
   const at=new Date().toISOString();
   await env.DB.prepare("UPDATE vault_recovery_snapshots SET status='ready',completed_at=? WHERE id=? AND status='staging'").bind(at,body.id).run();
   const old=await env.DB.prepare("SELECT id FROM vault_recovery_snapshots WHERE owner_sub=? AND locator=? AND status='ready' ORDER BY completed_at DESC LIMIT -1 OFFSET 3").bind(owner,body.locator).all();
   for(const row of old.results||[])await env.DB.prepare('DELETE FROM vault_recovery_snapshots WHERE id=? AND owner_sub=?').bind(row.id,owner).run();
   return json({ok:true,at});
 }
 return json({error:'not-found'},404);
}

/** Return actionable, non-sensitive errors instead of generic HTTP 500. */
export async function vaultRecoveryPublic(req,env){
 if(!env?.DB?.prepare)return json({error:'vault-database-not-configured',phase:'read'},503);
 try{return await vaultRecoveryPublicInner(req,env);}
 catch(err){return vaultStorageError(err,'read');}
}
export async function vaultRecoveryPrivate(req,env,identity){
 if(!env?.DB?.prepare)return json({error:'vault-database-not-configured',phase:'write'},503);
 try{return await vaultRecoveryPrivateInner(req,env,identity);}
 catch(err){
  const phase=new URL(req.url).pathname.split('/').at(-1);
  return vaultStorageError(err,['begin','part','commit'].includes(phase)?phase:'write');
 }
}
