const AudioEngine = (() => {
  let soundEnabled = true;
  let audioCtx = null;
  let selectedVoice = null;
  const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  function initContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }

  function loadBestLatinFemaleVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    const preferredLangs = ['es-BO', 'es-PE', 'es-AR', 'es-CL', 'es-CO', 'es-MX', 'es-419', 'es-US', 'es-ES'];
    const femaleKeywords = ['female', 'mujer', 'camila', 'sofia', 'sofía', 'valentina', 'lucia', 'lucía', 'paulina', 'monica', 'mónica', 'sabina', 'helena', 'laura', 'google español'];
    let candidates = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
    candidates.sort((a, b) => {
      const aFemale = femaleKeywords.some((k) => a.name.toLowerCase().includes(k)) ? 10 : 0;
      const bFemale = femaleKeywords.some((k) => b.name.toLowerCase().includes(k)) ? 10 : 0;
      const aLangScore = preferredLangs.indexOf(a.lang) !== -1 ? (10 - preferredLangs.indexOf(a.lang)) : 1;
      const bLangScore = preferredLangs.indexOf(b.lang) !== -1 ? (10 - preferredLangs.indexOf(b.lang)) : 1;
      return (bFemale + bLangScore) - (aFemale + aLangScore);
    });
    selectedVoice = candidates[0] || null;
  }

  if ('speechSynthesis' in window) {
    loadBestLatinFemaleVoice();
    window.speechSynthesis.onvoiceschanged = loadBestLatinFemaleVoice;
  }

  function speak(text) {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.lang = 'es-BO';
    utterance.rate = 0.94;
    utterance.pitch = 1.14;
    window.speechSynthesis.speak(utterance);
  }

  function playNote(index = 0) {
    if (!soundEnabled) return;
    initContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(PENTATONIC_FREQS[index % PENTATONIC_FREQS.length], now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  function playCelebration() {
    if (!soundEnabled) return;
    initContext();
    if (!audioCtx) return;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const now = audioCtx.currentTime + idx * 0.11;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    });
  }

  function playGentleRetry() {
    if (!soundEnabled) return;
    initContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(392.0, now);
    osc.frequency.exponentialRampToValueAtTime(440.0, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    if (!soundEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    return soundEnabled;
  }

  return { speak, playNote, playCelebration, playGentleRetry, toggleSound };
})();
