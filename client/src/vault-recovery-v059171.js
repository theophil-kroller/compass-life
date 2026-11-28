/** Password-only recovery of an already-uploaded encrypted Compass vault.
 * A lookup capability is deterministically derived on-device from the vault passphrase.
 * No passphrase, cleartext, or vault decryption key is sent to the server.
 * Treat locator as a bearer secret. An attacker who guesses the passphrase can fetch
 * a ciphertext backup; use a genuinely strong, unique vault passphrase.
 */
const te=new TextEncoder();
export const RECOVERY_PART_CHARS=160000;
// Keep 3 encrypted revisions within typical D1 free-tier storage; avoid Workers 128 MB
// memory / D1 50 MB result caps by never assembling the complete blob server-side.
export const RECOVERY_MAX_BYTES=90000000;
export const RECOVERY_MAX_PARTS=Math.ceil(RECOVERY_MAX_BYTES/RECOVERY_PART_CHARS);
const RECOVERY_CONCURRENCY=6;
async function mapLimited(count,limit,task){
 let next=0;const results=new Array(count);
 const workers=Array.from({length:Math.min(count,limit)},async()=>{
  while(next<count){const i=next++;results[i]=await task(i);}
 });
 await Promise.all(workers);return results;
}
const SALT=te.encode('compass-life/vault-recovery/password-only/locator/v1');
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
export function isLocator(value){return typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);}
export async function recoveryLocator(passphrase){
 if(typeof passphrase!=='string'||passphrase.length<12||passphrase.length>1024)throw Error('Passphrase erforderlich (mindestens 12 Zeichen).');
 const material=await crypto.subtle.importKey('raw',te.encode(passphrase),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:SALT,iterations:750000,hash:'SHA-256'},material,256);
 return hex(new Uint8Array(bits));
}
export function backupParts(bundle){
 if(bundle?.application!=='Compass'||bundle?.vaultVersion!==1||!bundle?.meta?.salt||!bundle?.payload?.data)throw Error('Kein gültiger verschlüsselter Compass-Tresor.');
 const raw=JSON.stringify(bundle);
 if(te.encode(raw).length>RECOVERY_MAX_BYTES)throw Error('Der verschlüsselte Tresor übersteigt 90 MB; für diesen Umfang ist ein R2-Backup erforderlich. Bitte vorerst lokal exportieren.');
 const parts=[];for(let i=0;i<raw.length;i+=RECOVERY_PART_CHARS)parts.push(raw.slice(i,i+RECOVERY_PART_CHARS));
 return {raw,parts};
}
async function hash(raw){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(raw))));}
async function call(apiUrl,path,options={}){
 if(!/^https:\/\//.test(apiUrl))throw Error('Sichere Cloud-Verbindung ist nicht konfiguriert.');
 const response=await fetch(apiUrl.replace(/\/$/,'')+path,{cache:'no-store',...options});
 let data={};try{data=await response.json();}catch{}
 if(!response.ok){
  const stage=path.endsWith('/begin')?'Start des Uploads':path.endsWith('/part')?'Hochladen eines Tresor-Teils':path.endsWith('/commit')?'Abschluss des Uploads':'Abruf';
  const code=String(data.error||'server-error');
  const help=response.status>=500
   ?`${stage}: Cloud-Datenbank nicht bereit oder Kapazität erreicht (${code}, HTTP ${response.status}). Bitte Cloudflare-Worker und D1-Migration prüfen; deinen lokalen Tresor NICHT löschen.`
   :response.status===404?'Noch keine verschlüsselte Cloud-Tresorsicherung gefunden.'
   :response.status===401?'Cloud-Anmeldung für die Sicherung abgelaufen.'
   :`Cloud-Tresor: ${code} (${response.status}) beim ${stage}`;
  const error=new Error(help);error.status=response.status;error.phase=stage;throw error;
 }
 return data;
}
export async function cloudBackupVault(apiUrl,sessionToken,locator,bundle,onProgress){
 if(!/^cs1_[0-9a-f]{64}$/.test(sessionToken||'')||!isLocator(locator))throw Error('Cloud-Sicherung: Sitzung oder Wiederherstellungsschlüssel fehlt.');
 const {raw,parts}=backupParts(bundle);
 const id=hex(crypto.getRandomValues(new Uint8Array(16)));
 const common={method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+sessionToken}};
 await call(apiUrl,'/api/vault-recovery/begin',{...common,body:JSON.stringify({locator,id,parts:parts.length,length:te.encode(raw).length,hash:await hash(raw)})});
 let uploaded=0;
 await mapLimited(parts.length,RECOVERY_CONCURRENCY,async index=>{
   const part=parts[index];
   await call(apiUrl,'/api/vault-recovery/part',{...common,body:JSON.stringify({locator,id,index,part,sha256:await hash(part)})});
   uploaded++;onProgress?.(uploaded,parts.length);
 });
 const result=await call(apiUrl,'/api/vault-recovery/commit',{...common,body:JSON.stringify({locator,id})});
 return {at:result.at,partCount:parts.length};
}
export async function cloudRecoverVault(apiUrl,locator){
 if(!isLocator(locator))throw Error('Wiederherstellungsschlüssel ungültig.');
 const listing=await call(apiUrl,`/api/vault-recovery/${locator}`);
 for(const snapshot of listing.versions||[]){
   if(!/^[a-f0-9]{32}$/.test(snapshot.id)||!Number.isInteger(snapshot.parts)||snapshot.parts<1||snapshot.parts>RECOVERY_MAX_PARTS)continue;
   try{
     const pieces=await mapLimited(snapshot.parts,RECOVERY_CONCURRENCY,async i=>{
       const result=await call(apiUrl,`/api/vault-recovery/${locator}/${snapshot.id}/${i}`);
       if(typeof result.part!=='string'||result.part.length>RECOVERY_PART_CHARS)throw Error('Beschädigter Tresor-Teil.');
       return result.part;
     });
     const raw=pieces.join('');
     if(te.encode(raw).length>RECOVERY_MAX_BYTES||await hash(raw)!==snapshot.hash)throw Error('Prüfsumme des Cloud-Tresors stimmt nicht.');
     const backup=JSON.parse(raw);
     backupParts(backup);return backup;
   }catch(ex){if(snapshot===listing.versions.at(-1))throw ex;}
 }
 return null;
}
