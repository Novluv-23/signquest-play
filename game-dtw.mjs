import {prepare} from "./dtw.mjs?v=06";

// Classification has no access to the current beat. Even out-of-song signs
// from the enabled lab extension can win the match, but can't earn points.
export function gamePool(samples, references, prefs, keys) {
  const included=word=>keys.includes(word)||prefs.expanded===true;
  const personal=samples.filter(s=>included(s.word)).map(prepare);
  return personal.concat(references.filter(r=>included(r.word) && (prefs[r.id]??!r.candidate))
    .map(r=>({...prepare(r),origin:r.label})));
}
export function judgeable(chart, lo, hi, pool, tap) {
  const enabled=new Set(pool.map(template=>template.word));
  return chart.flatMap((n,i)=>i>=lo && i<=hi && (tap||enabled.has(n.key))?[i]:[]);
}

// A 320 ms beat doesn't contain an entire sign. Keep the real camera window
// running across cues and allow completion after the visual note has passed.
// t is the media timestamp sampled with the video frame, before inference.
export function deadline(at, close, rate, note) {
  // A held lyric has room to finish the gesture anywhere in the phrase.
  return Math.max(close, at+2.85*rate, (note?.holdUntil??0)+.85*rate);
}
export function cameraStart(note,open,rate){
  return Math.max(0,Math.min(note.showAt??open,open,note.at-.88*rate));
}
export function scoreBeat(hit, t, run, notes, results, open, close) {
  const center=t-hit.ms*run.rate/2000;
  let nearest=null;
  for(const i of run.scored) {
    if(results[i] || notes[i].key!==hit.word) continue;
    const start=cameraStart(notes[i],open(i),run.rate);
    if(t<start || t>deadline(notes[i].at,close(i),run.rate,notes[i])) continue;
    if(center<start-.16*run.rate) continue;
    if(!nearest||Math.abs(center-notes[i].at)<Math.abs(center-notes[nearest.index].at))
      nearest={index:i,center};
  }
  return nearest;
}

// The first confirmed suffix can still include the preceding sign. For up to
// 900 ms, refine that *same* event with an equally good or better confirmed
// suffix. Never re-use a scored event or re-time a long held pose.
export function trackBeat(tracker, event, frameTime, mediaTime, run, notes, results, open, close) {
  if(tracker.lastHit!==frameTime || !tracker.confirmed) return null;
  const hit=tracker.confirmed;
  if(event) run.events.push({...hit,t:mediaTime,first:frameTime});
  const item=run.events.at(-1);
  if(!item || item.index!==undefined || frameTime-item.first>900 ||
      item.word!==hit.word || item.track!==hit.track || hit.distance>item.distance+.025) return null;
  const beat=scoreBeat(hit,mediaTime,run,notes,results,open,close);
  if(beat) Object.assign(item,hit,{t:mediaTime,index:beat.index});
  return beat;
}
