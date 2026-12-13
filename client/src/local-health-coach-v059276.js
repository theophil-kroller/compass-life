const number = new Intl.NumberFormat('de-AT', {maximumFractionDigits: 1});
const format = value => number.format(value);
function average(rows, key) {
 return rows.reduce((sum, row) => sum + row[key], 0) / rows.length;
}

export function homeProtocol276(rows, today) {
 const days = new Map();
 const end = Date.parse(today);
 let measurements = 0;
 for (const row of rows) {
  const age = (end - Date.parse(row.day)) / 86400000;
  if (!Number.isInteger(age) || age < 0 || age > 6 || row.deleted ||
      row.context !== 'home' || row.movement === 'yes' ||
      (row.position && !['seated', 'unknown'].includes(row.position)) ||
      !Number.isFinite(row.systolic) || !Number.isFinite(row.diastolic) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.measurementTime)) continue;
  const [hours, minutes] = row.measurementTime.split(':').map(Number);
  const slot = hours >= 5 && hours < 12 ? 'morning' : hours >= 17 ? 'evening' : 'extra';
  if (!days.has(row.day)) days.set(row.day, {morning: [], evening: [], extra: []});
  days.get(row.day)[slot].push({...row, minute: hours * 60 + minutes});
  measurements++;
 }
 const completed = [];
 let extras = 0;
 let observedDays = 0;
 const todaySlots = days.get(today);
 const complete = readings => {
  const minutes = new Set(readings.map(row => row.minute));
  return [...minutes].some(minute => minutes.has(minute + 1) || minutes.has(minute + 2));
 };
 for (const slots of days.values()) {
  extras += slots.extra.length;
  if (slots.morning.length || slots.evening.length) observedDays++;
  if (!complete(slots.morning) || !complete(slots.evening)) continue;
  completed.push({
   sys: (average(slots.morning, 'systolic') + average(slots.evening, 'systolic')) / 2,
   dia: (average(slots.morning, 'diastolic') + average(slots.evening, 'diastolic')) / 2
  });
 }
 const mean = completed.length >= 3 ? [average(completed, 'sys'), average(completed, 'dia')] : null;
 const above = Boolean(mean && (mean[0] >= 135 || mean[1] >= 85));
 const category = mean ? mean[0] >= 135 || mean[1] >= 85 ? 'hypertension' : mean[0] >= 120 || mean[1] >= 70 ? 'elevated' : 'nonElevated' : null;
 const categoryLabel = category === 'hypertension' ? 'Heim-Mittel an/über der Hypertonie-Schwelle' : category === 'elevated' ? 'Erhöhter Heimblutdruckbereich' : category === 'nonElevated' ? 'Nicht erhöhter Heimblutdruckbereich' : '';
 return {
  days: completed.length,
  observedDays,
  measurements,
  extras,
  morning: complete(todaySlots?.morning || []),
  evening: complete(todaySlots?.evening || []),
  mean,
  category,
  categoryLabel,
  above,
  summary: mean ? format(mean[0]) + ' / ' + format(mean[1]) + ' mmHg im Heimprotokoll' : '',
  interpretation: above ? 'Heimmittel an oder über der Schwelle von 135 systolisch oder 85 diastolisch. Verlauf und Messbedingungen ärztlich besprechen.' : ''
 };
}

export function recoveryCoach276(cardio) {
 const {hrv, nightHR, nightStress, sleep} = cardio.byId;
 const observations = [hrv, nightHR, nightStress, sleep].filter(metric => metric.flag);
 if (!observations.length) return null;
 const labels = {hrv:'Nacht-HRV niedriger', nightHR:'Schlafpuls höher', nightStress:'Nachtstress höher', sleep:'Schlaf kürzer'};
 const evidence = observations.map(metric => labels[metric.id] + ' (' + format(metric.mid) + ' statt ' + format(metric.ref) + ' ' + metric.unit + ')').join(' · ');
 const action = observations.length >= 2
  ? 'Plane heute einen Erholungsblock ein und prüfe, ob Schlaf oder Trainingsbelastung zuletzt vom Üblichen abwichen.'
  : 'Beobachte den Wert über die nächsten Nächte und prüfe ihn zusammen mit Schlaf und Belastung.';
 return {evidence, action};
}
