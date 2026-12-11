const chords = [
  [55,60,64,67,72,67,64,60], [53,57,60,65,69,65,60,57],
  [52,55,59,64,67,64,59,55], [55,59,62,65,71,65,62,59],
];
const effects = {
  ui:[380,520], error:[260,180], promise:[350,450,605], success:[390,490,585,785],
  soil:[145,118], gate:[330,213], pipe:[520,345], snap:[460,650], plant:[185,265,215],
  taxi:[145,220], rain:[150,120,95], step:[115], sand:[82], road:[145],
  'player-voice':[305], 'npc-voice':[238], warning:[350,270],
};
export function createAudio(getSettings) {
  let audio;
  let musicGain;
  let musicTimer;
  let beat = 0;
  function note(hz, at, length, gain, wave, bus = audio.destination) {
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = hz;
    volume.gain.setValueAtTime(.0001,at);
    volume.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),at + .012);
    volume.gain.exponentialRampToValueAtTime(.0001,at + length);
    oscillator.connect(volume).connect(bus);
    oscillator.start(at);
    oscillator.stop(at + length + .04);
  }
  function musicBeat() {
    if (!audio || audio.state !== 'running') return;
    const settings = getSettings();
    musicGain.gain.setTargetAtTime(settings.mute ? 0 : settings.music * .23, audio.currentTime, .07);
    if (settings.mute || !settings.music) return;
    const chord = chords[Math.floor(beat / 8) % chords.length];
    const at = audio.currentTime + .035;
    const hz = midi => 440 * 2 ** ((midi - 69) / 12);
    note(hz(chord[beat % 8]),at,.7,.12,'triangle',musicGain);
    if (beat % 4 === 0) note(hz(chord[0] - 12),at,1.1,.09,'sine',musicGain);
    if (beat % 8 === 5) note(hz(chord[3] + 12),at + .14,.35,.04,'sine',musicGain);
    beat++;
  }
  function activate() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!audio) {
      audio = new Audio();
      musicGain = audio.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (!musicTimer) {
      musicBeat();
      musicTimer = setInterval(musicBeat,375);
    }
  }
  function sound(name) {
    const settings = getSettings();
    if (!audio || settings.mute || !settings.effects || audio.state !== 'running') return;
    const sequence = effects[name] || effects.ui;
    const speech = name.includes('voice');
    const walking = ['step','sand','road'].includes(name);
    sequence.forEach((hz,i) => note(hz * (speech || walking ? .9 + Math.random()*.22 : 1),audio.currentTime+i*.055,
      speech ? .051 : walking ? .07 : .14,settings.effects*(speech ? .027 : walking ? .032 : .075),
      walking || speech ? 'triangle' : 'sine'));
  }
  function refresh() {
    if (audio && musicGain) musicGain.gain.setTargetAtTime(getSettings().mute ? 0 : getSettings().music * .23,audio.currentTime,.05);
  }
  document.addEventListener('visibilitychange',() => {
    if (!audio) return;
    if (document.hidden) audio.suspend().catch(() => {});
    else if (musicTimer) audio.resume().catch(() => {});
  });
  return {activate,sound,refresh};
}
