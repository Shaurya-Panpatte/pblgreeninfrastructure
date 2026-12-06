export const fresh = () => ({version:1,intro:false,region:0,npcs:[],finds:regionsFinds(),completed:[],final:0,won:false,seconds:0});
const regionsFinds = () => Array.from({length:6},()=>[]);
const read = (key,fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key,value) => {
  try { localStorage.setItem(key,JSON.stringify(value)); } catch {}
};
const slot = 'greenhaven-campaign-v1';
export const load = () => {
  const save = read(slot,null);
  return save?.version === 1 && Array.isArray(save.finds) ? save : null;
};
export const save = value => write(slot,value);
export const settings = read('greenhaven-settings',{music:true,sound:true});
export const saveSettings = () => write('greenhaven-settings',settings);
let audio, beat = 0;
export function unlockAudio() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(()=>{});
}
function tone(note,duration,volume,delay=0,type='sine'){
  if (audio?.state !== 'running') return;
  const start=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
  osc.type=type; osc.frequency.value=440*2**((note-69)/12);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain).connect(audio.destination); osc.start(start); osc.stop(start+duration+.02);
}
export function sound(kind='tap'){
  if (!settings.sound) return;
  const notes={step:[43],tap:[72],build:[60,67],complete:[64,67,72],unlock:[67,72,76],award:[60,64,67,72]}[kind];
  notes.forEach((n,i)=>tone(n,kind==='step'?.09:.24,kind==='step'?.018:.055,i*.09,'triangle'));
}
setInterval(()=>{
  if (!settings.music || document.hidden || audio?.state!=='running') return;
  const melody=[60,64,67,69,67,64,62,67,57,60,64,67,65,64,62,55];
  if (beat%4===0) tone([48,43,45,41][Math.floor(beat/4)%4],1.7,.023);
  tone(melody[beat%16],.77,.027); beat++;
},480);
