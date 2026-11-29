/** Pure device-sync readiness and dual-channel orchestration.
 * User data never enters this module; E2EE transports are supplied as callbacks.
 */
export function privateSyncReadiness177({unlocked=false,online=true,configured=true,authenticated=false,hasKey=false,mode=null}={}){
 if(!unlocked)return {ready:false,reason:'locked',help:'Bitte zuerst deinen bisherigen lokalen Tresor entsperren. Keine Neueinrichtung nötig.'};
 if(!online)return {ready:false,reason:'offline',help:'Dieses Gerät ist offline. Sobald die Verbindung wiederhergestellt ist, den Abgleich erneut starten.'};
 if(!configured)return {ready:false,reason:'configured',help:'Die Cloud-Konfiguration fehlt. Unter System → Cloud-Verbindung zunächst die vorhandene Compass-Konfiguration prüfen.'};
 if(!authenticated)return {ready:false,reason:'login',help:'Die Compass-Cloud-Sitzung fehlt oder ist abgelaufen. Unter System → Cloud-Verbindung bitte erneut anmelden. Das Tresor-Passwort allein ersetzt diese Serversitzung derzeit nicht.'};
 if(!hasKey||!['source','receiver'].includes(mode))return {ready:false,reason:'key',help:'Dieser Tresor hat keinen aktiven verschlüsselten Geräteabgleich. Unter System → Privater Geräteabgleich den vorhandenen Geräte-Schlüssel wieder verbinden. Bitte keinen neuen Tresor erstellen und keine Cloud-Kopien löschen.'};
 return {ready:true,reason:'ready',help:'Beide verschlüsselten Datenkanäle können geprüft werden.'};
}
export async function reconcilePrivateStreams177({mode,publishHealth,receiveHealth,syncJournal}={}){
 if(!['source','receiver'].includes(mode)||typeof publishHealth!=='function'||typeof receiveHealth!=='function'||typeof syncJournal!=='function')throw Error('Ungültige Geräteabgleich-Konfiguration.');
 const result={healthOk:false,healthError:'',journalOk:false,journalError:'',allOk:false};
 try{await (mode==='source'?publishHealth():receiveHealth());result.healthOk=true;}
 catch(error){result.healthError=String(error?.message||error||'unbekannter Fehler');}
 // One broken channel must never prevent the other from preserving its changes.
 try{const ok=await syncJournal();result.journalOk=ok===true;if(!result.journalOk)result.journalError='Cloud hat den Trainings-/Smart-Tape-Abgleich nicht bestätigt.';}
 catch(error){result.journalError=String(error?.message||error||'unbekannter Fehler');}
 result.allOk=result.healthOk&&result.journalOk;
 return result;
}
