/** 0.5.91.76 · stable, loss-resistant merge of imported Smart-Tape check-ins.
 * Measurement fingerprint deduplicates separately imported copies of the same
 * actual reading (not measurements taken on different timestamps).
 * Pure and commutative; never synthesizes a shoulder/waist pairing.
 */
const arr=x=>Array.isArray(x)?x:[];
const str=x=>String(x??'');
const revision=x=>str(x?.updatedAt||x?.createdAt||x?.at||x?.day||'');
const stable=x=>JSON.stringify(x);
const pick=(a,b)=>{
 if(!a)return b;if(!b)return a;
 const cmp=revision(a).localeCompare(revision(b));
 if(cmp)return cmp>0?a:b;
 if(a.deleted!==b.deleted)return a.deleted===true?a:b;
 return stable(a)>=stable(b)?a:b;
};
const fingerprint=x=>x?.regionId&&x?.source&&Number.isFinite(x?.valueCm)&&x?.at
 ?[str(x.source),str(x.regionId),str(x.sourceLocalTime||x.at),Number(x.valueCm).toFixed(2),str(x.method),str(x.protocol)].join('|')
 :null;
const sort=(a,b)=>str(a?.day||str(a?.at).slice(0,10)).localeCompare(str(b?.day||str(b?.at).slice(0,10)))||str(a?.at).localeCompare(str(b?.at))||str(a?.regionId).localeCompare(str(b?.regionId))||str(a?.id).localeCompare(str(b?.id));
export function mergeBodyTapeJournal76(local=[],remote=[]){
 const ids=new Map();
 for(const row of [...arr(local),...arr(remote)]){
  if(!row||typeof row!=='object'||!row.id)continue;
  ids.set(row.id,pick(ids.get(row.id),row));
 }
 const fingerprints=new Map(),legacy=[];
 for(const row of [...ids.values()].sort(sort)){
  const key=fingerprint(row);
  if(!key){legacy.push(row);continue;}
  const existing=fingerprints.get(key);
  const selected=pick(existing,row);
  fingerprints.set(key,selected);
 }
 return [...legacy,...fingerprints.values()].sort(sort);
}
