/** E2EE journal merge for healthspan191. Raw measurements only, no derived scores.
 * Versioned logical fields, deterministic tie break, persistent deletion markers.
 * Legacy fields retain their available dates; undated values are not stamped at import.
 */
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const arr=x=>Array.isArray(x)?x:[];
const safe=k=>typeof k==='string'&&k.length>0&&k.length<=250&&!['__proto__','constructor','prototype'].includes(k);
const iso=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d(?:\.\d+)?Z)?$/.test(x)&&Number.isFinite(Date.parse(x))?new Date(x).toISOString():'';
const stable=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const key=(...p)=>JSON.stringify(p);
const max=(...xs)=>xs.map(iso).sort().at(-1)||'';
const EPOCH='1970-01-01T00:00:00.000Z';
function flatten(box){
 const m=new Map();if(!box)return m;
 if(box.version!==1||!Array.isArray(box.measurements))throw Error('Unbekanntes Healthspan-Datenformat; Abgleich nicht durchgeführt.');
 const p=obj(box.profile);
 const put=(path,value,stamp='')=>{if(path.every(safe)&&value!==undefined)m.set(key(...path),{value,stamp:(value===null||value==='')?EPOCH:iso(stamp)||EPOCH,deleted:false});};
 for(const [k,v] of Object.entries(p)){
  if(k==='experiments207')continue;
  if(['interheart209','coach206'].includes(k)&&v&&typeof v==='object'&&!Array.isArray(v)){
   for(const [f,val] of Object.entries(v))put(['profile',k,f],val,k==='interheart209'?v.day:v.updatedAt);
  }else put(['profile',k],v,k.startsWith('screen')||k==='chronicAssessmentDay'?max(p.chronicAssessmentDay,p.updatedAt):max(p.updatedAt,p.assessmentDay));
 }
 for(const name of ['measurements','labArchive192'])for(const r of arr(box[name]))if(r&&safe(r.id))put([name,r.id],r,r.updatedAt||r.createdAt||r.day);
 for(const e of arr(p.experiments207))if(e&&safe(e.id)){
  for(const [f,v] of Object.entries(e))if(f!=='checkins')put(['experiment',e.id,f],v, f==='stopReason'||f==='stoppedDay'?e.stoppedDay:e.createdDay);
  for(const [d,v] of Object.entries(obj(e.checkins)))put(['checkin',e.id,d],v,d);
 }
 // Persisted revision metadata applies to present fields; tombstones survive absence.
 for(const [k,meta] of Object.entries(obj(box.sync212))){
  let path;try{path=JSON.parse(k);}catch{continue;}
  if(!Array.isArray(path)||!path.every(safe)||key(...path)!==k||!validPath(path)||!iso(meta?.stamp))continue;
  if(meta.deleted===true)m.set(k,{stamp:iso(meta.stamp),deleted:true});
  else if(m.has(k))m.get(k).stamp=iso(meta.stamp);
 }
 return m;
}
function validPath(p){return (p[0]==='profile'&&(p.length===2&&p[1]!=='experiments207'||p.length===3&&['interheart209','coach206'].includes(p[1])))||(['measurements','labArchive192'].includes(p[0])&&p.length===2)||(['experiment','checkin'].includes(p[0])&&p.length===3);}
const blank=v=>v===null||v==='';
function winner(a,b){if(!a)return b;if(!b)return a;if(a.stamp!==b.stamp)return a.stamp>b.stamp?a:b;if(a.deleted!==b.deleted)return a.deleted?a:b;if(a.deleted)return a;
 // Same-day legacy records have no ordering; prefer a known response over an empty one.
 if(blank(a.value)!==blank(b.value))return blank(a.value)?b:a;
 return stable(a.value)>=stable(b.value)?a:b;
}
function materialize(m){
 const p={},measurements=[],lab=[],experiments=new Map(),sync212={};
 const exp=id=>{if(!experiments.has(id))experiments.set(id,{id,checkins:{}});return experiments.get(id);};
 for(const [k,r] of [...m].sort(([a],[b])=>a<b?-1:a>b?1:0)){
  const [type,id,field]=JSON.parse(k);
  if(r.stamp)sync212[k]={stamp:r.stamp,...(r.deleted?{deleted:true}:{})};
  if(r.deleted)continue;const v=JSON.parse(stable(r.value));
  if(type==='profile'){if(field===undefined)p[id]=v;else{p[id]=obj(p[id]);p[id][field]=v;}}
  else if(type==='measurements')measurements.push(v);
  else if(type==='labArchive192')lab.push(v);
  else if(type==='experiment')exp(id)[field]=v;
  else if(type==='checkin')exp(id).checkins[field]=v;
 }
 if(experiments.size)p.experiments207=[...experiments.values()].filter(e=>e.kind&&e.start);
 return {version:1,profile:p,measurements,...(lab.length||[...m.keys()].some(k=>k.startsWith('["labArchive192",'))?{labArchive192:lab}:{}),...(Object.keys(sync212).length?{sync212}:{})};
}
export function mergeHealthspan212(a,b){if(!a&&!b)return undefined;const out=flatten(a);for(const [k,r] of flatten(b))out.set(k,winner(out.get(k),r));return materialize(out);}
/** Called before local durability even offline/unpaired. No change => no metadata writes. */
export function stampHealthspanChanges212(before,after,now=new Date().toISOString()){
 if(stable(before)===stable(after))return after;
 if(!after&&!before)return after;
 const old=flatten(before),next=flatten(after);let changed=false;
 // A previously deleted row can be deliberately reimported. Compare live raw data
 // without its inherited tombstone, and issue a new revision for the explicit change.
 const raw=flatten(after?{...after,sync212:{}}:undefined);
 for(const k of new Set([...old.keys(),...raw.keys()])){
  const a=old.get(k),b=raw.get(k);if((!a||a.deleted)&&!b)continue;
  if(a&&!a.deleted&&b&&stable(a.value)===stable(b.value)){next.set(k,a);continue;}
  const prior=max(a?.stamp,next.get(k)?.stamp);const t=iso(now);if(!t)throw Error('Ungültiger Healthspan-Zeitstempel.');
  const stamp=prior>=t?new Date(Date.parse(prior)+1).toISOString():t;
  next.set(k,b?{value:b.value,stamp,deleted:false}:{stamp,deleted:true});changed=true;
 }
 return changed?materialize(next):after;
}
