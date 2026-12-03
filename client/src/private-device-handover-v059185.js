/** Explicit guarded switch from receiver to source for the E2EE finance/health mirror.
 * No network code here: caller must obtain and authenticate encrypted cloud data.
 * Fail closed on missing source data or local/remote discrepancies.
 */
import { PRIVATE_KINDS, privateSection } from './private-device-sync-v30.js';

function stable(value) {
  if(Array.isArray(value)) return value.map(stable);
  if(value && typeof value === 'object') {
    const result = {};
    for(const key of Object.keys(value).sort()) result[key] = stable(value[key]);
    return result;
  }
  return value;
}
export function samePrivateData185(a,b) {
  return JSON.stringify(stable(a)) === JSON.stringify(stable(b));
}
export function verifyHandoverSection185(state, kind, remote, plain, salt) {
  if(!PRIVATE_KINDS.includes(kind)) throw Error('Unbekannter privater Cloud-Bereich.');
  if(!remote || !Number.isSafeInteger(Number(remote.version)) || Number(remote.version) < 1)
    throw Error('Cloud-Kopie für '+kind+' fehlt oder ist unvollständig. Keine Übernahme.');
  if(!salt || remote.salt !== salt)
    throw Error('Cloud-Kopie für '+kind+' verwendet einen anderen Schlüssel. Keine Übernahme.');
  if(!plain || typeof plain !== 'object' || Array.isArray(plain) || !samePrivateData185(privateSection(state,kind),plain))
    throw Error('Lokale '+kind+'-Daten weichen von der Cloud ab. Erst sicher abgleichen und sichern. Keine Übernahme.');
  return Number(remote.version);
}
