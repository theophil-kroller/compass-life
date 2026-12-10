/** Locked-shell update check; no access to vault, no cache deletion. */
export async function checkLockedUpdate233({manual=false,safe=()=>true,report=()=>{},nav=globalThis.navigator,reload=()=>globalThis.location.reload()}={}){
 if(!safe())return 'deferred';
 if(!nav?.onLine){if(manual)report('Offline · Update später prüfen');return 'offline';}
 try{
  if(manual)report('App-Version wird geprüft …');
  const reg=await nav.serviceWorker?.getRegistration();
  if(!reg){if(manual&&safe()){report('App wird neu geladen …');reload();}return 'no-registration';}
  await reg.update();
  if(reg.installing||reg.waiting){if(manual)report('Update wird vorbereitet · ggf. erneut tippen');return 'pending';}
  if(manual&&safe()){report('App wird neu geladen …');reload();return 'reload';}
  return 'checked';
 }catch{if(manual)report('Update nicht erreichbar · erneut versuchen');return 'failed';}
}
