const AudioEngine = (() => {
  let soundEnabled = true;
  let audioCtx = null;
  let selectedVoice = null;
  const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  function initContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function loadBestLatinFemaleVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return;
    const preferredLangs = ['es-BO', 'es-PE', 'es-AR', 'es-CL', 'es-CO', 'es-MX', 'es-419', 'es-US', 'es-ES'];
    const femaleWords = ['female', 'mujer', 'camila', 'sofia', 'sofía', 'valentina', 'lucia', 'lucía', 'paulina', 'monica', 'mónica', 'sabina', 'helena', 'laura', 'google español'];
    const candidates = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
    candidates.sort((a, b) => {
      const aFem = femaleWords.some((k) => a.name.toLowerCase().includes(k)) ? 10 : 0;
      const bFem = femaleWords.some((k) => b.name.toLowerCase().includes(k)) ? 10 : 0;
      const aLang = preferredLangs.indexOf(a.lang) !== -1 ? (10 - preferredLangs.indexOf(a.lang)) : 1;
      const bLang = preferredLangs.indexOf(b.lang) !== -1 ? (10 - preferredLangs.indexOf(b.lang)) : 1;
      return (bFem + bLang) - (aFem + aLang);
    });
    selectedVoice = candidates[0] || voices[0] || null;
  }

  if ('speechSynthesis' in window) {
    loadBestLatinFemaleVoice();
    window.speechSynthesis.onvoiceschanged = loadBestLatinFemaleVoice;
  }

  function speak(text) {
    if (!soundEnabled || !text) return;
    initContext();
    if (!('speechSynthesis' in window)) return;
    if (!selectedVoice) loadBestLatinFemaleVoice();
    const synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    synth.cancel();

    const u = new SpeechSynthesisUtterance(String(text));
    window._techrepUtterance = u;
    if (selectedVoice) {
      u.voice = selectedVoice;
      u.lang = selectedVoice.lang;
    } else {
      u.lang = 'es-ES';
    }
    u.rate = 0.95;
    u.pitch = 1.08;
    u.volume = 1.0;
    synth.speak(u);
    synth.resume();
  }
  function playNote(index = 0) {
    if (!soundEnabled) return;
    initContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(PENTATONIC_FREQS[index % PENTATONIC_FREQS.length], now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.36);
  }

  function playCelebration() {
    if (!soundEnabled) return;
    initContext();
    if (!audioCtx) return;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const now = audioCtx.currentTime + idx * 0.11, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.46);
    });
  }

  function playGentleRetry() {
    if (!soundEnabled) return;
    initContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(392.0, now);
    osc.frequency.exponentialRampToValueAtTime(440.0, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.3);
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    if (!soundEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    return soundEnabled;
   
  }

  return { speak, playNote, playCelebration, playGentleRetry, toggleSound };
})();
window.AudioEngine = AudioEngine;
function saveState() { try { if (typeof state !== 'undefined') localStorage.setItem('techrep_jugando_matematicas_v4', JSON.stringify(state)); } catch (e) {} }

