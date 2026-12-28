/** Compass .40.25.11 · Restore the existing premium front/back muscle atlas
 * in the already compiled full-source entry without changing the legacy
 * strength-insights module (which the historical bridge/test chain consumes).
 * Read-only rendering. The same classified session model drives both views.
 */
import {strengthInsightsView as strengthLegacyView,strengthPeriod} from './strength-insights-v57728.js';
import {strengthPremiumMap} from './strength-premium-v57738.js';
import './strength-hypertrophy-v059277.css';
import {exerciseProgressionView141} from './strength-exercise-progression-v059141.js';
import {guidedWeightCorrectionView122} from './strength-set-corrections-v059122.js';

export function strengthInsightsView(state,opts={}){
 const {range='28',today,side='front'}=opts;
 const html=strengthLegacyView(state,opts);
 const from=html.indexOf('<div class="str728-visual">');
 const to=html.indexOf('<p class="str728-note"><strong>Wichtig:',from);
 if(from<0||to<from||html.indexOf('<div class="str728-visual">',from+1)!==-1)
  throw Error('Premium-Muskelkarte: historische Silhouetten-Integrationsstelle hat sich geändert.');
 const period=strengthPeriod(state,{range,today});
 // Reuse the anatomical atlas already shipped for Compass; the atlas itself
 // renders both sides and offers individual muscle details on hover/focus.
 const loadPeriod=strengthPeriod(state,{range:'all',today});
 const atlas=strengthPremiumMap(period,null,'strength',side,loadPeriod,state);
 const withoutSilhouette=html.slice(0,from)+atlas+'\n '+html.slice(to);
 // Garmin set details are brought in by Smart Import and joined by Activity ID.
 // Keep the Muscle Map read-only here so no separate manual assignment panel
 // competes with the automatic import path.
 const withJournal=withoutSilhouette.replace('<div class="str728-stats">',guidedWeightCorrectionView122(state,{garminSessions:period.sessions})+'\n <div class="str728-stats">');
 // Put the large interactive muscle atlas directly after the V-Taper tab, before all stats,
 // tables and editing controls. The exercise-based load progression follows the atlas.
 const opening='<div class="str728-root" aria-label="Compass Krafttraining und Muskelkarte">';
 if(withJournal.split(opening).length!==2||withJournal.split(atlas).length!==2)
  throw Error('Muskelkarte: Prioritäts-Insertion kann nicht eindeutig bestimmt werden.');
 const remainder=withJournal.replace(atlas,'');
 const ordered=remainder.replace(opening,opening+'\n'+atlas+'\n'+exerciseProgressionView141(period)+'\n');
 // Two maps are visible together: the old one-side-only toggle is misleading.
 return ordered.replace(/<div class="str728-ranges" role="group" aria-label="Körperansicht">[\s\S]*?<\/div>/,
  '<span class="c4011-both-sides">Vorder- und Rückseite gleichzeitig</span>');
}
