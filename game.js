// ==========================================================================
// SAFE STORAGE & ACCESSIBILITY HELPERS
// ==========================================================================
const STORAGE_KEYS = [
  'cyber_dodge_track',
  'cyber_dodge_vol_master',
  'cyber_dodge_vol_music',
  'cyber_dodge_vol_sfx',
  'cyber_dodge_highscore',
  'cyber_dodge_vix',
  'cyber_dodge_space_env',
  'cyber_dodge_personal_runs',
  'cyber_dodge_owned_planes',
  'cyber_dodge_equipped_plane',
  'cyber_dodge_owned_thrusts',
  'cyber_dodge_equipped_thrust',
  'cyber_dodge_autofire',
  'cyber_dodge_low_mem'
];

function safeGetItem(key, fallback = null) {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch (err) {
    return fallback;
  }
}

function safeSetItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (err) {
    // Ignore storage quota / private mode errors
  }
}

function safeParseJSON(key, fallback) {
  try {
    const raw = safeGetItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}

const reducedMotionQuery = window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };

function prefersReducedMotion() {
  return !!reducedMotionQuery.matches;
}

// ==========================================================================
// LOW-MEMORY (2 GB RAM) PERFORMANCE MODE
// Auto-enables when navigator.deviceMemory <= 2 or user toggles Lite Mode.
// ==========================================================================
const detectedLowMem = (
  (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) ||
  (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2)
);
let lowMemSetting = safeGetItem('cyber_dodge_low_mem', 'auto'); // 'auto' | 'on' | 'off'
let lowMemMode = lowMemSetting === 'on' ? true : (lowMemSetting === 'off' ? false : detectedLowMem);
let cachedVignette = null;
let cachedShipHullGrad = null;
let cachedShipCanopyGrad = null;
let cachedShipGradKey = '';

function applyLowMemClass() {
  if (document.body) {
    document.body.classList.toggle('low-mem', lowMemMode);
  }
}
applyLowMemClass();


/* ==========================================================================
   CYBER DRIFT: NEON DODGE & ALIEN BOSSES
   ========================================================================== */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d', { alpha: false });
const container = document.getElementById('game-container');

const V_WIDTH = 380;
let V_HEIGHT = 650;
let scaleRatio = 1;
let dpr = 1;

function resizeCanvas() {
  const rect = container.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  dpr = lowMemMode ? 1.0 : Math.min(window.devicePixelRatio || 1, 2.0);
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  scaleRatio = rect.width / V_WIDTH;
  V_HEIGHT = Math.max(650, Math.ceil(rect.height / scaleRatio));
  ctx.setTransform(scaleRatio * dpr, 0, 0, scaleRatio * dpr, 0, 0);
  ctx.imageSmoothingEnabled = !lowMemMode;
  cachedVignette = ctx.createRadialGradient(
    V_WIDTH / 2, V_HEIGHT * 0.48, V_WIDTH * 0.28,
    V_WIDTH / 2, V_HEIGHT * 0.5, V_HEIGHT * 0.68
  );
  cachedVignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  cachedVignette.addColorStop(1, 'rgba(4, 5, 8, 0.52)');
}
window.addEventListener('resize', resizeCanvas);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeCanvas);
}
resizeCanvas();

// --- CINEMATIC DARK-SYNTH / TACTICAL ARCADE SOUNDTRACKS (10 TRACKS) ---
const RETRO_SOUNDTRACKS = [
  {
    name: '01 • ASHES OF NEON',
    tempo: 400,
    filterFreq: 560,
    delayFeedback: 0.28,
    delayMix: 0.20,
    bassWave: 'sawtooth',
    padWave: 'triangle',
    leadWave: 'sine',
    kick:  [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat:   [0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1],
    bass:  [73.42, 0, 73.42, 0, 58.27, 0, 58.27, 0, 49.00, 0, 49.00, 0, 55.00, 0, 55.00, 61.74],
    pad:   [146.83, 174.61, 220.00, 174.61, 116.54, 174.61, 220.00, 174.61, 98.00, 146.83, 196.00, 146.83, 110.00, 164.81, 138.59, 110.00],
    lead:  [587.33, 0, 523.25, 440.00, 349.23, 0, 0, 329.63, 392.00, 0, 349.23, 293.66, 277.18, 0, 220.00, 0],
    leadB: [659.25, 0, 587.33, 523.25, 440.00, 0, 349.23, 0, 392.00, 440.00, 349.23, 0, 329.63, 0, 277.18, 0]
  },
  {
    name: '02 • LAST TRANSMISSION',
    tempo: 460,
    filterFreq: 460,
    delayFeedback: 0.36,
    delayMix: 0.28,
    bassWave: 'triangle',
    padWave: 'sawtooth',
    leadWave: 'sine',
    kick:  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat:   [0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 1, 0, 0],
    bass:  [65.41, 0, 0, 65.41, 51.91, 0, 0, 51.91, 43.65, 0, 0, 43.65, 49.00, 0, 49.00, 0],
    pad:   [130.81, 155.56, 196.00, 155.56, 103.83, 155.56, 207.65, 155.56, 87.31, 130.81, 174.61, 130.81, 98.00, 146.83, 123.47, 98.00],
    lead:  [0, 392.00, 0, 311.13, 293.66, 0, 261.63, 0, 0, 349.23, 311.13, 261.63, 246.94, 0, 196.00, 0],
    leadB: [0, 466.16, 0, 392.00, 311.13, 0, 293.66, 0, 261.63, 0, 349.23, 311.13, 293.66, 0, 246.94, 0]
  },
  {
    name: '03 • RAIN ON CHROME',
    tempo: 350,
    filterFreq: 640,
    delayFeedback: 0.30,
    delayMix: 0.22,
    bassWave: 'sawtooth',
    padWave: 'triangle',
    leadWave: 'triangle',
    kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat:   [1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    bass:  [87.31, 87.31, 0, 87.31, 69.30, 69.30, 0, 69.30, 58.27, 58.27, 0, 58.27, 65.41, 0, 65.41, 77.78],
    pad:   [174.61, 207.65, 261.63, 207.65, 138.59, 174.61, 207.65, 174.61, 116.54, 138.59, 174.61, 138.59, 130.81, 196.00, 164.81, 130.81],
    lead:  [523.25, 466.16, 415.30, 0, 349.23, 0, 311.13, 0, 415.30, 349.23, 311.13, 277.18, 261.63, 0, 196.00, 0],
    leadB: [622.25, 523.25, 466.16, 0, 415.30, 0, 349.23, 0, 466.16, 415.30, 349.23, 311.13, 349.23, 0, 261.63, 0]
  },
  {
    name: '04 • DYING STARLIGHT',
    tempo: 500,
    filterFreq: 490,
    delayFeedback: 0.42,
    delayMix: 0.30,
    bassWave: 'triangle',
    padWave: 'sine',
    leadWave: 'sine',
    kick:  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hat:   [0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 1],
    bass:  [55.00, 0, 55.00, 0, 43.65, 0, 43.65, 0, 73.42, 0, 73.42, 0, 41.20, 0, 41.20, 0],
    pad:   [110.00, 130.81, 164.81, 220.00, 87.31, 130.81, 174.61, 130.81, 146.83, 174.61, 220.00, 174.61, 82.41, 123.47, 155.56, 123.47],
    lead:  [440.00, 0, 493.88, 523.25, 440.00, 0, 349.23, 0, 329.63, 0, 293.66, 261.63, 246.94, 0, 207.65, 0],
    leadB: [523.25, 0, 587.33, 659.25, 523.25, 0, 440.00, 0, 392.00, 0, 349.23, 329.63, 293.66, 0, 246.94, 0]
  },
  {
    name: '05 • ECLIPSE PROTOCOL',
    tempo: 320,
    filterFreq: 610,
    delayFeedback: 0.26,
    delayMix: 0.18,
    bassWave: 'sawtooth',
    padWave: 'sawtooth',
    leadWave: 'sine',
    kick:  [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat:   [1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 1, 2, 0],
    bass:  [82.41, 82.41, 82.41, 0, 65.41, 65.41, 65.41, 0, 55.00, 55.00, 55.00, 0, 61.74, 0, 61.74, 73.42],
    pad:   [164.81, 196.00, 246.94, 196.00, 130.81, 164.81, 196.00, 164.81, 110.00, 130.81, 164.81, 130.81, 123.47, 185.00, 155.56, 123.47],
    lead:  [493.88, 0, 440.00, 392.00, 329.63, 0, 0, 293.66, 329.63, 293.66, 261.63, 220.00, 246.94, 0, 185.00, 0],
    leadB: [587.33, 0, 493.88, 440.00, 392.00, 0, 329.63, 0, 392.00, 329.63, 293.66, 246.94, 293.66, 0, 246.94, 0]
  },
  {
    name: '06 • CHROME BREAKER',
    synthStyle: 'ebm',
    tempo: 210,
    filterFreq: 980,
    delayFeedback: 0.18,
    delayMix: 0.14,
    bassWave: 'square',
    padWave: 'sawtooth',
    leadWave: 'square',
    kick:  [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1],
    snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
    hat:   [2, 1, 1, 0, 1, 1, 2, 0, 1, 0, 1, 1, 2, 1, 1, 0],
    bass:  [82.41, 164.81, 82.41, 87.31, 82.41, 0, 103.83, 87.31, 82.41, 164.81, 82.41, 110.00, 98.00, 0, 87.31, 82.41],
    pad:   [329.63, 0, 0, 349.23, 0, 0, 415.30, 0, 329.63, 0, 0, 440.00, 0, 392.00, 0, 349.23],
    lead:  [659.25, 0, 698.46, 0, 830.61, 698.46, 659.25, 0, 880.00, 0, 830.61, 698.46, 659.25, 0, 523.25, 0],
    leadB: [987.77, 0, 830.61, 0, 880.00, 830.61, 698.46, 0, 659.25, 698.46, 830.61, 0, 698.46, 0, 659.25, 0]
  },
  {
    name: '07 • DRIFTING SIGNAL',
    synthStyle: 'ambient',
    tempo: 560,
    filterFreq: 620,
    delayFeedback: 0.56,
    delayMix: 0.44,
    bassWave: 'sine',
    padWave: 'sine',
    leadWave: 'sine',
    kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    hat:   [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    bass:  [87.31, 0, 0, 0, 0, 0, 0, 0, 98.00, 0, 0, 0, 65.41, 0, 0, 0],
    pad:   [349.23, 0, 440.00, 0, 493.88, 0, 523.25, 0, 392.00, 0, 493.88, 0, 329.63, 0, 440.00, 0],
    lead:  [1046.50, 0, 0, 0, 987.77, 0, 0, 0, 0, 0, 880.00, 0, 659.25, 0, 0, 0],
    leadB: [1318.51, 0, 0, 0, 0, 0, 1046.50, 0, 987.77, 0, 0, 0, 783.99, 0, 0, 0]
  },
  {
    name: '08 • OVERDRIVE 1986',
    synthStyle: 'arcade',
    tempo: 245,
    filterFreq: 1450,
    delayFeedback: 0.22,
    delayMix: 0.16,
    bassWave: 'sawtooth',
    padWave: 'square',
    leadWave: 'square',
    kick:  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat:   [0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0],
    bass:  [87.31, 174.61, 87.31, 174.61, 98.00, 196.00, 98.00, 196.00, 82.41, 164.81, 82.41, 164.81, 110.00, 220.00, 110.00, 220.00],
    pad:   [349.23, 0, 440.00, 0, 392.00, 0, 493.88, 0, 329.63, 0, 392.00, 0, 440.00, 0, 523.25, 0],
    lead:  [698.46, 0, 880.00, 783.99, 783.99, 0, 987.77, 880.00, 659.25, 0, 783.99, 659.25, 880.00, 0, 1046.50, 987.77],
    leadB: [1046.50, 0, 880.00, 783.99, 987.77, 0, 1174.66, 987.77, 783.99, 0, 880.00, 783.99, 659.25, 0, 880.00, 0]
  },
  {
    name: '09 • SUBSURFACE',
    synthStyle: 'halftime',
    tempo: 390,
    filterFreq: 540,
    delayFeedback: 0.38,
    delayMix: 0.30,
    bassWave: 'sawtooth',
    padWave: 'sine',
    leadWave: 'sine',
    kick:  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    hat:   [0, 1, 0, 1, 0, 1, 2, 0, 0, 1, 0, 1, 0, 0, 2, 1],
    bass:  [73.42, 0, 0, 73.42, 58.27, 0, 0, 0, 55.00, 0, 0, 69.30, 58.27, 0, 0, 0],
    pad:   [293.66, 0, 0, 0, 233.08, 0, 0, 0, 220.00, 0, 0, 0, 277.18, 0, 0, 0],
    lead:  [1174.66, 0, 0, 880.00, 0, 0, 932.33, 0, 1108.73, 0, 0, 0, 880.00, 0, 698.46, 0],
    leadB: [1396.91, 0, 1174.66, 0, 0, 0, 932.33, 0, 880.00, 0, 1108.73, 0, 0, 0, 587.33, 0]
  },
  {
    name: '10 • REDLINE RUN',
    synthStyle: 'dnb',
    tempo: 185,
    filterFreq: 860,
    delayFeedback: 0.26,
    delayMix: 0.20,
    bassWave: 'sine',
    padWave: 'triangle',
    leadWave: 'triangle',
    kick:  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat:   [1, 0, 1, 1, 0, 1, 1, 0, 2, 0, 1, 1, 0, 1, 2, 1],
    bass:  [46.25, 0, 0, 46.25, 0, 0, 55.00, 0, 61.74, 0, 0, 55.00, 0, 0, 49.00, 0],
    pad:   [369.99, 0, 440.00, 0, 554.37, 0, 659.25, 0, 329.63, 0, 493.88, 0, 554.37, 0, 440.00, 0],
    lead:  [739.99, 0, 659.25, 0, 554.37, 0, 493.88, 0, 554.37, 0, 659.25, 0, 880.00, 0, 739.99, 0],
    leadB: [1108.73, 0, 987.77, 0, 880.00, 0, 739.99, 0, 659.25, 0, 739.99, 0, 880.00, 0, 659.25, 0]
  }
];

class NeonAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.compressor = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.delayFilter = null;
    this.delaySend = null;
    this.noiseBuffer = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
    const parsedTrack = parseInt(safeGetItem('cyber_dodge_track', '0'), 10);
    this.trackIndex = Number.isFinite(parsedTrack) && parsedTrack >= 0 ? parsedTrack % RETRO_SOUNDTRACKS.length : 0;

    const savedMaster = safeGetItem('cyber_dodge_vol_master');
    const savedMusic = safeGetItem('cyber_dodge_vol_music');
    const savedSfx = safeGetItem('cyber_dodge_vol_sfx');

    this.musicVolume = savedMusic !== null ? parseFloat(savedMusic) : 1.0;
    this.masterVolume = savedMaster !== null ? parseFloat(savedMaster) : this.musicVolume;
    this.sfxVolume = savedSfx !== null ? parseFloat(savedSfx) : this.musicVolume;
    if (this.sfxVolume < this.musicVolume) {
      this.sfxVolume = this.musicVolume;
    }
    if (this.masterVolume < this.musicVolume) {
      this.masterVolume = this.musicVolume;
    }
  }

  setupAudioGraph() {
    if (!this.ctx) return;
    try {
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(28, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(10, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.22, this.ctx.currentTime);
      this.compressor.connect(this.ctx.destination);

      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.connect(this.masterGain);

      // Atmospheric delay send for lead & pad space
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime(0.32, this.ctx.currentTime);
      this.delayFilter = this.ctx.createBiquadFilter();
      this.delayFilter.type = 'lowpass';
      this.delayFilter.frequency.setValueAtTime(1900, this.ctx.currentTime);
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.setValueAtTime(0.28, this.ctx.currentTime);
      this.delaySend = this.ctx.createGain();
      this.delaySend.gain.setValueAtTime(0.22, this.ctx.currentTime);

      this.delaySend.connect(this.delayNode);
      this.delayNode.connect(this.delayFilter);
      this.delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayFilter.connect(this.musicGain);

      // Pre-generate shared noise buffer for hats/snares (avoids GC spikes on mobile)
      const nLen = Math.floor(this.ctx.sampleRate * (lowMemMode ? 0.12 : 0.2));
      this.noiseBuffer = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
      const nData = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < nLen; i++) {
        nData[i] = Math.random() * 2 - 1;
      }

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.masterGain);

      this.updateGainNodes();
    } catch(e) {
      console.warn('Web Audio graph setup:', e);
    }
  }

  updateGainNodes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const m = this.enabled ? this.masterVolume : 0;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, m), now);
    }
    if (this.musicGain) {
      this.musicGain.gain.setValueAtTime(Math.max(0.0001, this.musicVolume * 1.6), now);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setValueAtTime(Math.max(0.0001, this.sfxVolume * 1.6), now);
    }
  }

  setVolumes(master, music, sfx) {
    this.masterVolume = Math.max(0, Math.min(1, master));
    this.musicVolume = Math.max(0, Math.min(1, music));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    safeSetItem('cyber_dodge_vol_master', this.masterVolume.toString());
    safeSetItem('cyber_dodge_vol_music', this.musicVolume.toString());
    safeSetItem('cyber_dodge_vol_sfx', this.sfxVolume.toString());
    this.updateGainNodes();
  }

  getEffectiveSfxScale() {
    return this.enabled ? (this.masterVolume * this.sfxVolume) : 0;
  }

  getEffectiveMusicScale() {
    return this.enabled ? (this.masterVolume * this.musicVolume) : 0;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
        this.setupAudioGraph();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.unlockMobileAudio();
    this.updateGainNodes();
    if (this.enabled && !this.bgmTimer) {
      this.startBGM();
    }
  }

  unlockMobileAudio() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    try {
      const buf = this.ctx.createBuffer(1, 1, 22050);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.ctx.destination);
      src.start(0);
    } catch(e) {}
  }

  getCurrentTrack() {
    return RETRO_SOUNDTRACKS[this.trackIndex];
  }

  nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % RETRO_SOUNDTRACKS.length;
    safeSetItem('cyber_dodge_track', this.trackIndex.toString());
    this.bgmStep = 0;
    if (this.enabled) {
      this.startBGM();
    }
    return this.getCurrentTrack();
  }

  prevTrack() {
    this.trackIndex = (this.trackIndex - 1 + RETRO_SOUNDTRACKS.length) % RETRO_SOUNDTRACKS.length;
    safeSetItem('cyber_dodge_track', this.trackIndex.toString());
    this.bgmStep = 0;
    if (this.enabled) {
      this.startBGM();
    }
    return this.getCurrentTrack();
  }

  playTone(freq, type, duration, gain = 0.08, pitchDrop = 0) {
    const scale = this.getEffectiveSfxScale();
    if (scale <= 0.001 || !this.ctx || !freq || freq <= 0) return;
    const scaledGain = Math.max(0.0002, gain * scale);
    try {
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      if (pitchDrop !== 0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(10, freq - pitchDrop), this.ctx.currentTime + duration);
      }
      amp.gain.setValueAtTime(scaledGain, this.ctx.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(amp);
      amp.connect(this.sfxGain || this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
      osc.onended = () => {
        try { osc.disconnect(); amp.disconnect(); } catch(e) {}
      };
    } catch(e) {}
  }

  playCinematicNote(freq, type, duration, peakGain, cutoffFreq = 950, attack = 0.08, isDual = false, useDelay = false) {
    const scale = this.getEffectiveMusicScale();
    if (scale <= 0.001 || !this.ctx || !freq || freq <= 0) return;
    const scaledPeak = Math.max(0.0002, peakGain * scale);
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const amp = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.995, now + duration);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.max(160, cutoffFreq * 0.65), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(200, cutoffFreq * 1.15), now + Math.min(attack * 1.4, duration * 0.35));
      filter.frequency.exponentialRampToValueAtTime(Math.max(140, cutoffFreq * 0.5), now + duration);
      filter.Q.setValueAtTime(1.8, now);

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(scaledPeak, now + Math.min(attack, duration * 0.35));
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(amp);
      amp.connect(this.musicGain || this.ctx.destination);
      if (useDelay && this.delaySend) {
        amp.connect(this.delaySend);
      }

      osc.start(now);
      osc.stop(now + duration + 0.03);
      osc.onended = () => {
        try { osc.disconnect(); filter.disconnect(); amp.disconnect(); } catch(e) {}
      };

      if (isDual) {
        const osc2 = this.ctx.createOscillator();
        const amp2 = this.ctx.createGain();
        osc2.type = type;
        osc2.frequency.setValueAtTime(freq * 1.006, now);
        osc2.frequency.linearRampToValueAtTime(freq * 1.002, now + duration);

        amp2.gain.setValueAtTime(0.0001, now);
        amp2.gain.linearRampToValueAtTime(scaledPeak * 0.65, now + Math.min(attack * 1.2, duration * 0.35));
        amp2.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc2.connect(filter);
        filter.connect(amp2);
        amp2.connect(this.musicGain || this.ctx.destination);

        osc2.start(now);
        osc2.stop(now + duration + 0.03);
        osc2.onended = () => {
          try { osc2.disconnect(); amp2.disconnect(); } catch(e) {}
        };
      }
    } catch(e) {}
  }

  playKick(now, stepSec) {
    if (!this.enabled || !this.ctx || this.getEffectiveMusicScale() <= 0.001) return;
    try {
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
      amp.gain.setValueAtTime(0.24 * this.getEffectiveMusicScale(), now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(amp);
      amp.connect(this.musicGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      osc.onended = () => { try { osc.disconnect(); amp.disconnect(); } catch(e) {} };
    } catch(e) {}
  }

  playHiHat(now, stepSec, open = false) {
    if (!this.enabled || !this.ctx || this.getEffectiveMusicScale() <= 0.001) return;
    try {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(7500, now);
      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime((open ? 0.07 : 0.045) * this.getEffectiveMusicScale(), now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + (open ? 0.07 : 0.03));
      noise.connect(filter);
      filter.connect(amp);
      amp.connect(this.musicGain || this.ctx.destination);
      noise.start(now);
      noise.stop(now + (open ? 0.08 : 0.035));
      noise.onended = () => { try { noise.disconnect(); filter.disconnect(); amp.disconnect(); } catch(e) {} };
    } catch(e) {}
  }

  playSnare(now, stepSec) {
    if (!this.enabled || !this.ctx || this.getEffectiveMusicScale() <= 0.001) return;
    try {
      const osc = this.ctx.createOscillator();
      const oscAmp = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.1);
      oscAmp.gain.setValueAtTime(0.13 * this.getEffectiveMusicScale(), now);
      oscAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(oscAmp);
      oscAmp.connect(this.musicGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1400, now);
      const noiseAmp = this.ctx.createGain();
      noiseAmp.gain.setValueAtTime(0.11 * this.getEffectiveMusicScale(), now);
      noiseAmp.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      noise.connect(filter);
      filter.connect(noiseAmp);
      noiseAmp.connect(this.musicGain || this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.12);
      noise.onended = () => { try { noise.disconnect(); filter.disconnect(); noiseAmp.disconnect(); osc.disconnect(); oscAmp.disconnect(); } catch(e) {} };
    } catch(e) {}
  }

  laserPew() { this.playTone(850, 'sawtooth', 0.08, 0.12, 500); }
  minionShoot() { this.playTone(320, 'triangle', 0.12, 0.16, 160); }
  straferBeam() { this.playTone(620, 'sawtooth', 0.22, 0.28, 280); }
  blastSound() { this.playTone(200, 'square', 0.16, 0.24, 150); }
  waveAlert() {
    this.playTone(520, 'triangle', 0.12, 0.18);
    setTimeout(() => this.playTone(680, 'triangle', 0.16, 0.22), 110);
  }
  bossWarning() {
    this.playTone(440, 'sawtooth', 0.18, 0.24);
    setTimeout(() => this.playTone(587, 'sawtooth', 0.22, 0.26), 160);
  }
  bossShoot() { this.playTone(250, 'sawtooth', 0.18, 0.22, 150); }
  bossHit() { this.playTone(480, 'square', 0.06, 0.12, 120); }
  bossShieldDeflect() { this.playTone(1050, 'sine', 0.09, 0.18, 300); }
  bossShieldActivate() { this.playTone(320, 'sine', 0.22, 0.24, -250); }
  bossDefeated() {
    this.playTone(130, 'sawtooth', 0.5, 0.35, 90);
    setTimeout(() => this.playTone(523, 'triangle', 0.18, 0.24), 140);
    setTimeout(() => this.playTone(659, 'triangle', 0.18, 0.24), 280);
    setTimeout(() => this.playTone(784, 'triangle', 0.3, 0.32), 420);
  }
  upgradeSelect() {
    this.playTone(523, 'triangle', 0.1, 0.18);
    setTimeout(() => this.playTone(659, 'triangle', 0.1, 0.18), 70);
    setTimeout(() => this.playTone(784, 'triangle', 0.12, 0.20), 140);
    setTimeout(() => this.playTone(1046, 'sine', 0.22, 0.26), 210);
  }
  chronoWarp() { this.playTone(720, 'sine', 0.28, 0.32, 400); }
  collectStar() {
    this.playTone(660, 'triangle', 0.1, 0.18);
    setTimeout(() => this.playTone(880, 'triangle', 0.16, 0.22), 60);
  }
  collectVix() {
    this.playTone(780, 'sine', 0.08, 0.18);
    setTimeout(() => this.playTone(1180, 'triangle', 0.14, 0.22), 50);
  }
  collectShield() {
    this.playTone(440, 'sine', 0.12, 0.20);
    setTimeout(() => this.playTone(660, 'sine', 0.2, 0.25), 70);
  }
  shieldBreak() { this.playTone(280, 'sawtooth', 0.22, 0.28, 180); }
  hitDamage() { this.playTone(180, 'sawtooth', 0.25, 0.32, 120); }
  closeCallChirp() { this.playTone(950, 'sine', 0.08, 0.14); }

  playAcidBass(freq, duration, peakGain) {
    const scale = this.getEffectiveMusicScale();
    if (scale <= 0.001 || !this.ctx || !freq || freq <= 0) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const amp = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(6.8, now);
      filter.frequency.setValueAtTime(Math.max(180, freq * 8), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(110, freq * 1.4), now + duration * 0.85);
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(peakGain * scale, now + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(filter); filter.connect(amp); amp.connect(this.musicGain || this.ctx.destination);
      osc.start(now); osc.stop(now + duration + 0.02);
      osc.onended = () => { try { osc.disconnect(); filter.disconnect(); amp.disconnect(); } catch(e) {} };
    } catch(e) {}
  }

  playWubBass(freq, duration, peakGain) {
    const scale = this.getEffectiveMusicScale();
    if (scale <= 0.001 || !this.ctx || !freq || freq <= 0) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const amp = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(5.2, now);
      filter.frequency.setValueAtTime(320, now);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(5.5, now);
      lfoGain.gain.setValueAtTime(240, now);
      lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(peakGain * scale, now + 0.04);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(filter); filter.connect(amp); amp.connect(this.musicGain || this.ctx.destination);
      osc.start(now); lfo.start(now);
      osc.stop(now + duration + 0.03); lfo.stop(now + duration + 0.03);
      osc.onended = () => { try { osc.disconnect(); lfo.disconnect(); lfoGain.disconnect(); filter.disconnect(); amp.disconnect(); } catch(e) {} };
    } catch(e) {}
  }

  playBellPluck(freq, duration, peakGain, useDelay = true) {
    const scale = this.getEffectiveMusicScale();
    if (scale <= 0.001 || !this.ctx || !freq || freq <= 0) return;
    try {
      const now = this.ctx.currentTime;
      const carrier = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      const ovAmp = this.ctx.createGain();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2.0, now);
      ovAmp.gain.setValueAtTime(0.28, now);
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(peakGain * scale, now + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      carrier.connect(amp);
      overtone.connect(ovAmp); ovAmp.connect(amp);
      amp.connect(this.musicGain || this.ctx.destination);
      if (useDelay && this.delaySend) amp.connect(this.delaySend);
      carrier.start(now); overtone.start(now);
      carrier.stop(now + duration + 0.03); overtone.stop(now + duration + 0.03);
      carrier.onended = () => { try { carrier.disconnect(); overtone.disconnect(); ovAmp.disconnect(); amp.disconnect(); } catch(e) {} };
    } catch(e) {}
  }

  startBGM() {
    if (this.bgmTimer) clearInterval(this.bgmTimer);
    const track = this.getCurrentTrack();
    const stepSec = track.tempo / 1000;

    if (this.ctx && this.delayNode && this.delayFeedback && this.delaySend) {
      const now = this.ctx.currentTime;
      this.delayNode.delayTime.setTargetAtTime(Math.min(0.7, stepSec * 0.75), now, 0.05);
      this.delayFeedback.gain.setTargetAtTime(track.delayFeedback ?? 0.28, now, 0.05);
      this.delaySend.gain.setTargetAtTime(track.delayMix ?? 0.22, now, 0.05);
    }

    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.getEffectiveMusicScale() <= 0.001) return;
      const tr = this.getCurrentTrack();
      const idx = this.bgmStep % tr.bass.length;
      const bar = Math.floor(this.bgmStep / tr.bass.length);
      const isBarB = (bar % 2 === 1);
      const now = this.ctx.currentTime;
      const style = tr.synthStyle || 'noir';

      const bassNote = tr.bass[idx];
      const padNote = tr.pad[idx];
      const leadArr = (isBarB && tr.leadB) ? tr.leadB : tr.lead;
      const leadNote = leadArr[idx];

      if (style === 'ebm') {
        if (bassNote > 0) this.playAcidBass(bassNote, stepSec * 0.95, 0.22);
        if (padNote > 0) this.playBellPluck(padNote, stepSec * 0.7, 0.09, true);
        if (leadNote > 0) this.playCinematicNote(leadNote, 'square', stepSec * 0.9, 0.11, 2100, 0.01, false, true);
      } else if (style === 'ambient') {
        if (bassNote > 0) this.playCinematicNote(bassNote, 'sine', stepSec * 7.0, 0.20, 420, 0.35, false, false);
        if (padNote > 0) this.playBellPluck(padNote, stepSec * 3.8, 0.10, true);
        if (leadNote > 0) this.playBellPluck(leadNote, stepSec * 3.2, 0.08, true);
      } else if (style === 'arcade') {
        if (bassNote > 0) this.playCinematicNote(bassNote, 'sawtooth', stepSec * 0.85, 0.18, 1300, 0.01, false, false);
        if (padNote > 0) this.playCinematicNote(padNote, 'square', stepSec * 1.1, 0.075, 1900, 0.02, true, true);
        if (leadNote > 0) this.playCinematicNote(leadNote, 'square', stepSec * 1.4, 0.11, 3200, 0.01, true, true);
      } else if (style === 'halftime') {
        if (bassNote > 0) this.playWubBass(bassNote, stepSec * 3.1, 0.24);
        if (padNote > 0) this.playCinematicNote(padNote, 'sine', stepSec * 3.5, 0.12, 700, 0.25, true, true);
        if (leadNote > 0) this.playBellPluck(leadNote, stepSec * 1.8, 0.09, true);
      } else if (style === 'dnb') {
        if (bassNote > 0) this.playCinematicNote(bassNote, 'sine', stepSec * 2.8, 0.28, 360, 0.03, false, false);
        if (padNote > 0) this.playCinematicNote(padNote, 'triangle', stepSec * 2.6, 0.11, 1450, 0.08, true, true);
        if (leadNote > 0) this.playBellPluck(leadNote, stepSec * 1.6, 0.11, true);
      } else {
        if (bassNote > 0) {
          this.playCinematicNote(bassNote, tr.bassWave, stepSec * 1.9, 0.21, Math.max(680, tr.filterFreq * 1.35), 0.04, false, false);
        }
        if (padNote > 0) {
          this.playCinematicNote(padNote, tr.padWave, stepSec * 2.1, 0.13, Math.max(980, tr.filterFreq * 2.0), 0.10, true, true);
        }
        if (leadNote > 0) {
          this.playCinematicNote(leadNote, tr.leadWave, stepSec * 2.0, 0.16, 2800, 0.05, false, true);
        }
      }

      const kickVal = tr.kick ? tr.kick[idx] : (idx % 8 === 0 ? 1 : 0);
      const snareVal = tr.snare ? tr.snare[idx] : (idx % 8 === 4 ? 1 : 0);
      const hatVal = tr.hat ? tr.hat[idx] : (idx % 2 === 1 ? 1 : 0);

      if (kickVal) this.playKick(now, stepSec);
      if (snareVal) this.playSnare(now, stepSec);
      if (hatVal) this.playHiHat(now, stepSec, hatVal === 2);

      this.bgmStep++;
    }, track.tempo);
  }

  stopBGM() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}
const audio = new NeonAudio();

['pointerdown', 'touchstart', 'keydown'].forEach(evt => {
  window.addEventListener(evt, () => {
    audio.init();
  }, { once: true, passive: true });
});

function updateTrackLabels() {
  const tr = audio.getCurrentTrack();
  const startTrackBtn = document.getElementById('start-track-btn');
  if (startTrackBtn) startTrackBtn.textContent = `BGM: ${tr.name}`;
  const pauseTrackName = document.getElementById('pause-track-name');
  if (pauseTrackName) pauseTrackName.textContent = tr.name;
  const settingsTrackBtn = document.getElementById('settings-track-btn');
  if (settingsTrackBtn) settingsTrackBtn.textContent = `${tr.name}`;
  const settingsTrackIndex = document.getElementById('settings-track-index');
  if (settingsTrackIndex) settingsTrackIndex.textContent = `${audio.trackIndex + 1} / ${RETRO_SOUNDTRACKS.length}`;
}

function vibrate(ms) {
  if ('vibrate' in navigator) {
    try { navigator.vibrate(ms); } catch(e) {}
  }
}

// --- PLANE DESIGNS & THRUST DESIGNS CATALOG ---
const PLANE_DESIGNS = [
  {
    id: 'interceptor',
    name: 'CYBER INTERCEPTOR',
    price: 0,
    desc: 'Slate-steel tactical delta fighter.',
    hull: '#232a36',
    stroke: '#8fa6c2',
    core: '#ffaa22',
    accent: '#54647a'
  },
  {
    id: 'viper',
    name: 'VIPER TWIN-BLADE',
    price: 500,
    desc: 'Forward-swept olive-mint stealth blades.',
    hull: '#1b2b26',
    stroke: '#4fd1a5',
    core: '#f5be41',
    accent: '#346958'
  },
  {
    id: 'phoenix',
    name: 'SOLARIS PHOENIX',
    price: 5000,
    desc: 'Oxide-crimson & brass solar interceptor.',
    hull: '#2e1a18',
    stroke: '#e87a48',
    core: '#f5be41',
    accent: '#993d2b'
  },
  {
    id: 'phantom',
    name: 'PHANTOM VOIDWING',
    price: 35000,
    desc: 'Tri-prong carbon-indigo assault hull.',
    hull: '#1f1c2e',
    stroke: '#9b82d6',
    core: '#8cd3e8',
    accent: '#574680'
  },
  {
    id: 'aegis',
    name: 'AEGIS DREADNOUGHT',
    price: 200000,
    desc: 'Heavy armored gunmetal & navy gunship.',
    hull: '#1b2433',
    stroke: '#7ea8d8',
    core: '#eef1f6',
    accent: '#d9a441'
  },
  {
    id: 'omega',
    name: 'CELESTIAL OMEGA',
    price: 1000000,
    desc: 'Titanium & tungsten-gold apex frame.',
    hull: '#2b2418',
    stroke: '#f0b849',
    core: '#eef1f6',
    accent: '#c45b45'
  }
];

const THRUST_DESIGNS = [
  {
    id: 'neon_pulse',
    name: 'NEON PULSE',
    price: 0,
    desc: 'Classic cyan & magenta plasma sparks.',
    colors: ['#7cc7dc', '#e0584c'],
    shape: 'circle',
    twin: false,
    sizeBoost: 0
  },
  {
    id: 'solar_flare',
    name: 'SOLAR FLARE',
    price: 500,
    desc: 'Blazing amber & molten orange jet trail.',
    colors: ['#ffaa00', '#ff3700'],
    shape: 'diamond',
    twin: false,
    sizeBoost: 0.5
  },
  {
    id: 'emerald_plasma',
    name: 'EMERALD PLASMA',
    price: 5000,
    desc: 'Twin toxic-green ion exhaust streams.',
    colors: ['#39ff14', '#4fd1a5'],
    shape: 'circle',
    twin: true,
    sizeBoost: 0.4
  },
  {
    id: 'void_rift',
    name: 'VOID RIFT',
    price: 35000,
    desc: 'Twin ultraviolet dark-matter streaks.',
    colors: ['#876cc9', '#a865c4'],
    shape: 'streak',
    twin: true,
    sizeBoost: 0.7
  },
  {
    id: 'starlight_rings',
    name: 'STARLIGHT RINGS',
    price: 200000,
    desc: 'Expanding ice-blue & gold shock rings.',
    colors: ['#9fdbe8', '#ffd700'],
    shape: 'ring',
    twin: false,
    sizeBoost: 1.0
  },
  {
    id: 'omega_nova',
    name: 'OMEGA SUPERNOVA',
    price: 1000000,
    desc: 'Twin prismatic gold-diamond nova wake.',
    colors: ['#ffd700', '#62d1b8', '#e0584c'],
    shape: 'diamond',
    twin: true,
    sizeBoost: 1.3
  }
];

const VIX_PACKAGES = [
  { id: 'vix_1k', name: 'STARTER POUCH', vix: 1000, bonus: '', priceUsd: '$0.99', icon: 'I' },
  { id: 'vix_6k', name: 'PILOT PACK', vix: 6000, bonus: '+1,000 BONUS', priceUsd: '$4.99', icon: 'II' },
  { id: 'vix_20k', name: 'COMMANDER CHEST', vix: 20000, bonus: '+5,000 BONUS', priceUsd: '$9.99', icon: 'III' },
  { id: 'vix_75k', name: 'WARLORD VAULT', vix: 75000, bonus: '+25,000 BONUS', priceUsd: '$24.99', icon: 'IV' },
  { id: 'vix_300k', name: 'GALAXY TREASURY', vix: 300000, bonus: '+100,000 BONUS', priceUsd: '$49.99', icon: 'V' },
  { id: 'vix_1_5m', name: 'OMEGA OVERLORD', vix: 1500000, bonus: '+500,000 BONUS', priceUsd: '$99.99', icon: 'VI' }
];

// --- PERSISTENT INVENTORY, LEADERBOARD & CURRENCY ---
let gameState = 'START';
let settingsReturnTarget = 'START';
let score = 0;
let highScore = parseInt(safeGetItem('cyber_dodge_highscore') || '0', 10);
let totalVix = parseInt(safeGetItem('cyber_dodge_vix') || '0', 10);
let sessionVix = 0;

let spaceEnvEnabled = safeGetItem('cyber_dodge_space_env') !== 'false';

let personalRuns = safeParseJSON('cyber_dodge_personal_runs', []);
if (!Array.isArray(personalRuns)) personalRuns = [];
if (personalRuns.length === 0 && highScore > 0) {
  personalRuns.push({ score: highScore, bosses: 0, ship: 'CYBER INTERCEPTOR', date: 'RECORD' });
}

let ownedPlanes = safeParseJSON('cyber_dodge_owned_planes', ['interceptor']);
if (!Array.isArray(ownedPlanes) || ownedPlanes.length === 0) ownedPlanes = ['interceptor'];
let equippedPlaneId = safeGetItem('cyber_dodge_equipped_plane') || 'interceptor';
let ownedThrusts = safeParseJSON('cyber_dodge_owned_thrusts', ['neon_pulse']);
if (!Array.isArray(ownedThrusts) || ownedThrusts.length === 0) ownedThrusts = ['neon_pulse'];
let equippedThrustId = safeGetItem('cyber_dodge_equipped_thrust') || 'neon_pulse';

function saveInventory() {
  safeSetItem('cyber_dodge_owned_planes', JSON.stringify(ownedPlanes));
  safeSetItem('cyber_dodge_equipped_plane', equippedPlaneId);
  safeSetItem('cyber_dodge_owned_thrusts', JSON.stringify(ownedThrusts));
  safeSetItem('cyber_dodge_equipped_thrust', equippedThrustId);
}

function recordPersonalRun(finalScore, bosses) {
  if (finalScore <= 0) return;
  const now = new Date();
  const dateStr = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  personalRuns.push({
    score: finalScore,
    bosses: bosses,
    ship: getEquippedPlane().name,
    date: dateStr
  });
  personalRuns.sort((a, b) => b.score - a.score);
  personalRuns = personalRuns.slice(0, 10);
  safeSetItem('cyber_dodge_personal_runs', JSON.stringify(personalRuns));
}

function getEquippedPlane() {
  return PLANE_DESIGNS.find(p => p.id === equippedPlaneId) || PLANE_DESIGNS[0];
}

function getEquippedThrust() {
  return THRUST_DESIGNS.find(t => t.id === equippedThrustId) || THRUST_DESIGNS[0];
}

let closeCallCount = 0;
let destroyedCount = 0;
let bossesDefeatedCount = 0;
let isNewHighScore = false;
let gameTime = 0;
let screenShake = 0;

function addVix(amount) {
  sessionVix += amount;
  totalVix += amount;
  safeSetItem('cyber_dodge_vix', totalVix.toString());
  updateVixUI();
}

function spendVix(amount) {
  if (totalVix < amount) return false;
  totalVix -= amount;
  safeSetItem('cyber_dodge_vix', totalVix.toString());
  updateVixUI();
  return true;
}

function updateVixUI() {
  const formatted = totalVix.toLocaleString();
  const hudVix = document.getElementById('hud-vix-display');
  if (hudVix) hudVix.textContent = `VIX: ${formatted}`;
  const startVix = document.getElementById('start-vix-balance');
  if (startVix) startVix.textContent = `${formatted}`;
  const shopVix = document.getElementById('shop-vix-balance');
  if (shopVix) shopVix.textContent = `${formatted} VIX`;

  const eqShip = document.getElementById('start-equipped-ship');
  if (eqShip) eqShip.textContent = getEquippedPlane().name;
  const eqThrust = document.getElementById('start-equipped-thrust');
  if (eqThrust) eqThrust.textContent = getEquippedThrust().name;
}

// --- CUSTOM SHIP RENDERER ---
function renderShipDesign(targetCtx, planeDesign, isFiring = false) {
  targetCtx.save();

  const defineHull = () => {
    targetCtx.beginPath();
    if (planeDesign.id === 'viper') {
      targetCtx.moveTo(0, -25);
      targetCtx.lineTo(8, -8);
      targetCtx.lineTo(22, -14);
      targetCtx.lineTo(17, 15);
      targetCtx.lineTo(7, 19);
      targetCtx.lineTo(0, 14);
      targetCtx.lineTo(-7, 19);
      targetCtx.lineTo(-17, 15);
      targetCtx.lineTo(-22, -14);
      targetCtx.lineTo(-8, -8);
    } else if (planeDesign.id === 'phoenix') {
      targetCtx.moveTo(0, -26);
      targetCtx.lineTo(10, -6);
      targetCtx.lineTo(24, 8);
      targetCtx.lineTo(16, 18);
      targetCtx.lineTo(6, 13);
      targetCtx.lineTo(0, 20);
      targetCtx.lineTo(-6, 13);
      targetCtx.lineTo(-16, 18);
      targetCtx.lineTo(-24, 8);
      targetCtx.lineTo(-10, -6);
    } else if (planeDesign.id === 'phantom') {
      targetCtx.moveTo(0, -26);
      targetCtx.lineTo(7, -6);
      targetCtx.lineTo(15, -18);
      targetCtx.lineTo(21, 14);
      targetCtx.lineTo(10, 18);
      targetCtx.lineTo(0, 12);
      targetCtx.lineTo(-10, 18);
      targetCtx.lineTo(-21, 14);
      targetCtx.lineTo(-15, -18);
      targetCtx.lineTo(-7, -6);
    } else if (planeDesign.id === 'aegis') {
      targetCtx.moveTo(0, -24);
      targetCtx.lineTo(12, -12);
      targetCtx.lineTo(23, -2);
      targetCtx.lineTo(23, 15);
      targetCtx.lineTo(11, 20);
      targetCtx.lineTo(-11, 20);
      targetCtx.lineTo(-23, 15);
      targetCtx.lineTo(-23, -2);
      targetCtx.lineTo(-12, -12);
    } else if (planeDesign.id === 'omega') {
      targetCtx.moveTo(0, -27);
      targetCtx.lineTo(9, -10);
      targetCtx.lineTo(25, -4);
      targetCtx.lineTo(18, 12);
      targetCtx.lineTo(11, 21);
      targetCtx.lineTo(0, 16);
      targetCtx.lineTo(-11, 21);
      targetCtx.lineTo(-18, 12);
      targetCtx.lineTo(-25, -4);
      targetCtx.lineTo(-9, -10);
    } else {
      targetCtx.moveTo(0, -24);
      targetCtx.lineTo(19, 14);
      targetCtx.lineTo(12, 20);
      targetCtx.lineTo(0, 16);
      targetCtx.lineTo(-12, 20);
      targetCtx.lineTo(-19, 14);
    }
    targetCtx.closePath();
  };

  // Directional metallic hull shading (cached/flat fallback in 2GB RAM Lite mode)
  defineHull();
  if (lowMemMode && targetCtx === ctx) {
    targetCtx.fillStyle = planeDesign.hull;
  } else {
    const gradKey = planeDesign.id;
    let hullGrad;
    if (targetCtx === ctx && cachedShipGradKey === gradKey && cachedShipHullGrad) {
      hullGrad = cachedShipHullGrad;
    } else {
      hullGrad = targetCtx.createLinearGradient(-22, -10, 22, 16);
      hullGrad.addColorStop(0, planeDesign.stroke);
      hullGrad.addColorStop(0.28, planeDesign.hull);
      hullGrad.addColorStop(0.55, '#11151d');
      hullGrad.addColorStop(1, '#090b0f');
      if (targetCtx === ctx) {
        cachedShipHullGrad = hullGrad;
        cachedShipGradKey = gradKey;
        cachedShipCanopyGrad = null;
      }
    }
    targetCtx.fillStyle = hullGrad;
  }
  targetCtx.fill();

  targetCtx.strokeStyle = planeDesign.stroke;
  targetCtx.lineWidth = 1.6;
  targetCtx.lineJoin = 'bevel';
  targetCtx.stroke();

  // Panel seams & squadron wing markings
  targetCtx.strokeStyle = 'rgba(238, 241, 246, 0.22)';
  targetCtx.lineWidth = 1;
  targetCtx.beginPath();
  targetCtx.moveTo(-15, 11); targetCtx.lineTo(-6, -6);
  targetCtx.moveTo(15, 11);  targetCtx.lineTo(6, -6);
  targetCtx.moveTo(-11, 14); targetCtx.lineTo(11, 14);
  targetCtx.stroke();

  targetCtx.fillStyle = planeDesign.accent;
  targetCtx.globalAlpha = 0.85;
  targetCtx.fillRect(-13, 2, 4, 7);
  targetCtx.fillRect(9, 2, 4, 7);
  targetCtx.globalAlpha = 1;

  // Twin armored engine cowlings
  targetCtx.fillStyle = '#0c0f15';
  targetCtx.strokeStyle = 'rgba(238, 241, 246, 0.35)';
  targetCtx.lineWidth = 1;
  targetCtx.fillRect(-10, 12, 6, 8);
  targetCtx.strokeRect(-10, 12, 6, 8);
  targetCtx.fillRect(4, 12, 6, 8);
  targetCtx.strokeRect(4, 12, 6, 8);

  targetCtx.fillStyle = planeDesign.core;
  targetCtx.globalAlpha = 0.8;
  targetCtx.fillRect(-9, 17, 4, 2);
  targetCtx.fillRect(5, 17, 4, 2);
  targetCtx.globalAlpha = 1;

  // Wing cannons & muzzle flash
  targetCtx.fillStyle = '#b9c4d4';
  targetCtx.fillRect(-16, 4, 2.5, 10);
  targetCtx.fillRect(13.5, 4, 2.5, 10);
  if (isFiring) {
    targetCtx.fillStyle = '#fff3d1';
    targetCtx.beginPath();
    targetCtx.arc(-14.75, 2.5, 3.2, 0, Math.PI * 2);
    targetCtx.arc(14.75, 2.5, 3.2, 0, Math.PI * 2);
    targetCtx.fill();
  }

  // Central raised fuselage spine
  targetCtx.fillStyle = '#1b212c';
  targetCtx.beginPath();
  targetCtx.moveTo(0, -18);
  targetCtx.lineTo(5, 9);
  targetCtx.lineTo(-5, 9);
  targetCtx.closePath();
  targetCtx.fill();

  // Tinted cockpit canopy + specular glint
  if (lowMemMode && targetCtx === ctx) {
    targetCtx.fillStyle = planeDesign.core;
  } else {
    let canopyGrad = (targetCtx === ctx && cachedShipCanopyGrad) ? cachedShipCanopyGrad : null;
    if (!canopyGrad) {
      canopyGrad = targetCtx.createLinearGradient(-4, -12, 4, 4);
      canopyGrad.addColorStop(0, planeDesign.core);
      canopyGrad.addColorStop(0.55, '#18202c');
      canopyGrad.addColorStop(1, '#090c12');
      if (targetCtx === ctx) cachedShipCanopyGrad = canopyGrad;
    }
    targetCtx.fillStyle = canopyGrad;
  }
  targetCtx.beginPath();
  targetCtx.moveTo(0, -12);
  targetCtx.lineTo(4.5, -1);
  targetCtx.lineTo(3, 5);
  targetCtx.lineTo(-3, 5);
  targetCtx.lineTo(-4.5, -1);
  targetCtx.closePath();
  targetCtx.fill();
  targetCtx.strokeStyle = 'rgba(255,255,255,0.35)';
  targetCtx.lineWidth = 0.8;
  targetCtx.stroke();

  targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  targetCtx.lineWidth = 1.2;
  targetCtx.beginPath();
  targetCtx.moveTo(-1.2, -9);
  targetCtx.lineTo(-2.5, -2);
  targetCtx.stroke();

  // Aerospace wingtip navigation lights (port red / starboard mint)
  targetCtx.fillStyle = '#ff4b3e';
  targetCtx.fillRect(-19, 10, 2, 2);
  targetCtx.fillStyle = '#4fd1a5';
  targetCtx.fillRect(17, 10, 2, 2);

  targetCtx.restore();
}

// --- 4-PHASE CYCLE STATE ---
let cyclePhase = 'SKIRMISH';
let skirmishTimer = 20;
let waveToSpawn = 0;
let waveBannerTimer = 0;
let phaseTransitionTimer = 0;

let currentBoss = null;
let bossLevel = 1;
let lastBossType = -1;
let nextBossType = 0;
let bossWarningTimer = 0;
const bossProjectiles = [];

// --- LASERS ---
const lasers = [];

class Laser {
  constructor(x, y, vx = 0, damage = 1, isCrit = false, isDrone = false) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = isDrone ? -20 : -18;
    this.damage = damage;
    this.isCrit = isCrit;
    this.isDrone = isDrone;
  }

  update(dt) {
    this.x += this.vx;
    this.y += this.vy;
  }

  draw() {
    if (this.isCrit) {
      ctx.strokeStyle = '#f5be41';
      ctx.lineWidth = 6.2;
    } else if (this.isDrone) {
      ctx.strokeStyle = '#39ff14';
      ctx.lineWidth = 3.6;
    } else if (this.damage >= 4) {
      ctx.strokeStyle = '#bf00ff';
      ctx.lineWidth = 5.8;
    } else if (this.damage === 3) {
      ctx.strokeStyle = '#ff4b3e';
      ctx.lineWidth = 5.4;
    } else if (this.damage === 2) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 5.0;
    } else {
      ctx.strokeStyle = getEquippedPlane().stroke;
      ctx.lineWidth = 4;
    }

    ctx.beginPath();
    ctx.moveTo(this.x, this.y - 7);
    ctx.lineTo(this.x, this.y + 7);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - 6);
    ctx.lineTo(this.x, this.y + 6);
    ctx.stroke();
  }
}

// --- ENEMY PROJECTILES ---
class BossProjectile {
  constructor(x, y, vx, vy, type = 'plasma', color = '#ff4b3e') {
    const prog = getGameProgression();
    this.x = x;
    this.y = y;
    this.vx = vx * (1.0 + prog * 0.26);
    this.vy = vy * (1.0 + prog * 0.26);
    this.type = type;
    this.color = color;
    this.radius = type === 'homing' || type === 'mortar' ? 7.5 : (type === 'needle' ? 5 : 6);
    this.closeCallTriggered = false;
  }

  update(dt) {
    this.x += this.vx;
    this.y += this.vy;

    if (this.type === 'bounce') {
      if (this.x < 15) {
        this.x = 15;
        this.vx = Math.abs(this.vx);
      } else if (this.x > V_WIDTH - 15) {
        this.x = V_WIDTH - 15;
        this.vx = -Math.abs(this.vx);
      }
    } else if (this.type === 'homing' && player) {
      const dx = player.x - this.x;
      this.vx += Math.sign(dx) * 0.12;
      this.vx = Math.max(-2.2, Math.min(2.2, this.vx));
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.type === 'needle') {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(3.2, -3);
      ctx.lineTo(0, -10);
      ctx.lineTo(-3.2, -3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(-1, -4, 2, 9);
    } else {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 1.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff3d1';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, this.radius * 0.42), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// --- 4 DISTINCT ALIEN BOSSES ---
class AlienBoss {
  constructor(level, type = 0) {
    this.level = level;
    this.type = type;

    const bossConfigs = [
      {
        name: 'DREADNOUGHT X-9',
        color: '#e0584c',
        barGradient: 'linear-gradient(90deg, #ff4b3e, #a865c4, #7cc7dc)',
        baseHp: 42,
        hpScale: 20,
        width: 112,
        height: 62,
        speed: 1.9
      },
      {
        name: '⚡ QUANTUM WRAITH',
        color: '#876cc9',
        barGradient: 'linear-gradient(90deg, #7b00ff, #aa00ff, #9fdbe8)',
        baseHp: 36,
        hpScale: 16,
        width: 96,
        height: 54,
        speed: 2.6
      },
      {
        name: '🌋 INFERNO COLOSSUS',
        color: '#ff3700',
        barGradient: 'linear-gradient(90deg, #ff2200, #ff6600, #ffd700)',
        baseHp: 56,
        hpScale: 24,
        width: 122,
        height: 70,
        speed: 1.35
      },
      {
        name: 'HYPERION MATRIX',
        color: '#56c98c',
        barGradient: 'linear-gradient(90deg, #00bb44, #00ff77, #f5be41)',
        baseHp: 45,
        hpScale: 20,
        width: 104,
        height: 62,
        speed: 1.95
      }
    ];

    const cfg = bossConfigs[this.type];
    this.name = cfg.name;
    this.themeColor = cfg.color;
    this.barGradient = cfg.barGradient;

    this.maxHp = cfg.baseHp + (level - 1) * cfg.hpScale;
    this.hp = this.maxHp;
    this.width = cfg.width;
    this.height = cfg.height;
    this.x = V_WIDTH / 2;
    this.targetY = 118;
    this.y = -85;
    this.speed = cfg.speed + Math.min(1.0, level * 0.15);
    this.vx = this.speed;
    this.hitFlashTimer = 0;
    this.animTimer = 0;

    this.shieldActive = false;
    this.shieldDuration = 3.6;
    this.shieldCooldown = 7.5;
    this.shieldTimer = 5.0;

    this.isPhasing = false;
    this.phaseCooldown = 5.5;
    this.phaseTimer = 4.0;

    this.heatwaveActive = false;
    this.heatwaveDuration = 3.8;
    this.heatwaveCooldown = 8.0;
    this.heatwaveTimer = 4.5;

    this.droneAngle = 0;
    this.drones = [{ x: 0, y: 0 }, { x: 0, y: 0 }];

    this.attackTimer = 1.2;
    this.attackPattern = 0;
  }

  update(dt) {
    if (this.y < this.targetY) {
      this.y += (this.targetY - this.y) * 0.08 + 1;
    }

    this.animTimer += dt * 4;
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;

    if (this.type === 3) {
      this.x += this.vx;
      this.y = this.targetY + Math.sin(this.animTimer * 0.8) * 8;
    } else {
      this.x += this.vx;
    }

    const minX = this.width / 2 + 10;
    const maxX = V_WIDTH - this.width / 2 - 10;
    if (this.x <= minX) {
      this.x = minX;
      this.vx = Math.abs(this.vx);
    } else if (this.x >= maxX) {
      this.x = maxX;
      this.vx = -Math.abs(this.vx);
    }

    if (this.type === 0) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        if (!this.shieldActive) {
          this.shieldActive = true;
          this.shieldTimer = this.shieldDuration;
          audio.bossShieldActivate();
          addPopup('SHIELD UP', this.x, this.y + 40, '#7cc7dc');
          document.getElementById('boss-shield-ui').textContent = 'HEX DEFLECTOR ACTIVE';
          document.getElementById('boss-shield-ui').classList.remove('hidden');
        } else {
          this.shieldActive = false;
          this.shieldTimer = this.shieldCooldown;
          addPopup('SHIELD DOWN!', this.x, this.y + 40, '#e0584c');
          document.getElementById('boss-shield-ui').classList.add('hidden');
        }
      }
    } else if (this.type === 1) {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        this.isPhasing = true;
        audio.bossShieldActivate();
        addPopup('PHASE WARP', this.x, this.y + 40, '#9fdbe8');
        document.getElementById('boss-shield-ui').textContent = 'PHASE WARP ACTIVE';
        document.getElementById('boss-shield-ui').classList.remove('hidden');

        const newX = 60 + Math.random() * (V_WIDTH - 120);
        createExplosion(this.x, this.y, 10, '#876cc9');
        this.x = newX;
        createExplosion(this.x, this.y, 10, '#9fdbe8');

        setTimeout(() => {
          this.isPhasing = false;
          document.getElementById('boss-shield-ui').classList.add('hidden');
        }, 600);

        this.phaseTimer = this.phaseCooldown;
      }
    } else if (this.type === 2) {
      this.heatwaveTimer -= dt;
      if (this.heatwaveTimer <= 0) {
        if (!this.heatwaveActive) {
          this.heatwaveActive = true;
          this.heatwaveTimer = this.heatwaveDuration;
          audio.bossShieldActivate();
          addPopup('THERMAL SHIELD', this.x, this.y + 40, '#ffaa00');
          document.getElementById('boss-shield-ui').textContent = 'THERMAL BARRIER ACTIVE';
          document.getElementById('boss-shield-ui').classList.remove('hidden');
        } else {
          this.heatwaveActive = false;
          this.heatwaveTimer = this.heatwaveCooldown;
          addPopup('COOLING DOWN!', this.x, this.y + 40, '#ff3700');
          document.getElementById('boss-shield-ui').classList.add('hidden');
        }
      }
    } else if (this.type === 3) {
      this.droneAngle += dt * 3.2;
      this.drones[0].x = this.x + Math.cos(this.droneAngle) * 58;
      this.drones[0].y = this.y + Math.sin(this.droneAngle) * 22;
      this.drones[1].x = this.x - Math.cos(this.droneAngle) * 58;
      this.drones[1].y = this.y - Math.sin(this.droneAngle) * 22;
    }

    this.attackTimer -= dt;
    if (this.attackTimer <= 0 && this.y >= this.targetY - 10) {
      const prog = getGameProgression();
      this.attackPattern = (this.attackPattern + 1) % 3;
      this.fireAttack();
      const baseAtk = this.type === 1 ? 1.05 : (this.type === 2 ? 1.45 : 1.25);
      this.attackTimer = (baseAtk * (1.0 - prog * 0.25)) + Math.random() * 0.35;
    }
  }

  fireAttack() {
    audio.bossShoot();

    if (this.type === 0) {
      if (this.attackPattern === 0) {
        bossProjectiles.push(new BossProjectile(this.x - 38, this.y + 22, 0, 5.5, 'plasma', '#ff4b3e'));
        bossProjectiles.push(new BossProjectile(this.x + 38, this.y + 22, 0, 5.5, 'plasma', '#ff4b3e'));
      } else if (this.attackPattern === 1) {
        bossProjectiles.push(new BossProjectile(this.x, this.y + 26, 0, 5.0, 'spread', '#e0584c'));
        bossProjectiles.push(new BossProjectile(this.x - 20, this.y + 22, -1.8, 4.6, 'spread', '#e0584c'));
        bossProjectiles.push(new BossProjectile(this.x + 20, this.y + 22, 1.8, 4.6, 'spread', '#e0584c'));
      } else {
        bossProjectiles.push(new BossProjectile(this.x, this.y + 28, (Math.random() - 0.5) * 1.5, 4.2, 'homing', '#4fd1a5'));
      }
    } else if (this.type === 1) {
      if (this.attackPattern === 0) {
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            if (gameState === 'PLAYING' && currentBoss) {
              bossProjectiles.push(new BossProjectile(this.x + (i - 1) * 12, this.y + 22, (i - 1) * 0.6, 6.8, 'needle', '#876cc9'));
            }
          }, i * 110);
        }
      } else if (this.attackPattern === 1) {
        bossProjectiles.push(new BossProjectile(this.x - 18, this.y + 24, -3.2, 4.5, 'bounce', '#9fdbe8'));
        bossProjectiles.push(new BossProjectile(this.x + 18, this.y + 24, 3.2, 4.5, 'bounce', '#9fdbe8'));
      } else {
        bossProjectiles.push(new BossProjectile(this.x - 25, this.y + 22, -1, 4.5, 'homing', '#cc44ff'));
        bossProjectiles.push(new BossProjectile(this.x + 25, this.y + 22, 1, 4.5, 'homing', '#cc44ff'));
      }
    } else if (this.type === 2) {
      if (this.attackPattern === 0) {
        bossProjectiles.push(new BossProjectile(this.x - 30, this.y + 26, -0.6, 4.8, 'mortar', '#ff3700'));
        bossProjectiles.push(new BossProjectile(this.x + 30, this.y + 26, 0.6, 4.8, 'mortar', '#ff3700'));
      } else if (this.attackPattern === 1) {
        bossProjectiles.push(new BossProjectile(this.x - 30, this.y + 24, -2.4, 4.4, 'spread', '#ffaa00'));
        bossProjectiles.push(new BossProjectile(this.x - 10, this.y + 26, -0.8, 4.8, 'spread', '#ff8800'));
        bossProjectiles.push(new BossProjectile(this.x + 10, this.y + 26, 0.8, 4.8, 'spread', '#ff8800'));
        bossProjectiles.push(new BossProjectile(this.x + 30, this.y + 24, 2.4, 4.4, 'spread', '#ffaa00'));
      } else {
        bossProjectiles.push(new BossProjectile(this.x, this.y + 30, 0, 4.0, 'homing', '#ffd700'));
      }
    } else {
      if (this.attackPattern === 0) {
        for (let i = -2; i <= 2; i++) {
          bossProjectiles.push(new BossProjectile(this.x + i * 14, this.y + 24, i * 1.2, 4.8, 'plasma', '#56c98c'));
        }
      } else if (this.attackPattern === 1) {
        bossProjectiles.push(new BossProjectile(this.x - 35, this.y + 22, -1.2, 4.4, 'homing', '#39ff14'));
        bossProjectiles.push(new BossProjectile(this.x + 35, this.y + 22, 1.2, 4.4, 'homing', '#39ff14'));
      } else {
        bossProjectiles.push(new BossProjectile(this.x, this.y + 28, -2.0, 5.2, 'bounce', '#f5be41'));
        bossProjectiles.push(new BossProjectile(this.x, this.y + 28, 2.0, 5.2, 'bounce', '#f5be41'));
      }
    }
  }

  takeDamage(amount, laserX, laserY) {
    if (this.type === 0 && this.shieldActive) {
      audio.bossShieldDeflect();
      addPopup('DEFLECTED', this.x + (Math.random() - 0.5) * 40, this.y + 25, '#7cc7dc');
      return false;
    }

    if (this.type === 1 && this.isPhasing) {
      addPopup('PHASED', this.x, this.y + 25, '#876cc9');
      return false;
    }

    if (this.type === 2 && this.heatwaveActive) {
      audio.bossShieldDeflect();
      addPopup('VAPORIZED', laserX || this.x, laserY || (this.y + 25), '#ffaa00');
      return false;
    }

    if (this.type === 3 && laserX && laserY) {
      const d1 = (laserX - this.drones[0].x) ** 2 + (laserY - this.drones[0].y) ** 2;
      const d2 = (laserX - this.drones[1].x) ** 2 + (laserY - this.drones[1].y) ** 2;
      if (d1 < 360 || d2 < 360) {
        audio.bossShieldDeflect();
        createExplosion(laserX, laserY, 5, '#56c98c');
        addPopup('DRONE BLOCKED', laserX, laserY, '#56c98c');
        return false;
      }
    }

    this.hp -= amount;
    this.hitFlashTimer = 0.08;
    audio.bossHit();

    if (Math.random() < 0.2) {
      this.vx = (Math.random() > 0.5 ? 1 : -1) * (this.speed * 1.35);
    }

    const pct = Math.max(0, (this.hp / this.maxHp) * 100);
    document.getElementById('boss-hp-fill').style.width = `${pct}%`;
    document.getElementById('boss-hp-text').textContent = `${Math.max(0, this.hp)} / ${this.maxHp}`;
    return true;
  }

  draw() {
    const flash = this.hitFlashTimer > 0;
    const drawArmoredHull = (pathFn, baseCol, litCol, edgeCol, lw = 2.2) => {
      pathFn();
      if (flash) {
        ctx.fillStyle = '#f5f7fa';
      } else if (lowMemMode) {
        ctx.fillStyle = baseCol;
      } else {
        const g = ctx.createLinearGradient(-50, -25, 50, 28);
        g.addColorStop(0, litCol);
        g.addColorStop(0.35, baseCol);
        g.addColorStop(1, '#0b0d12');
        ctx.fillStyle = g;
      }
      ctx.fill();
      ctx.strokeStyle = flash ? '#ffaa22' : edgeCol;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'bevel';
      ctx.stroke();
    };

    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.type === 0) {
      // Tactical Dreadnought Carrier (charcoal & oxide-crimson armor plates)
      if (this.shieldActive) {
        ctx.strokeStyle = '#7cc7dc';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 5]);
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width * 0.65, this.height * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(124, 199, 220, 0.10)';
        ctx.fill();
      }

      drawArmoredHull(() => {
        ctx.beginPath();
        ctx.moveTo(0, 29);
        ctx.lineTo(24, 21);
        ctx.lineTo(54, 8);
        ctx.lineTo(48, -18);
        ctx.lineTo(24, -25);
        ctx.lineTo(0, -18);
        ctx.lineTo(-24, -25);
        ctx.lineTo(-48, -18);
        ctx.lineTo(-54, 8);
        ctx.lineTo(-24, 21);
        ctx.closePath();
      }, '#271e22', '#47333a', '#c95e54', 2.2);

      // Armor deck panel seams
      ctx.strokeStyle = 'rgba(238, 241, 246, 0.2)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-36, 4); ctx.lineTo(-14, -10); ctx.lineTo(0, -4); ctx.lineTo(14, -10); ctx.lineTo(36, 4);
      ctx.moveTo(-24, -25); ctx.lineTo(-18, 20);
      ctx.moveTo(24, -25); ctx.lineTo(18, 20);
      ctx.stroke();

      // Rear heatsink vents
      ctx.fillStyle = '#0e1015';
      for (const vx of [-30, -22, 16, 24]) {
        ctx.fillRect(vx, -16, 5, 6);
      }

      // Flanking heavy turret pods
      ctx.fillStyle = '#181c24';
      ctx.strokeStyle = '#8fa6c2';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-44, 6, 9, 14);
      ctx.strokeRect(-44, 6, 9, 14);
      ctx.fillRect(35, 6, 9, 14);
      ctx.strokeRect(35, 6, 9, 14);
      ctx.fillStyle = '#ff4b3e';
      ctx.fillRect(-41, 17, 3, 5);
      ctx.fillRect(38, 17, 3, 5);

      // Recessed command bridge & glowing reactor aperture
      ctx.fillStyle = '#11141a';
      ctx.fillRect(-14, -6, 28, 16);
      ctx.strokeStyle = '#c95e54';
      ctx.strokeRect(-14, -6, 28, 16);

      ctx.fillStyle = '#4fd1a5';
      ctx.fillRect(-8, 0, 16, 5);
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(-4, 1.5, 8, 2);

    } else if (this.type === 1) {
      // Carbon-Indigo Phase Interceptor
      ctx.globalAlpha = this.isPhasing ? 0.34 : 1.0;

      drawArmoredHull(() => {
        ctx.beginPath();
        ctx.moveTo(0, 25);
        ctx.lineTo(18, 12);
        ctx.lineTo(50, -5);
        ctx.lineTo(42, -23);
        ctx.lineTo(16, -14);
        ctx.lineTo(0, -27);
        ctx.lineTo(-16, -14);
        ctx.lineTo(-42, -23);
        ctx.lineTo(-50, -5);
        ctx.lineTo(-18, 12);
        ctx.closePath();
      }, '#1e1b2d', '#373054', '#8e7ac9', 2.2);

      // Structural wing ribs & phase pylons
      ctx.strokeStyle = 'rgba(159, 219, 232, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-45, -6); ctx.lineTo(-16, 8);
      ctx.moveTo(45, -6); ctx.lineTo(16, 8);
      ctx.moveTo(-28, -16); ctx.lineTo(-12, 16);
      ctx.moveTo(28, -16); ctx.lineTo(12, 16);
      ctx.stroke();

      // Wingtip hazard markings
      ctx.fillStyle = '#7cc7dc';
      ctx.fillRect(-43, -15, 5, 3);
      ctx.fillRect(38, -15, 5, 3);

      // Slit sensor reactor core
      ctx.fillStyle = '#11131b';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9fdbe8';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#9fdbe8';
      ctx.fillRect(-5, -1.5, 10, 3);

      ctx.globalAlpha = 1.0;

    } else if (this.type === 2) {
      // Industrial Siege Bastion (gunmetal & hazard amber/rust)
      if (this.heatwaveActive) {
        ctx.strokeStyle = 'rgba(232, 122, 72, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, this.width * 0.68, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      drawArmoredHull(() => {
        ctx.beginPath();
        ctx.moveTo(-36, -30);
        ctx.lineTo(36, -30);
        ctx.lineTo(58, -10);
        ctx.lineTo(52, 22);
        ctx.lineTo(24, 32);
        ctx.lineTo(-24, 32);
        ctx.lineTo(-52, 22);
        ctx.lineTo(-58, -10);
        ctx.closePath();
      }, '#2c1e1a', '#4d3228', '#e87a48', 2.4);

      // Heavy bulkhead armor plates & hazard stripes
      ctx.fillStyle = '#ffaa22';
      ctx.globalAlpha = 0.78;
      ctx.fillRect(-46, -12, 8, 4);
      ctx.fillRect(-46, -5, 8, 4);
      ctx.fillRect(38, -12, 8, 4);
      ctx.fillRect(38, -5, 8, 4);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = 'rgba(238, 241, 246, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-38, 4); ctx.lineTo(-18, 20);
      ctx.moveTo(38, 4); ctx.lineTo(18, 20);
      ctx.moveTo(-26, -30); ctx.lineTo(-26, 26);
      ctx.moveTo(26, -30); ctx.lineTo(26, 26);
      ctx.stroke();

      // Dual twin-barrel furnace cannons
      ctx.fillStyle = '#14161b';
      ctx.strokeStyle = '#d98a4a';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-37, 17, 12, 16);
      ctx.strokeRect(-37, 17, 12, 16);
      ctx.fillRect(25, 17, 12, 16);
      ctx.strokeRect(25, 17, 12, 16);
      ctx.fillStyle = '#ff4b3e';
      ctx.fillRect(-34, 29, 6, 4);
      ctx.fillRect(28, 29, 6, 4);

      // Armored furnace core with crosshair collar
      ctx.fillStyle = '#141210';
      ctx.beginPath();
      ctx.arc(0, 1, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffaa22';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#f5be41';
      ctx.beginPath();
      ctx.arc(0, 1, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(0, 1, 3.5, 0, Math.PI * 2);
      ctx.fill();

    } else {
      // Orbital Command Matrix (weathered olive-slate & brass octagon)
      drawArmoredHull(() => {
        ctx.beginPath();
        ctx.moveTo(-18, -28);
        ctx.lineTo(18, -28);
        ctx.lineTo(44, -10);
        ctx.lineTo(44, 10);
        ctx.lineTo(18, 28);
        ctx.lineTo(-18, 28);
        ctx.lineTo(-44, 10);
        ctx.lineTo(-44, -10);
        ctx.closePath();
      }, '#1c2823', '#2e453b', '#56b88e', 2.2);

      // Articulated brass sensor booms
      ctx.strokeStyle = '#d4a64a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(0, -40);
      ctx.moveTo(0, 28); ctx.lineTo(0, 40);
      ctx.moveTo(-44, 0); ctx.lineTo(-58, 0);
      ctx.moveTo(44, 0); ctx.lineTo(58, 0);
      ctx.stroke();

      ctx.fillStyle = '#4fd1a5';
      ctx.fillRect(-3, -43, 6, 4);
      ctx.fillRect(-3, 39, 6, 4);
      ctx.fillRect(-61, -3, 4, 6);
      ctx.fillRect(57, -3, 4, 6);

      // Recessed inner plate seams
      ctx.strokeStyle = 'rgba(238, 241, 246, 0.22)';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(-24, -14, 48, 28);

      // Brass shutter iris core
      ctx.fillStyle = '#111614';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d4a64a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#f5be41';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d1012';
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    if (this.type === 3) {
      for (const d of this.drones) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.fillStyle = '#1e2c26';
        ctx.strokeStyle = '#56b88e';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -9);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 9);
        ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f5be41';
        ctx.fillRect(-2.5, -2.5, 5, 5);
        ctx.restore();
      }
    }
  }
}

// --- HELPER: NEON SHIELD COLORS BY LEVEL ---
function getShieldPalette(level) {
  if (level >= 3) {
    return { stroke: '#ff0044', fill: 'rgba(255, 0, 68, 0.24)', glow: '#ff0044' };
  } else if (level === 2) {
    return { stroke: '#bf00ff', fill: 'rgba(191, 0, 255, 0.24)', glow: '#bf00ff' };
  }
  return { stroke: '#7cc7dc', fill: 'rgba(124, 199, 220, 0.22)', glow: '#7cc7dc' };
}

// --- PLAYER ---
const player = {
  x: V_WIDTH / 2,
  y: V_HEIGHT - 85,
  width: 38,
  height: 48,
  vx: 0,
  vy: 0,
  targetVx: 0,
  targetVy: 0,
  targetX: undefined,
  targetY: undefined,
  speed: 8.5,
  tilt: 0,
  lives: 3,
  maxLives: 3,
  hasShield: false,
  shieldLevel: 1,
  invulnerableTimer: 0,
  isFiring: false,
  fireCooldown: 0,
  engineParticles: [],
  particleSkip: 0,
  cannonLevel: 2,
  fireCooldownRate: 0.15,
  laserDamage: 1,
  magnetRange: 0,
  magnetSpeed: 7.5,
  autoShield: false,
  autoShieldTimer: 26,
  autoShieldCooldown: 26,
  empCore: false,
  empScoreBonus: 10,
  empShieldBonus: false,
  empAutoBoss: false,
  hyperTrails: false,
  droneCount: 0,
  droneFireRate: 0.65,
  droneFireTimer: 0,
  droneAngle: 0,
  blastRadius: 0,
  chronoLevel: 0,
  chronoTimeScale: 1,
  chronoDuration: 1.2,
  chronoMaxCooldown: 12,
  chronoActiveTimer: 0,
  chronoCooldown: 0,
  critChance: 0,
  critMultiplier: 1,

  reset() {
    this.x = V_WIDTH / 2;
    this.y = V_HEIGHT - 85;
    this.vx = 0;
    this.vy = 0;
    this.targetVx = 0;
    this.targetVy = 0;
    this.targetX = undefined;
    this.targetY = undefined;
    this.speed = 8.5;
    this.tilt = 0;
    this.lives = 3;
    this.maxLives = 3;
    this.hasShield = false;
    this.shieldLevel = 1;
    this.invulnerableTimer = 0;
    this.isFiring = false;
    this.fireCooldown = 0;
    this.engineParticles.length = 0;
    this.particleSkip = 0;

    this.cannonLevel = 2;
    this.fireCooldownRate = 0.15;
    this.laserDamage = 1;
    this.magnetRange = 0;
    this.magnetSpeed = 7.5;
    this.autoShield = false;
    this.autoShieldTimer = 26;
    this.autoShieldCooldown = 26;
    this.empCore = false;
    this.empScoreBonus = 10;
    this.empShieldBonus = false;
    this.empAutoBoss = false;
    this.hyperTrails = false;

    this.droneCount = 0;
    this.droneFireRate = 0.65;
    this.droneFireTimer = 0;
    this.droneAngle = 0;

    this.blastRadius = 0;

    this.chronoLevel = 0;
    this.chronoTimeScale = 1;
    this.chronoDuration = 1.2;
    this.chronoMaxCooldown = 12;
    this.chronoActiveTimer = 0;
    this.chronoCooldown = 0;

    this.critChance = 0;
    this.critMultiplier = 1;
  },

  update(dt) {
    if (isPointerDown && this.targetX !== undefined) {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const follow = 1 - Math.exp(-34 * dt);
      this.vx = dx * follow;
      this.vy = dy * follow;
      this.x += this.vx;
      this.y += this.vy;
      if (Math.abs(dx) < 0.35) { this.x = this.targetX; this.vx = 0; }
      if (Math.abs(dy) < 0.35) { this.y = this.targetY; this.vy = 0; }
    } else {
      const brake = 1 - Math.exp(-26 * dt);
      this.vx += (this.targetVx - this.vx) * brake;
      this.vy += (this.targetVy - this.vy) * brake;
      this.x += this.vx;
      this.y += this.vy;
      if (Math.abs(this.vx) < 0.05 && this.targetVx === 0) this.vx = 0;
      if (Math.abs(this.vy) < 0.05 && this.targetVy === 0) this.vy = 0;
    }

    const halfW = this.width / 2;
    if (this.x < halfW + 10) {
      this.x = halfW + 10;
      this.vx = 0;
    } else if (this.x > V_WIDTH - halfW - 10) {
      this.x = V_WIDTH - halfW - 10;
      this.vx = 0;
    }

    const minY = Math.floor(V_HEIGHT * 0.50);
    const maxY = V_HEIGHT - 55;
    if (this.y < minY) {
      this.y = minY;
      this.vy = 0;
    } else if (this.y > maxY) {
      this.y = maxY;
      this.vy = 0;
    }

    this.tilt = (this.vx / this.speed) * 0.35;
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;

    if (this.autoShield && !this.hasShield) {
      this.autoShieldTimer -= dt;
      if (this.autoShieldTimer <= 0) {
        this.hasShield = true;
        this.autoShieldTimer = this.autoShieldCooldown;
        audio.collectShield();
        vibrate(40);
        const shieldCol = getShieldPalette(this.shieldLevel).stroke;
        addPopup('BARRIER READY', this.x, this.y - 35, shieldCol);
      }
    }

    if (this.chronoCooldown > 0) this.chronoCooldown -= dt;
    if (this.chronoActiveTimer > 0) this.chronoActiveTimer -= dt;
    if (this.chronoLevel > 0 && this.chronoCooldown <= 0 && this.chronoActiveTimer <= 0) {
      let nearDanger = false;
      const dangerDistSq = 56 * 56;
      for (let i = 0; i < minions.length; i++) {
        const m = minions[i];
        const dsq = (this.x - m.x) ** 2 + (this.y - m.y) ** 2;
        if (dsq < dangerDistSq) { nearDanger = true; break; }
      }
      if (!nearDanger) {
        for (let i = 0; i < bossProjectiles.length; i++) {
          const p = bossProjectiles[i];
          const dsq = (this.x - p.x) ** 2 + (this.y - p.y) ** 2;
          if (dsq < dangerDistSq) { nearDanger = true; break; }
        }
      }
      if (nearDanger) {
        this.chronoActiveTimer = this.chronoDuration;
        this.chronoCooldown = this.chronoMaxCooldown;
        audio.chronoWarp();
        vibrate(40);
        addPopup('⏳ CHRONO WARP!', this.x, this.y - 45, '#9fdbe8');
      }
    }

    if (this.droneCount > 0) {
      this.droneAngle += dt * 3.0;
      this.droneFireTimer -= dt;
      if (this.droneFireTimer <= 0) {
        this.droneFireTimer = this.droneFireRate;
        for (let i = 0; i < this.droneCount; i++) {
          const a = this.droneAngle + (i * Math.PI * 2 / this.droneCount);
          const dx = this.x + Math.cos(a) * 38;
          const dy = this.y + Math.sin(a) * 20;
          lasers.push(new Laser(dx, dy - 8, 0, this.laserDamage, false, true));
        }
        audio.laserPew();
      }
    }

    if (this.isFiring || (gameState === 'PLAYING' && autoFireEnabled)) {
      this.fireCooldown -= dt;
      if (this.fireCooldown <= 0) {
        this.fireCooldown = this.fireCooldownRate;

        const isCrit = this.critChance > 0 && Math.random() < this.critChance;
        const dmg = this.laserDamage * (isCrit ? this.critMultiplier : 1);

        if (this.cannonLevel === 3) {
          lasers.push(new Laser(this.x, this.y - 14, 0, dmg, isCrit));
          lasers.push(new Laser(this.x - 14, this.y - 10, -1.3, dmg, isCrit));
          lasers.push(new Laser(this.x + 14, this.y - 10, 1.3, dmg, isCrit));
        } else if (this.cannonLevel === 4) {
          lasers.push(new Laser(this.x - 7, this.y - 14, -0.7, dmg, isCrit));
          lasers.push(new Laser(this.x + 7, this.y - 14, 0.7, dmg, isCrit));
          lasers.push(new Laser(this.x - 18, this.y - 10, -2.0, dmg, isCrit));
          lasers.push(new Laser(this.x + 18, this.y - 10, 2.0, dmg, isCrit));
        } else if (this.cannonLevel >= 5) {
          lasers.push(new Laser(this.x, this.y - 15, 0, dmg, isCrit));
          lasers.push(new Laser(this.x - 10, this.y - 12, -1.3, dmg, isCrit));
          lasers.push(new Laser(this.x + 10, this.y - 12, 1.3, dmg, isCrit));
          lasers.push(new Laser(this.x - 20, this.y - 9, -2.6, dmg, isCrit));
          lasers.push(new Laser(this.x + 20, this.y - 9, 2.6, dmg, isCrit));
        } else {
          lasers.push(new Laser(this.x - 14, this.y - 12, 0, dmg, isCrit));
          lasers.push(new Laser(this.x + 14, this.y - 12, 0, dmg, isCrit));
        }
        audio.laserPew();
      }
    } else {
      this.fireCooldown = 0;
    }

    const thrust = getEquippedThrust();
    const thrustBoost = this.vy < -0.5 ? 2.2 : (this.vy > 0.5 ? -1.2 : 0);
    this.particleSkip = (this.particleSkip + 1) % 2;
    if (this.particleSkip === 0 && this.engineParticles.length < (this.hyperTrails || thrust.twin ? 20 : 12)) {
      const offsets = thrust.twin ? [-7, 7] : [0];
      for (const offX of offsets) {
        const c = thrust.colors[Math.floor(Math.random() * thrust.colors.length)];
        this.engineParticles.push({
          x: this.x + offX + (Math.random() - 0.5) * 4,
          y: this.y + 18,
          vx: (Math.random() - 0.5) * 1.4 - this.vx * 0.18,
          vy: Math.max(1.8, 4 + thrustBoost + Math.random() * 3),
          size: (this.hyperTrails ? 4.2 : 3.5) + thrust.sizeBoost + (this.vy < -0.5 ? 0.6 : 0),
          life: 0.65,
          color: c,
          shape: thrust.shape
        });
      }
    }

    for (let i = this.engineParticles.length - 1; i >= 0; i--) {
      const p = this.engineParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.8;
      if (p.life <= 0) this.engineParticles.splice(i, 1);
    }
  },

  menuFlight(dt) {
    const t = performance.now() * 0.0012;
    const targetX = V_WIDTH / 2 + Math.sin(t) * 115;
    const targetY = V_HEIGHT * 0.34 + Math.cos(t * 2) * 26;

    this.vx = (targetX - this.x) * 4 * dt;
    this.x += this.vx;
    this.y += (targetY - this.y) * 4 * dt;
    this.tilt = Math.max(-0.38, Math.min(0.38, this.vx * 0.08));

    const thrust = getEquippedThrust();
    this.particleSkip = (this.particleSkip + 1) % 2;
    if (this.particleSkip === 0 && this.engineParticles.length < 18) {
      const offsets = thrust.twin ? [-7, 7] : [0];
      for (const offX of offsets) {
        const c = thrust.colors[Math.floor(Math.random() * thrust.colors.length)];
        this.engineParticles.push({
          x: this.x + offX + (Math.random() - 0.5) * 4,
          y: this.y + 18,
          vx: (Math.random() - 0.5) * 1.2 - this.vx * 0.15,
          vy: 3.5 + Math.random() * 2.5,
          size: 3.5 + thrust.sizeBoost,
          life: 0.65,
          color: c,
          shape: thrust.shape
        });
      }
    }

    for (let i = this.engineParticles.length - 1; i >= 0; i--) {
      const p = this.engineParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.6;
      if (p.life <= 0) this.engineParticles.splice(i, 1);
    }
  },

  draw() {
    for (const p of this.engineParticles) {
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.size * 1.3);
        ctx.lineTo(p.x + p.size, p.y);
        ctx.lineTo(p.x, p.y + p.size * 1.3);
        ctx.lineTo(p.x - p.size, p.y);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'streak') {
        ctx.fillRect(p.x - p.size * 0.45, p.y - p.size * 1.6, p.size * 0.9, p.size * 3.2);
      } else if (p.shape === 'ring') {
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.6 - p.life), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt);

    if (this.hasShield) {
      const pal = getShieldPalette(this.shieldLevel);
      ctx.save();
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = lowMemMode ? 0 : 14;
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2.8;
      ctx.fillStyle = pal.fill;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    renderShipDesign(ctx, getEquippedPlane(), this.isFiring);

    ctx.restore();

    if (this.droneCount > 0) {
      for (let i = 0; i < this.droneCount; i++) {
        const a = this.droneAngle + (i * Math.PI * 2 / this.droneCount);
        const dx = this.x + Math.cos(a) * 38;
        const dy = this.y + Math.sin(a) * 20;

        ctx.save();
        ctx.translate(dx, dy);
        ctx.fillStyle = '#0a2012';
        ctx.strokeStyle = '#39ff14';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(6, 4);
        ctx.lineTo(0, 2);
        ctx.lineTo(-6, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#9fdbe8';
        ctx.beginPath();
        ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    if (this.chronoActiveTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 44 + Math.sin(Date.now() / 90) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
};

// --- 10 EXPEDITION SPACE SECTORS & COSMIC SPACE ENGINE ---
const SPACE_SECTORS = [
  {
    id: 1,
    name: 'DEEP NEBULA',
    title: 'SECTOR 1 • DEEP NEBULA',
    badge: 'SEC-01 • DEEP NEBULA',
    skyTop: '#02040e',
    skyMid: '#060b22',
    skyBot: '#0a1236',
    gridCol: 'rgba(124, 199, 220, 0.08)',
    gridHCol: 'rgba(224, 88, 76, 0.08)',
    theme: '#7cc7dc',
    dustCol: 'rgba(124, 199, 220, 0.45)',
    starTint: 'rgba(124, 199, 220, 0.85)'
  },
  {
    id: 2,
    name: 'ASTEROID BELT',
    title: 'SECTOR 2 • ASTEROID BELT',
    badge: 'SEC-02 • ASTEROID BELT',
    skyTop: '#080603',
    skyMid: '#161108',
    skyBot: '#251a0d',
    gridCol: 'rgba(255, 170, 0, 0.08)',
    gridHCol: 'rgba(255, 100, 0, 0.08)',
    theme: '#ffaa00',
    dustCol: 'rgba(255, 180, 50, 0.45)',
    starTint: 'rgba(255, 200, 100, 0.85)'
  },
  {
    id: 3,
    name: 'BINARY SOLAR FORGE',
    title: 'SECTOR 3 • BINARY SOLAR FORGE',
    badge: 'SEC-03 • SOLAR FORGE',
    skyTop: '#140402',
    skyMid: '#260805',
    skyBot: '#3b0f08',
    gridCol: 'rgba(255, 60, 0, 0.09)',
    gridHCol: 'rgba(255, 180, 0, 0.09)',
    theme: '#ff4400',
    dustCol: 'rgba(255, 100, 20, 0.5)',
    starTint: 'rgba(255, 180, 60, 0.85)'
  },
  {
    id: 4,
    name: 'CYBER PULSAR',
    title: 'SECTOR 4 • CYBER PULSAR',
    badge: 'SEC-04 • CYBER PULSAR',
    skyTop: '#0b0315',
    skyMid: '#1a062c',
    skyBot: '#280a44',
    gridCol: 'rgba(135, 108, 201, 0.09)',
    gridHCol: 'rgba(155, 130, 214, 0.09)',
    theme: '#9b82d6',
    dustCol: 'rgba(200, 50, 255, 0.5)',
    starTint: 'rgba(220, 80, 255, 0.85)'
  },
  {
    id: 5,
    name: 'SUPERNOVA REMNANT',
    title: 'SECTOR 5 • SUPERNOVA REMNANT',
    badge: 'SEC-05 • SUPERNOVA',
    skyTop: '#02100b',
    skyMid: '#052218',
    skyBot: '#083426',
    gridCol: 'rgba(79, 209, 165, 0.09)',
    gridHCol: 'rgba(124, 199, 220, 0.09)',
    theme: '#4fd1a5',
    dustCol: 'rgba(79, 209, 165, 0.5)',
    starTint: 'rgba(0, 255, 200, 0.85)'
  },
  {
    id: 6,
    name: 'EVENT HORIZON ABYSS',
    title: 'SECTOR 6 • EVENT HORIZON ABYSS',
    badge: 'SEC-06 / EVENT HORIZON',
    skyTop: '#010205',
    skyMid: '#03050f',
    skyBot: '#05081c',
    gridCol: 'rgba(0, 140, 255, 0.08)',
    gridHCol: 'rgba(120, 0, 255, 0.08)',
    theme: '#0088ff',
    dustCol: 'rgba(0, 180, 255, 0.45)',
    starTint: 'rgba(100, 180, 255, 0.85)'
  },
  {
    id: 7,
    name: 'CRYO-COMET FIELD',
    title: 'SECTOR 7 • CRYO-COMET FIELD',
    badge: 'SEC-07 • CRYO-COMETS',
    skyTop: '#030a13',
    skyMid: '#071525',
    skyBot: '#0b2139',
    gridCol: 'rgba(100, 220, 255, 0.08)',
    gridHCol: 'rgba(180, 240, 255, 0.08)',
    theme: '#66d9ff',
    dustCol: 'rgba(180, 240, 255, 0.55)',
    starTint: 'rgba(180, 230, 255, 0.9)'
  },
  {
    id: 8,
    name: 'GALACTIC CORE',
    title: 'SECTOR 8 • GALACTIC CORE',
    badge: 'SEC-08 • GALACTIC CORE',
    skyTop: '#0a0714',
    skyMid: '#1c142b',
    skyBot: '#322149',
    gridCol: 'rgba(255, 215, 0, 0.09)',
    gridHCol: 'rgba(255, 120, 200, 0.09)',
    theme: '#ffd700',
    dustCol: 'rgba(255, 220, 100, 0.55)',
    starTint: 'rgba(255, 220, 120, 0.95)'
  },
  {
    id: 9,
    name: 'DARK MATTER RIFT',
    title: 'SECTOR 9 • DARK MATTER RIFT',
    badge: '🔮 SEC-09 • DARK RIFT',
    skyTop: '#08020f',
    skyMid: '#150420',
    skyBot: '#220633',
    gridCol: 'rgba(220, 0, 255, 0.09)',
    gridHCol: 'rgba(120, 0, 255, 0.09)',
    theme: '#d400ff',
    dustCol: 'rgba(220, 80, 255, 0.5)',
    starTint: 'rgba(240, 100, 255, 0.9)'
  },
  {
    id: 10,
    name: 'OMEGA DYSON MATRIX',
    title: 'SECTOR 10 • OMEGA DYSON MATRIX',
    badge: '💠 SEC-10 • OMEGA MATRIX',
    skyTop: '#120207',
    skyMid: '#240411',
    skyBot: '#3a061c',
    gridCol: 'rgba(255, 75, 62, 0.1)',
    gridHCol: 'rgba(255, 200, 0, 0.1)',
    theme: '#ff4b3e',
    dustCol: 'rgba(255, 50, 100, 0.55)',
    starTint: 'rgba(255, 100, 150, 0.95)'
  }
];

let sectorBannerTimer = 0;

class CyberGrid {
  constructor() {
    this.sectorIndex = 0;
    this.targetSectorIndex = 0;
    this.transition = 1.0;
    this.stars = [];
    this.gridOffset = 0;
    this.animTimer = 0;
    this.pulsarAngle = 0;

    for (let i = 0; i < (lowMemMode ? 20 : 40); i++) {
      this.stars.push({
        x: Math.random() * V_WIDTH,
        y: Math.random() * V_HEIGHT,
        size: Math.random() * 1.2 + 0.6,
        speed: Math.random() * 0.5 + 0.3,
        color: 'rgba(124, 199, 220, 0.75)',
        twinkle: Math.random() * Math.PI * 2
      });
    }
    for (let i = 0; i < (lowMemMode ? 12 : 24); i++) {
      this.stars.push({
        x: Math.random() * V_WIDTH,
        y: Math.random() * V_HEIGHT,
        size: Math.random() * 1.8 + 1.2,
        speed: Math.random() * 1.3 + 0.8,
        color: '#ffffff',
        twinkle: Math.random() * Math.PI * 2
      });
    }
    for (let i = 0; i < 8; i++) {
      this.stars.push({
        x: Math.random() * V_WIDTH,
        y: Math.random() * V_HEIGHT,
        size: 2.2,
        length: 10 + Math.random() * 14,
        speed: Math.random() * 2.8 + 2.2,
        color: 'rgba(0, 255, 234, 0.85)',
        isStreak: true
      });
    }

    this.asteroids = [];
    for (let a = 0; a < 8; a++) {
      const r = 8 + Math.random() * 16;
      const pts = [];
      const numPts = 7;
      for (let p = 0; p < numPts; p++) {
        const ang = (p / numPts) * Math.PI * 2;
        const dist = r * (0.75 + Math.random() * 0.45);
        pts.push({ x: Math.cos(ang) * dist, y: Math.sin(ang) * dist });
      }
      this.asteroids.push({
        x: Math.random() * V_WIDTH,
        y: Math.random() * V_HEIGHT,
        r,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        speed: 0.6 + Math.random() * 1.2,
        pts
      });
    }

    this.solarEmbers = [];
    for (let e = 0; e < 14; e++) {
      this.solarEmbers.push({
        x: Math.random() * V_WIDTH,
        y: Math.random() * V_HEIGHT,
        vy: -(0.8 + Math.random() * 1.6),
        vx: (Math.random() - 0.5) * 0.8,
        size: 1.5 + Math.random() * 2.5,
        life: Math.random()
      });
    }

    this.cryoComets = [];
    for (let c = 0; c < 4; c++) {
      this.cryoComets.push({
        x: Math.random() * V_WIDTH,
        y: -40 - Math.random() * 300,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 4.5 + Math.random() * 3.5,
        length: 45 + Math.random() * 55,
        r: 3.5 + Math.random() * 2.5
      });
    }

    this.lightningTimer = 0;
    this.lightningFlash = 0;
  }

  setSector(newIndex, immediate = false) {
    if (!spaceEnvEnabled) {
      this.sectorIndex = 0;
      this.transition = 1.0;
      const badgeEl = document.getElementById('hud-sector-badge');
      if (badgeEl) badgeEl.classList.add('hidden');
      const banner = document.getElementById('sector-banner');
      if (banner) banner.classList.add('hidden');
      return;
    }

    if (typeof newIndex !== 'number' || isNaN(newIndex)) newIndex = 0;
    newIndex = Math.max(0, Math.min(SPACE_SECTORS.length - 1, Math.floor(newIndex)));
    const sec = SPACE_SECTORS[newIndex];
    if (!sec) return;

    const badgeEl = document.getElementById('hud-sector-badge');
    if (badgeEl) {
      badgeEl.classList.remove('hidden');
      badgeEl.textContent = sec.badge;
      badgeEl.style.color = sec.theme;
      badgeEl.style.borderColor = sec.theme;
    }

    if (newIndex === this.sectorIndex && !immediate) return;
    this.sectorIndex = newIndex;
    this.transition = immediate ? 1.0 : 0.0;

    if (!immediate && gameState === 'PLAYING') {
      sectorBannerTimer = 2.4;
      const banner = document.getElementById('sector-banner');
      if (banner) {
        banner.textContent = `ENTERING ${sec.title}`;
        banner.style.background = `${sec.theme}33`;
        banner.style.borderColor = sec.theme;
        banner.style.boxShadow = `0 0 25px ${sec.theme}66`;
        banner.classList.remove('hidden');
      }
      audio.collectStar();
      addPopup(`${sec.title}`, V_WIDTH / 2, V_HEIGHT / 2 - 35, sec.theme);
    }
  }

  update(speedMultiplier, dt = 0.016) {
    this.animTimer += dt;
    this.pulsarAngle += dt * 1.8;
    if (this.transition < 1.0) {
      this.transition = Math.min(1.0, this.transition + dt * 0.8);
    }

    this.gridOffset = (this.gridOffset + 3.4 * speedMultiplier) % 40;
    for (const s of this.stars) {
      s.y += s.speed * speedMultiplier;
      if (s.twinkle !== undefined) s.twinkle += 0.05;
      if (s.y > V_HEIGHT + 20) {
        s.y = -14;
        s.x = Math.random() * V_WIDTH;
      }
    }

    if (!spaceEnvEnabled) return;

    if (this.sectorIndex === 1) {
      for (const a of this.asteroids) {
        a.y += a.speed * speedMultiplier;
        a.rot += a.rotSpeed;
        if (a.y > V_HEIGHT + a.r + 20) {
          a.y = -a.r - 20;
          a.x = Math.random() * V_WIDTH;
        }
      }
    }

    if (this.sectorIndex === 2) {
      for (const e of this.solarEmbers) {
        e.y += e.vy * speedMultiplier;
        e.x += e.vx;
        e.life -= dt * 0.5;
        if (e.y < -20 || e.life <= 0) {
          e.y = V_HEIGHT + 10;
          e.x = Math.random() * V_WIDTH;
          e.life = 0.8 + Math.random() * 0.4;
        }
      }
    }

    if (this.sectorIndex === 6) {
      for (const c of this.cryoComets) {
        c.y += c.vy * speedMultiplier;
        c.x += c.vx * speedMultiplier;
        if (c.y > V_HEIGHT + c.length + 30) {
          c.y = -60 - Math.random() * 200;
          c.x = Math.random() * V_WIDTH;
        }
      }
    }

    if (this.sectorIndex === 8) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 0.4 + Math.random() * 0.5;
        this.lightningTimer = 1.2 + Math.random() * 2.0;
      }
      if (this.lightningFlash > 0) this.lightningFlash -= dt * 2.8;
    }
  }

  draw() {
    const activeIdx = spaceEnvEnabled ? this.sectorIndex : 0;
    const sec = SPACE_SECTORS[activeIdx];

    const bgGrad = lowMemMode ? sec.skyMid : ctx.createLinearGradient(0, 0, 0, V_HEIGHT);
    if (typeof bgGrad !== 'string') bgGrad.addColorStop(0, sec.skyTop);
    if (typeof bgGrad !== 'string') bgGrad.addColorStop(0.5, sec.skyMid);
    if (typeof bgGrad !== 'string') bgGrad.addColorStop(1, sec.skyBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(-20, -20, V_WIDTH + 40, V_HEIGHT + 60);

    if (spaceEnvEnabled) {
      ctx.save();
      switch (activeIdx) {
        case 0:
          ctx.globalAlpha = 0.18;
          ctx.fillStyle = '#7cc7dc';
          ctx.beginPath();
          ctx.arc(V_WIDTH * 0.35, 180 + Math.sin(this.animTimer * 0.4) * 20, 110, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#9b82d6';
          ctx.beginPath();
          ctx.arc(V_WIDTH * 0.70, 320 + Math.cos(this.animTimer * 0.3) * 25, 130, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 1:
          ctx.globalAlpha = 0.85;
          for (const a of this.asteroids) {
            ctx.save();
            ctx.translate(a.x, a.y);
            ctx.rotate(a.rot);
            ctx.fillStyle = '#1e160f';
            ctx.strokeStyle = '#a67232';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let i = 0; i < a.pts.length; i++) {
              const pt = a.pts[i];
              if (i === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#100b07';
            ctx.beginPath();
            ctx.arc(a.r * 0.25, a.r * 0.2, a.r * 0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          break;

        case 2:
          ctx.globalAlpha = 0.25;
          ctx.fillStyle = '#ff4400';
          ctx.beginPath();
          ctx.arc(V_WIDTH * 0.3, -40, 150, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff9900';
          ctx.beginPath();
          ctx.arc(V_WIDTH * 0.75, -50, 130, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.75;
          ctx.fillStyle = '#ffd700';
          for (const e of this.solarEmbers) {
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
            ctx.fill();
          }
          break;

        case 3:
          ctx.save();
          ctx.translate(V_WIDTH / 2, 70);
          ctx.rotate(this.pulsarAngle);
          ctx.fillStyle = 'rgba(184, 41, 255, 0.14)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-600, -85);
          ctx.lineTo(-600, 85);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(600, -85);
          ctx.lineTo(600, 85);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(V_WIDTH / 2, 70, 8 + Math.sin(this.animTimer * 12) * 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#9b82d6';
          ctx.lineWidth = 3;
          ctx.stroke();
          break;

        case 4:
          ctx.globalAlpha = 0.22;
          ctx.strokeStyle = '#4fd1a5';
          ctx.lineWidth = 14;
          ctx.beginPath();
          for (let y = 0; y < V_HEIGHT; y += 25) {
            const x = V_WIDTH * 0.45 + Math.sin(y * 0.015 + this.animTimer * 0.8) * 65;
            if (y === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.strokeStyle = '#00d4ff';
          ctx.lineWidth = 10;
          ctx.beginPath();
          for (let y = 0; y < V_HEIGHT; y += 25) {
            const x = V_WIDTH * 0.65 + Math.cos(y * 0.012 + this.animTimer * 0.7) * 55;
            if (y === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;

        case 5:
          ctx.save();
          ctx.translate(V_WIDTH / 2, 85);
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = '#0088ff';
          ctx.beginPath();
          ctx.ellipse(0, 0, 110, 36, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffd700';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
          ctx.fillStyle = '#010206';
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#00e5ff';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.restore();
          break;

        case 6:
          ctx.globalAlpha = 0.75;
          for (const c of this.cryoComets) {
            ctx.save();
            ctx.strokeStyle = 'rgba(102, 217, 255, 0.45)';
            ctx.lineWidth = c.r * 1.6;
            ctx.beginPath();
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(c.x - c.vx * 6, c.y - c.length);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          break;

        case 7:
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(V_WIDTH / 2, 100, 140, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff66aa';
          ctx.beginPath();
          ctx.arc(V_WIDTH / 2, 90, 80, 0, Math.PI * 2);
          ctx.fill();
          break;

        case 8:
          ctx.globalAlpha = 0.28;
          ctx.strokeStyle = '#876cc9';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(20, 0); ctx.lineTo(V_WIDTH * 0.4, 200); ctx.lineTo(V_WIDTH * 0.2, 420); ctx.lineTo(V_WIDTH * 0.6, V_HEIGHT);
          ctx.moveTo(V_WIDTH * 0.4, 200); ctx.lineTo(V_WIDTH * 0.8, 280); ctx.lineTo(V_WIDTH - 20, 520);
          ctx.stroke();
          if (this.lightningFlash > 0) {
            ctx.globalAlpha = Math.min(0.4, this.lightningFlash);
            ctx.fillStyle = '#cc44ff';
            ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
          }
          break;

        case 9:
          ctx.save();
          ctx.translate(V_WIDTH / 2, 60);
          ctx.rotate(this.animTimer * 0.15);
          ctx.strokeStyle = 'rgba(255, 75, 62, 0.45)';
          ctx.lineWidth = 4;
          ctx.setLineDash([28, 16]);
          ctx.beginPath();
          ctx.arc(0, 0, 115, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255, 215, 0, 0.4)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 75, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
          break;
      }
      ctx.restore();
    }

    for (const s of this.stars) {
      if (s.isStreak) {
        ctx.strokeStyle = sec.theme;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x, s.y + s.length);
        ctx.stroke();
      } else {
        const alpha = s.twinkle !== undefined ? 0.6 + Math.sin(s.twinkle) * 0.35 : 1;
        ctx.fillStyle = s.color === '#ffffff' ? '#ffffff' : sec.starTint;
        ctx.globalAlpha = Math.max(0.25, Math.min(1, alpha));
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = sec.gridCol;
    ctx.lineWidth = 1;
    const cols = 8;
    for (let i = 0; i <= cols; i++) {
      const x = (V_WIDTH / cols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, V_HEIGHT + 20);
      ctx.stroke();
    }

    ctx.strokeStyle = sec.gridHCol;
    for (let y = this.gridOffset; y < V_HEIGHT + 20; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(V_WIDTH, y);
      ctx.stroke();
    }

    if (gameState === 'PLAYING') {
      const zoneTop = Math.floor(V_HEIGHT * 0.50) - 24;
      ctx.strokeStyle = `${sec.theme}33`;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(12, zoneTop);
      ctx.lineTo(V_WIDTH - 12, zoneTop);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
const cyberGrid = new CyberGrid();

// --- 4 BOSS MINION CLASSES ---
const minions = [];
let minionSpawnTimer = 0;

class Minion {
  constructor(x, type, roundLevel, patrolY = null) {
    this.x = x;
    this.baseX = x;
    this.y = -35;
    this.type = type;
    this.roundLevel = roundLevel;
    this.hitFlashTimer = 0;
    this.closeCallTriggered = false;
    this.animPhase = Math.random() * Math.PI * 2;
    this.staysOnScreen = false;

    const prog = getGameProgression();
    if (this.type === 'strafer') {
      this.staysOnScreen = true;
      this.radius = 20;
      this.targetY = patrolY !== null ? patrolY : (100 + Math.random() * 80);
      this.maxHp = 3 + Math.floor((roundLevel - 1) * 1.2);
      this.hp = this.maxHp;
      const baseSpeed = (2.0 + Math.min(1.5, roundLevel * 0.18)) * (1.0 + prog * 0.28);
      this.vx = (Math.random() > 0.5 ? 1 : -1) * baseSpeed;
      this.scoreValue = 35;
      this.color = '#f5be41';
      this.beamState = 'idle';
      this.beamTimer = 1.0 + Math.random() * 0.9;
    } else if (this.type === 'scout') {
      this.radius = 16;
      this.maxHp = 1 + Math.floor((roundLevel - 1) * 0.5);
      this.hp = this.maxHp;
      this.speed = (3.2 + Math.min(1.8, roundLevel * 0.22)) * (1.0 + prog * 0.36);
      this.weaveAmp = 34 + Math.random() * 16;
      this.weaveFreq = 3.2 * (1.0 + prog * 0.25);
      this.scoreValue = 15;
      this.color = '#7cc7dc';
      this.shootCooldown = (0.7 + Math.random() * 0.6) * (1.0 - prog * 0.25);
    } else if (this.type === 'striker') {
      this.radius = 21;
      this.maxHp = 2 + Math.floor((roundLevel - 1) * 0.8);
      this.hp = this.maxHp;
      this.speed = (2.3 + Math.min(1.3, roundLevel * 0.18)) * (1.0 + prog * 0.32);
      this.weaveAmp = 16;
      this.weaveFreq = 1.8 * (1.0 + prog * 0.22);
      this.scoreValue = 25;
      this.color = '#9b82d6';
      this.shootCooldown = (1.1 + Math.random() * 0.7) * (1.0 - prog * 0.25);
    } else {
      this.radius = 27;
      this.maxHp = 4 + (roundLevel - 1) * 2;
      this.hp = this.maxHp;
      this.speed = (1.6 + Math.min(0.9, roundLevel * 0.12)) * (1.0 + prog * 0.30);
      this.weaveAmp = 8;
      this.weaveFreq = 1.1 * (1.0 + prog * 0.20);
      this.scoreValue = 40;
      this.color = '#ff3700';
      this.shootCooldown = (1.4 + Math.random() * 0.8) * (1.0 - prog * 0.25);
    }
  }

  update(dt) {
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dt;

    if (this.type === 'strafer') {
      if (this.y < this.targetY) {
        this.y += (this.targetY - this.y) * 0.1 + 1.5;
        if (this.y >= this.targetY) this.y = this.targetY;
      }

      const moveScale = this.beamState === 'firing' ? 0.55 : 1.0;
      this.x += this.vx * moveScale;

      const minX = this.radius + 14;
      const maxX = V_WIDTH - this.radius - 14;
      if (this.x <= minX) {
        this.x = minX;
        this.vx = Math.abs(this.vx);
      } else if (this.x >= maxX) {
        this.x = maxX;
        this.vx = -Math.abs(this.vx);
      }

      if (this.y >= this.targetY - 2) {
        this.beamTimer -= dt;
        if (this.beamState === 'idle' && this.beamTimer <= 0) {
          this.beamState = 'charging';
          this.beamTimer = Math.max(0.38, 0.65 - getGameProgression() * 0.22);
        } else if (this.beamState === 'charging' && this.beamTimer <= 0) {
          this.beamState = 'firing';
          this.beamTimer = 0.48;
          audio.straferBeam();
        } else if (this.beamState === 'firing' && this.beamTimer <= 0) {
          this.beamState = 'idle';
          this.beamTimer = Math.max(1.15, (2.2 - this.roundLevel * 0.12) * (1 - getGameProgression() * 0.2));
        }
      }
      return;
    }

    this.animPhase += dt * this.weaveFreq;
    this.y += this.speed;

    const targetX = this.baseX + Math.sin(this.animPhase) * this.weaveAmp;
    this.x = Math.max(this.radius + 12, Math.min(V_WIDTH - this.radius - 12, targetX));

    if (this.y > 25 && this.y < V_HEIGHT - 200) {
      this.shootCooldown -= dt;
      if (this.shootCooldown <= 0) {
        audio.minionShoot();
        if (this.type === 'scout') {
          bossProjectiles.push(new BossProjectile(this.x, this.y + 14, 0, 5.4, 'needle', '#7cc7dc'));
          this.shootCooldown = Math.max(1.2, 2.0 - this.roundLevel * 0.1);
        } else if (this.type === 'striker') {
          bossProjectiles.push(new BossProjectile(this.x, this.y + 16, 0, 4.9, 'plasma', '#d400ff'));
          this.shootCooldown = Math.max(1.3, 2.1 - this.roundLevel * 0.12);
        } else if (this.type === 'bruiser') {
          bossProjectiles.push(new BossProjectile(this.x - 10, this.y + 18, -1.1, 4.3, 'spread', '#ff5500'));
          bossProjectiles.push(new BossProjectile(this.x + 10, this.y + 18, 1.1, 4.3, 'spread', '#ff5500'));
          this.shootCooldown = Math.max(1.6, 2.5 - this.roundLevel * 0.14);
        }
      }
    }
  }

  takeDamage(dmg) {
    this.hp -= dmg;
    this.hitFlashTimer = 0.08;
    return this.hp <= 0;
  }

  drawBeam() {
    if (this.type !== 'strafer') return;

    if (this.beamState === 'charging') {
      const pulse = 0.4 + Math.sin(Date.now() * 0.03) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 230, 0, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(this.x, this.y + 16);
      ctx.lineTo(this.x, V_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#f5be41';
      ctx.beginPath();
      ctx.arc(this.x, this.y + 16, 5 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (this.beamState === 'firing') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 230, 0, 0.28)';
      ctx.fillRect(this.x - 9, this.y + 14, 18, V_HEIGHT - this.y);

      ctx.fillStyle = '#ff9900';
      ctx.fillRect(this.x - 5, this.y + 14, 10, V_HEIGHT - this.y);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(this.x - 2, this.y + 14, 4, V_HEIGHT - this.y);

      ctx.fillStyle = '#f5be41';
      ctx.beginPath();
      ctx.arc(this.x, this.y + 16, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  draw() {
    this.drawBeam();

    const flash = this.hitFlashTimer > 0;
    const paintHull = (pathFn, baseCol, litCol, edgeCol, lw = 1.8) => {
      pathFn();
      if (flash) {
        ctx.fillStyle = '#f5f7fa';
      } else if (lowMemMode) {
        ctx.fillStyle = baseCol;
      } else {
        const g = ctx.createLinearGradient(-22, -14, 22, 16);
        g.addColorStop(0, litCol);
        g.addColorStop(0.45, baseCol);
        g.addColorStop(1, '#0d1015');
        ctx.fillStyle = g;
      }
      ctx.fill();
      ctx.strokeStyle = flash ? '#ffaa22' : edgeCol;
      ctx.lineWidth = lw;
      ctx.lineJoin = 'bevel';
      ctx.stroke();
    };

    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.type === 'strafer') {
      // Tactical beam barge (gunmetal & hazard amber)
      paintHull(() => {
        ctx.beginPath();
        ctx.moveTo(-24, -6);
        ctx.lineTo(-10, -14);
        ctx.lineTo(10, -14);
        ctx.lineTo(24, -6);
        ctx.lineTo(20, 10);
        ctx.lineTo(6, 16);
        ctx.lineTo(-6, 16);
        ctx.lineTo(-20, 10);
        ctx.closePath();
      }, '#292217', '#4d3e24', '#e0a63b', 1.9);

      // Panel ribs & side thruster vents
      ctx.strokeStyle = 'rgba(238, 241, 246, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-12, -12); ctx.lineTo(-8, 14);
      ctx.moveTo(12, -12); ctx.lineTo(8, 14);
      ctx.stroke();

      ctx.fillStyle = '#e87a48';
      ctx.fillRect(-23, -3, 4, 8);
      ctx.fillRect(19, -3, 4, 8);

      // Ventral beam emitter collar
      ctx.fillStyle = '#111318';
      ctx.fillRect(-6, 2, 12, 8);
      ctx.fillStyle = this.beamState === 'firing' ? '#fff5d6' : '#f5be41';
      ctx.fillRect(-4, 4, 8, 4);

    } else if (this.type === 'scout') {
      // Swept slate reconnaissance dart
      paintHull(() => {
        ctx.beginPath();
        ctx.moveTo(0, 16);
        ctx.lineTo(15, -8);
        ctx.lineTo(6, -14);
        ctx.lineTo(0, -8);
        ctx.lineTo(-6, -14);
        ctx.lineTo(-15, -8);
        ctx.closePath();
      }, '#1c2633', '#31445c', '#7ea8d8', 1.7);

      ctx.strokeStyle = 'rgba(238, 241, 246, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -7); ctx.lineTo(0, 13);
      ctx.stroke();

      // Rear nozzle glow
      ctx.fillStyle = '#ffaa22';
      ctx.fillRect(-7, -13, 3, 2);
      ctx.fillRect(4, -13, 3, 2);

      // Nose sensor slit
      ctx.fillStyle = '#ff4b3e';
      ctx.fillRect(-3.5, 2, 7, 2.5);

    } else if (this.type === 'striker') {
      // Twin-pronged carbon-indigo assault corvette
      paintHull(() => {
        ctx.beginPath();
        ctx.moveTo(0, 18);
        ctx.lineTo(8, 10);
        ctx.lineTo(20, 14);
        ctx.lineTo(18, -10);
        ctx.lineTo(6, -18);
        ctx.lineTo(-6, -18);
        ctx.lineTo(-18, -10);
        ctx.lineTo(-20, 14);
        ctx.lineTo(-8, 10);
        ctx.closePath();
      }, '#211c30', '#3d335c', '#9b82d6', 1.9);

      // Wing cannon pods
      ctx.fillStyle = '#12151c';
      ctx.fillRect(-17, 7, 5, 8);
      ctx.fillRect(12, 7, 5, 8);
      ctx.fillStyle = '#4fd1a5';
      ctx.fillRect(-16, 13, 3, 3);
      ctx.fillRect(13, 13, 3, 3);

      // Armored cockpit canopy
      ctx.fillStyle = '#f5be41';
      ctx.fillRect(-4, -3, 8, 4);
      ctx.fillStyle = '#fff5d6';
      ctx.fillRect(-2, -2, 4, 1.5);

    } else {
      // Heavy siege frigate (weathered rust-gunmetal bulkhead)
      paintHull(() => {
        ctx.beginPath();
        ctx.moveTo(-14, -20);
        ctx.lineTo(14, -20);
        ctx.lineTo(26, -4);
        ctx.lineTo(20, 18);
        ctx.lineTo(0, 24);
        ctx.lineTo(-20, 18);
        ctx.lineTo(-26, -4);
        ctx.closePath();
      }, '#2b1e1b', '#52342c', '#e87a48', 2.2);

      // Bulkhead crossbeams
      ctx.strokeStyle = 'rgba(238, 241, 246, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-17, -6); ctx.lineTo(17, -6);
      ctx.moveTo(-13, 8); ctx.lineTo(13, 8);
      ctx.stroke();

      // Hazard corner markings
      ctx.fillStyle = '#ffaa22';
      ctx.fillRect(-20, -2, 4, 6);
      ctx.fillRect(16, -2, 4, 6);

      // Heavy furnace core
      ctx.fillStyle = '#12100f';
      ctx.fillRect(-8, -5, 16, 12);
      ctx.fillStyle = '#ff4b3e';
      ctx.fillRect(-6, -3, 12, 8);
      ctx.fillStyle = '#f5be41';
      ctx.fillRect(-3, -1, 6, 4);
    }

    if (this.hp < this.maxHp && this.hp > 0) {
      const barW = this.radius * 1.6;
      const pct = Math.max(0, this.hp / this.maxHp);
      ctx.fillStyle = 'rgba(8, 9, 12, 0.85)';
      ctx.fillRect(-barW / 2, -this.radius - 11, barW, 4);
      ctx.fillStyle = pct > 0.45 ? '#ffaa22' : '#ff4b3e';
      ctx.fillRect(-barW / 2, -this.radius - 11, barW * pct, 4);
    }

    ctx.restore();
  }
}

// --- COLLECTIBLES ---
const collectibles = [];
let powerupTimer = 0;
const POWERUP_INTERVAL = 22;

class Collectible {
  constructor(x, y, type, vixAmount = 1) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.vixAmount = vixAmount;
    this.radius = type === 'vix' ? 14 : 16;
    this.speed = type === 'vix' ? 2.4 : 2.8;
    this.animTimer = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.y += this.speed;
    this.animTimer += dt * 3.8;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    const floatOffset = Math.sin(this.animTimer) * 3;
    ctx.translate(0, floatOffset);

    if (this.type === 'vix') {
      const isDouble = this.vixAmount >= 2;
      ctx.fillStyle = isDouble ? 'rgba(255, 215, 0, 0.25)' : 'rgba(0, 255, 234, 0.22)';
      ctx.strokeStyle = isDouble ? '#ffd700' : '#62d1b8';
      ctx.lineWidth = 2.2;

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const r = 13;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isDouble ? '2V' : '1V', 0, 0.5);

    } else if (this.type === 'star') {
      ctx.fillStyle = '#ffd700';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;

      ctx.beginPath();
      const spikes = 5;
      const outerR = 14;
      const innerR = 7;
      let rot = (Math.PI / 2) * 3;
      let step = Math.PI / spikes;
      ctx.moveTo(0, -outerR);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
        rot += step;
        ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
        rot += step;
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

    } else if (this.type === 'shield') {
      const pal = getShieldPalette(player.shieldLevel);
      ctx.save();
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = lowMemMode ? 0 : 10;
      ctx.fillStyle = pal.fill;
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(6, -2);
      ctx.lineTo(5, 4);
      ctx.lineTo(0, 8);
      ctx.lineTo(-5, 4);
      ctx.lineTo(-6, -2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

// --- POPUP TEXTS ---
const popups = [];
function addPopup(text, x, y, color = '#4fd1a5') {
  if (popups.length < 6) {
    popups.push({ text, x, y, color, life: 0.9, vy: -1.6 });
  }
}

// --- EXPLOSIONS & FX ---
const particles = [];
const MAX_PARTICLES = 140;
function getParticleCap() { return lowMemMode ? 48 : MAX_PARTICLES; }
const shockwaves = [];
let damageFlashTimer = 0;

function createExplosion(x, y, count = 16, color = '#ff4b3e') {
  const scaledCount = lowMemMode ? Math.max(4, Math.ceil(count * 0.45)) : count;
  const allowed = Math.min(scaledCount, getParticleCap() - particles.length);
  for (let i = 0; i < allowed; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.8 + Math.random() * 5.2;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.2 + Math.random() * 3.2,
      life: 0.65,
      decay: 1.4,
      color: Math.random() > 0.35 ? color : (Math.random() > 0.5 ? '#ffd700' : '#ffffff')
    });
  }
}

// --- PHASE & WAVE CONTROLLERS ---
function getNextStraferPatrolY() {
  const lanes = [95, 138, 180];
  const activeStrafers = minions.filter(m => m.type === 'strafer');
  for (const lane of lanes) {
    if (!activeStrafers.some(s => Math.abs(s.targetY - lane) < 18)) {
      return lane;
    }
  }
  return 95 + Math.random() * 85;
}

function spawnSingleMinion(heavyBias = false, allowStrafer = false) {
  const activeStrafers = minions.filter(m => m.type === 'strafer').length;
  const maxStrafers = cyclePhase === 'WAVE_2' ? 3 : 2;
  let chosenType = 'scout';
  const roll = Math.random();

  if (allowStrafer && activeStrafers < maxStrafers && roll < 0.30) {
    chosenType = 'strafer';
  } else if (!heavyBias) {
    if (roll < 0.52) chosenType = 'scout';
    else if (roll < 0.86) chosenType = 'striker';
    else chosenType = 'bruiser';
  } else {
    if (roll < 0.30) chosenType = 'scout';
    else if (roll < 0.72) chosenType = 'striker';
    else chosenType = 'bruiser';
  }

  const margin = 36;
  const x = margin + Math.random() * (V_WIDTH - margin * 2);
  const patrolY = chosenType === 'strafer' ? getNextStraferPatrolY() : null;
  minions.push(new Minion(x, chosenType, bossLevel, patrolY));
}

function startSkirmishPhase() {
  cyclePhase = 'SKIRMISH';
  skirmishTimer = 20.0;
  minionSpawnTimer = 0.4;

  const banner = document.getElementById('wave-banner');
  banner.textContent = `ROUND ${bossLevel} // SKIRMISH`;
  banner.style.background = 'rgba(0, 255, 234, 0.25)';
  banner.style.borderColor = '#62d1b8';
  banner.classList.remove('hidden');
  waveBannerTimer = 2.0;
}

function startWave(waveNum) {
  cyclePhase = waveNum === 1 ? 'WAVE_1' : 'WAVE_2';
  const prog = getGameProgression();
  waveToSpawn = waveNum === 1
    ? (6 + bossLevel * 2 + Math.floor(prog * 5))
    : (9 + bossLevel * 2 + Math.floor(prog * 6));

  waveBannerTimer = 2.2;
  minionSpawnTimer = 0.2;
  audio.waveAlert();

  const guaranteedStrafers = waveNum === 1 ? 1 : 2;
  for (let i = 0; i < guaranteedStrafers; i++) {
    const margin = 45;
    const x = margin + Math.random() * (V_WIDTH - margin * 2);
    minions.push(new Minion(x, 'strafer', bossLevel, getNextStraferPatrolY()));
    if (waveToSpawn > 0) waveToSpawn--;
  }

  const banner = document.getElementById('wave-banner');
  if (waveNum === 1) {
    banner.textContent = `WAVE 1/2 // VANGUARD INBOUND`;
    banner.style.background = 'rgba(124, 199, 220, 0.32)';
    banner.style.borderColor = '#7cc7dc';
  } else {
    banner.textContent = `WAVE 2/2 // ELITE SQUADRON`;
    banner.style.background = 'rgba(184, 41, 255, 0.36)';
    banner.style.borderColor = '#9b82d6';
  }
  banner.classList.remove('hidden');
}

function spawnMinionFromWave() {
  if (waveToSpawn <= 0) return;
  waveToSpawn--;
  spawnSingleMinion(cyclePhase === 'WAVE_2', true);
}

function triggerBossEncounter() {
  cyclePhase = 'BOSS';
  bossWarningTimer = 2.8;
  audio.bossWarning();

  if (player.empAutoBoss) {
    triggerEMP();
  }

  const availableTypes = [0, 1, 2, 3].filter(t => t !== lastBossType);
  nextBossType = availableTypes[Math.floor(Math.random() * availableTypes.length)];
  lastBossType = nextBossType;

  const bossNames = [
    '👾 DREADNOUGHT X-9',
    '⚡ QUANTUM WRAITH',
    '🌋 INFERNO COLOSSUS',
    'HYPERION MATRIX'
  ];
  document.getElementById('boss-warning').textContent = `BOSS CONTACT // ${bossNames[nextBossType]}`;
  document.getElementById('boss-warning').classList.remove('hidden');
}

function defeatBoss() {
  audio.bossDefeated();
  const bX = currentBoss.x;
  const bY = currentBoss.y;
  const bCol = currentBoss.themeColor;
  const bName = currentBoss.name;

  createExplosion(bX, bY, 26, bCol);
  createExplosion(bX - 25, bY - 10, 18, '#ffd700');
  createExplosion(bX + 25, bY + 10, 18, '#7cc7dc');
  screenShake = 22;
  vibrate(280);

  for (let i = 1; i <= 4; i++) {
    setTimeout(() => {
      if (gameState === 'PLAYING') {
        const ox = (Math.random() - 0.5) * 60;
        const oy = (Math.random() - 0.5) * 35;
        createExplosion(bX + ox, bY + oy, 14, i % 2 === 0 ? bCol : '#ffd700');
        audio.blastSound();
        screenShake = 10;
      }
    }, i * 110);
  }

  score += 200;
  bossesDefeatedCount++;
  addVix(5);
  addPopup(`+5 VIX // ${bName} DOWN`, bX, bY + 20, '#62d1b8');

  collectibles.push(new Collectible(bX - 32, bY, 'shield'));
  collectibles.push(new Collectible(bX + 32, bY, 'star'));
  collectibles.push(new Collectible(bX, bY + 16, 'vix', 3));

  currentBoss = null;
  bossProjectiles.length = 0;
  bossLevel++;

  // Change space sector immediately after defeating the boss
  updateSectorProgression();

  document.getElementById('boss-hud').classList.add('hidden');
  document.getElementById('boss-shield-ui').classList.add('hidden');

  setTimeout(() => {
    if (gameState === 'PLAYING') {
      showUpgradeScreen();
    }
  }, 850);
}

function hideAllMenuOverlays() {
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('shop-screen').classList.add('hidden');
  document.getElementById('leaderboard-screen').classList.add('hidden');
  document.getElementById('settings-screen').classList.add('hidden');
  document.getElementById('gameover-screen').classList.add('hidden');
  document.getElementById('pause-screen').classList.add('hidden');
  document.getElementById('upgrade-screen').classList.add('hidden');
  const sBanner = document.getElementById('sector-banner');
  if (sBanner) sBanner.classList.add('hidden');
}

function startGame() {
  audio.init();
  gameState = 'PLAYING';
  score = 0;
  sessionVix = 0;
  closeCallCount = 0;
  destroyedCount = 0;
  bossesDefeatedCount = 0;
  bossLevel = 1;
  currentBoss = null;
  bossWarningTimer = 0;
  phaseTransitionTimer = 0;
  sectorBannerTimer = 0;
  gameTime = 0;
  isNewHighScore = false;
  minions.length = 0;
  collectibles.length = 0;
  lasers.length = 0;
  bossProjectiles.length = 0;
  particles.length = 0;
  popups.length = 0;
  powerupTimer = 10;
  player.reset();
  for (const k in ABILITY_DATA) {
    ABILITY_DATA[k].level = 0;
  }

  updateHeartsUI();
  updateVixUI();
  hideAllMenuOverlays();
  document.getElementById('boss-hud').classList.add('hidden');
  document.getElementById('boss-warning').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  document.getElementById('drag-hint').classList.remove('hidden');

  cyberGrid.setSector(0, true);
  startSkirmishPhase();

  setTimeout(() => {
    document.getElementById('drag-hint').classList.add('hidden');
  }, 4000);
}

function pauseGame() {
  if (gameState !== 'PLAYING') return;
  gameState = 'PAUSED';
  player.isFiring = false;
  updateTrackLabels();
  document.getElementById('pause-score').textContent = Math.floor(score);
  document.getElementById('pause-vix').textContent = `${sessionVix}`;
  document.getElementById('pause-screen').classList.remove('hidden');
}

function resumeGame() {
  if (gameState !== 'PAUSED') return;
  gameState = 'PLAYING';
  document.getElementById('pause-screen').classList.add('hidden');
}

function returnToMainMenu() {
  gameState = 'START';
  player.isFiring = false;
  currentBoss = null;
  updateVixUI();
  updateTrackLabels();
  document.getElementById('start-high-score').textContent = highScore.toLocaleString();
  document.getElementById('boss-hud').classList.add('hidden');
  document.getElementById('boss-warning').classList.add('hidden');
  document.getElementById('wave-banner').classList.add('hidden');
  const sBanner = document.getElementById('sector-banner');
  if (sBanner) sBanner.classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('drag-hint').classList.add('hidden');
  hideAllMenuOverlays();
  document.getElementById('start-screen').classList.remove('hidden');
}

function gameOver() {
  gameState = 'GAMEOVER';
  player.isFiring = false;
  audio.hitDamage();
  vibrate(200);

  const finalScore = Math.floor(score);
  recordPersonalRun(finalScore, bossesDefeatedCount);

  if (finalScore > highScore) {
    highScore = finalScore;
    safeSetItem('cyber_dodge_highscore', highScore.toString());
    isNewHighScore = true;
  }

  document.getElementById('gameover-score').textContent = finalScore.toLocaleString();
  document.getElementById('gameover-high-score').textContent = highScore.toLocaleString();
  document.getElementById('gameover-vix').textContent = `+${sessionVix} (${totalVix.toLocaleString()})`;
  document.getElementById('gameover-bosses').textContent = bossesDefeatedCount;
  document.getElementById('gameover-destroyed').textContent = destroyedCount;

  const recordTag = document.getElementById('new-record-tag');
  if (isNewHighScore && finalScore > 0) {
    recordTag.classList.remove('hidden');
  } else {
    recordTag.classList.add('hidden');
  }

  document.getElementById('boss-hud').classList.add('hidden');
  document.getElementById('boss-warning').classList.add('hidden');
  document.getElementById('wave-banner').classList.add('hidden');
  const sBanner = document.getElementById('sector-banner');
  if (sBanner) sBanner.classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('drag-hint').classList.add('hidden');
  document.getElementById('upgrade-screen').classList.add('hidden');
  document.getElementById('gameover-screen').classList.remove('hidden');
}

function updateHeartsUI() {
  for (let i = 1; i <= 6; i++) {
    const el = document.getElementById(`heart-${i}`);
    if (!el) continue;
    if (i <= player.maxLives) {
      el.classList.remove('hidden');
      if (i <= player.lives) {
        el.classList.remove('heart-lost');
      } else {
        el.classList.add('heart-lost');
      }
    } else {
      el.classList.add('hidden');
    }
  }
}

// --- UNIFIED STORE (HANGAR PLANES, THRUSTERS & BUY VIX) ---
let currentShopTab = 'planes';
let shopToastTimeout = null;

function showShopToast(msg, color = '#62d1b8') {
  const toast = document.getElementById('shop-toast');
  toast.textContent = msg;
  toast.style.color = color;
  toast.style.borderColor = color;
  toast.classList.remove('hidden');
  if (shopToastTimeout) clearTimeout(shopToastTimeout);
  shopToastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2200);
}

function createPlanePreviewCanvas(plane) {
  const c = document.createElement('canvas');
  c.width = 50;
  c.height = 50;
  const pCtx = c.getContext('2d');
  pCtx.save();
  pCtx.translate(25, 27);
  pCtx.scale(0.82, 0.82);
  renderShipDesign(pCtx, plane, false);
  pCtx.restore();
  return c;
}

function createThrustPreviewCanvas(thrust) {
  const c = document.createElement('canvas');
  c.width = 50;
  c.height = 50;
  const tCtx = c.getContext('2d');
  tCtx.fillStyle = '#070918';
  tCtx.fillRect(0, 0, 50, 50);

  const offsets = thrust.twin ? [18, 32] : [25];
  for (const ox of offsets) {
    for (let i = 0; i < 4; i++) {
      const py = 12 + i * 8;
      const sz = (4.5 - i * 0.6) + thrust.sizeBoost * 0.6;
      const col = thrust.colors[i % thrust.colors.length];
      tCtx.fillStyle = col;
      tCtx.strokeStyle = col;
      tCtx.globalAlpha = 1 - i * 0.2;
      if (thrust.shape === 'diamond') {
        tCtx.beginPath();
        tCtx.moveTo(ox, py - sz * 1.2);
        tCtx.lineTo(ox + sz, py);
        tCtx.lineTo(ox, py + sz * 1.2);
        tCtx.lineTo(ox - sz, py);
        tCtx.closePath();
        tCtx.fill();
      } else if (thrust.shape === 'streak') {
        tCtx.fillRect(ox - sz * 0.45, py - sz, sz * 0.9, sz * 2.2);
      } else if (thrust.shape === 'ring') {
        tCtx.lineWidth = 1.6;
        tCtx.beginPath();
        tCtx.arc(ox, py, sz * 1.1, 0, Math.PI * 2);
        tCtx.stroke();
      } else {
        tCtx.beginPath();
        tCtx.arc(ox, py, sz, 0, Math.PI * 2);
        tCtx.fill();
      }
    }
  }
  tCtx.globalAlpha = 1;
  return c;
}

function renderShopItems() {
  const list = document.getElementById('shop-items-list');
  list.innerHTML = '';
  updateVixUI();

  document.getElementById('shop-header-title').textContent =
    currentShopTab === 'vix_store' ? 'BUY VIX' : 'HANGAR SHOP';

  document.getElementById('tab-planes').className = 'shop-tab-btn' + (currentShopTab === 'planes' ? ' active' : '');
  document.getElementById('tab-thrusts').className = 'shop-tab-btn' + (currentShopTab === 'thrusts' ? ' active' : '');
  document.getElementById('tab-vix-store').className = 'shop-tab-btn' + (currentShopTab === 'vix_store' ? ' active-vix' : '');

  if (currentShopTab === 'planes') {
    PLANE_DESIGNS.forEach(plane => {
      const isOwned = ownedPlanes.includes(plane.id);
      const isEquipped = equippedPlaneId === plane.id;
      const canAfford = totalVix >= plane.price;

      const card = document.createElement('div');
      card.className = 'shop-item-card' + (isEquipped ? ' equipped' : '');

      const previewBox = document.createElement('div');
      previewBox.className = 'shop-preview-box';
      previewBox.appendChild(createPlanePreviewCanvas(plane));

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-name" style="color: ${plane.stroke};">${plane.name}</div>
        <div class="shop-item-desc">${plane.desc}</div>
      `;

      const btn = document.createElement('button');
      if (isEquipped) {
        btn.className = 'shop-action-btn btn-equipped';
        btn.textContent = 'EQUIPPED';
      } else if (isOwned) {
        btn.className = 'shop-action-btn btn-equip';
        btn.textContent = 'EQUIP';
        btn.onclick = () => {
          audio.init();
          audio.collectShield();
          equippedPlaneId = plane.id;
          saveInventory();
          updateVixUI();
          renderShopItems();
          showShopToast(`EQUIPPED ${plane.name}`, plane.stroke);
        };
      } else {
        btn.className = 'shop-action-btn btn-buy-vix' + (canAfford ? '' : ' locked');
        btn.textContent = `${plane.price.toLocaleString()} VIX`;
        btn.onclick = () => {
          audio.init();
          if (spendVix(plane.price)) {
            ownedPlanes.push(plane.id);
            equippedPlaneId = plane.id;
            saveInventory();
            updateVixUI();
            audio.upgradeSelect();
            vibrate(50);
            renderShopItems();
            showShopToast(`UNLOCKED ${plane.name}`, '#4fd1a5');
          } else {
            audio.hitDamage();
            showShopToast(`NEED ${plane.price.toLocaleString()} VIX`, '#ff453a');
          }
        };
      }

      card.appendChild(previewBox);
      card.appendChild(info);
      card.appendChild(btn);
      list.appendChild(card);
    });
  } else if (currentShopTab === 'thrusts') {
    THRUST_DESIGNS.forEach(thrust => {
      const isOwned = ownedThrusts.includes(thrust.id);
      const isEquipped = equippedThrustId === thrust.id;
      const canAfford = totalVix >= thrust.price;

      const card = document.createElement('div');
      card.className = 'shop-item-card' + (isEquipped ? ' equipped' : '');

      const previewBox = document.createElement('div');
      previewBox.className = 'shop-preview-box';
      previewBox.appendChild(createThrustPreviewCanvas(thrust));

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-name" style="color: ${thrust.colors[0]};">${thrust.name}</div>
        <div class="shop-item-desc">${thrust.desc}</div>
      `;

      const btn = document.createElement('button');
      if (isEquipped) {
        btn.className = 'shop-action-btn btn-equipped';
        btn.textContent = 'EQUIPPED';
      } else if (isOwned) {
        btn.className = 'shop-action-btn btn-equip';
        btn.textContent = 'EQUIP';
        btn.onclick = () => {
          audio.init();
          audio.collectShield();
          equippedThrustId = thrust.id;
          saveInventory();
          updateVixUI();
          renderShopItems();
          showShopToast(`EQUIPPED ${thrust.name}`, thrust.colors[0]);
        };
      } else {
        btn.className = 'shop-action-btn btn-buy-vix' + (canAfford ? '' : ' locked');
        btn.textContent = `${thrust.price.toLocaleString()} VIX`;
        btn.onclick = () => {
          audio.init();
          if (spendVix(thrust.price)) {
            ownedThrusts.push(thrust.id);
            equippedThrustId = thrust.id;
            saveInventory();
            updateVixUI();
            audio.upgradeSelect();
            vibrate(50);
            renderShopItems();
            showShopToast(`UNLOCKED ${thrust.name}`, '#4fd1a5');
          } else {
            audio.hitDamage();
            showShopToast(`NEED ${thrust.price.toLocaleString()} VIX`, '#ff453a');
          }
        };
      }

      card.appendChild(previewBox);
      card.appendChild(info);
      card.appendChild(btn);
      list.appendChild(card);
    });
  } else {
    VIX_PACKAGES.forEach(pkg => {
      const card = document.createElement('div');
      card.className = 'shop-item-card';

      const previewBox = document.createElement('div');
      previewBox.className = 'shop-preview-box';
      previewBox.style.fontSize = '24px';
      previewBox.textContent = pkg.icon;

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `
        <div class="shop-item-name" style="color: var(--mint);">${pkg.vix.toLocaleString()} VIX <span class="shop-demo-tag">DEMO</span></div>
        <div class="shop-item-desc">${pkg.name}${pkg.bonus ? ' • <span style="color:#ffd700;font-weight:800;">' + pkg.bonus + '</span>' : ''}</div>
      `;

      const btn = document.createElement('button');
      btn.className = 'shop-action-btn btn-buy-usd';
      btn.textContent = pkg.priceUsd;
      btn.onclick = () => {
        audio.init();
        addVix(pkg.vix);
        audio.upgradeSelect();
        vibrate(50);
        renderShopItems();
        showShopToast(`DEMO: +${pkg.vix.toLocaleString()} VIX ADDED`, '#4fd1a5');
      };

      card.appendChild(previewBox);
      card.appendChild(info);
      card.appendChild(btn);
      list.appendChild(card);
    });
  }
}

function openStore(tab = 'planes') {
  audio.init();
  currentShopTab = tab;
  hideAllMenuOverlays();
  document.getElementById('shop-screen').classList.remove('hidden');
  renderShopItems();
}

function closeSubScreenToMenu() {
  audio.init();
  audio.collectShield();
  returnToMainMenu();
}

document.getElementById('open-store-btn').addEventListener('click', () => openStore('planes'));
document.getElementById('top-back-btn').addEventListener('click', closeSubScreenToMenu);
document.getElementById('close-shop-btn').addEventListener('click', closeSubScreenToMenu);
document.getElementById('tab-planes').addEventListener('click', () => {
  currentShopTab = 'planes';
  renderShopItems();
});
document.getElementById('tab-thrusts').addEventListener('click', () => {
  currentShopTab = 'thrusts';
  renderShopItems();
});
document.getElementById('tab-vix-store').addEventListener('click', () => {
  currentShopTab = 'vix_store';
  renderShopItems();
});

// --- LEADERBOARD LOGIC ---
let currentLeaderboardTab = 'global';
const GLOBAL_RIVALS = [
  { name: 'VEX_OVERLORD', ship: 'CELESTIAL OMEGA', score: 12450 },
  { name: 'NOVA_STRIKER', ship: 'AEGIS DREADNOUGHT', score: 8920 },
  { name: 'CYBER_GHOST', ship: 'PHANTOM VOIDWING', score: 6340 },
  { name: 'SOLARIS_99', ship: 'SOLARIS PHOENIX', score: 4510 },
  { name: 'NEON_VALKYRIE', ship: 'VIPER TWIN-BLADE', score: 3180 },
  { name: 'ZERO_VECTOR', ship: 'PHANTOM VOIDWING', score: 2250 },
  { name: 'KAI_DRIFTER', ship: 'VIPER TWIN-BLADE', score: 1490 },
  { name: 'ECHO_RUNNER', ship: 'CYBER INTERCEPTOR', score: 850 },
  { name: 'ROOKIE_PILOT', ship: 'CYBER INTERCEPTOR', score: 420 }
];

function renderLeaderboard() {
  const list = document.getElementById('leaderboard-list');
  list.innerHTML = '';
  document.getElementById('lb-best-badge').textContent = `BEST: ${highScore.toLocaleString()}`;

  document.getElementById('lb-tab-global').className = 'shop-tab-btn' + (currentLeaderboardTab === 'global' ? ' active' : '');
  document.getElementById('lb-tab-personal').className = 'shop-tab-btn' + (currentLeaderboardTab === 'personal' ? ' active' : '');

  if (currentLeaderboardTab === 'global') {
    const combined = GLOBAL_RIVALS.map(r => ({ ...r, isYou: false }));
    combined.push({
      name: 'YOU (COMMANDER)',
      ship: getEquippedPlane().name,
      score: highScore,
      isYou: true
    });
    combined.sort((a, b) => b.score - a.score);

    combined.forEach((entry, idx) => {
      const rank = idx + 1;
      const medal = rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : `#${rank}`));
      const rankClass = rank <= 3 ? ` top-${rank}` : '';

      const row = document.createElement('div');
      row.className = 'lb-row' + (entry.isYou ? ' lb-you' : '');
      row.innerHTML = `
        <div class="lb-rank${rankClass}">${medal}</div>
        <div class="lb-pilot">
          <div class="lb-pilot-name" style="${entry.isYou ? 'color:#4fd1a5;' : ''}">${entry.name}</div>
          <div class="lb-pilot-meta">${entry.ship}</div>
        </div>
        <div class="lb-score">${entry.score.toLocaleString()}</div>
      `;
      list.appendChild(row);
    });
  } else {
    if (personalRuns.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'setting-card';
      empty.style.textAlign = 'center';
      empty.style.color = '#a0a5c0';
      empty.style.fontSize = '12.5px';
      empty.textContent = 'No completed runs recorded yet. Launch a mission to set your first record!';
      list.appendChild(empty);
    } else {
      personalRuns.forEach((run, idx) => {
        const rank = idx + 1;
        const medal = rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : `#${rank}`));
        const row = document.createElement('div');
        row.className = 'lb-row' + (rank === 1 ? ' lb-you' : '');
        row.innerHTML = `
          <div class="lb-rank${rank <= 3 ? ' top-' + rank : ''}">${medal}</div>
          <div class="lb-pilot">
            <div class="lb-pilot-name">${run.ship}</div>
            <div class="lb-pilot-meta">${run.date} • ${run.bosses || 0} Bosses Defeated</div>
          </div>
          <div class="lb-score">${run.score.toLocaleString()}</div>
        `;
        list.appendChild(row);
      });
    }
  }
}

function openLeaderboard() {
  audio.init();
  audio.collectShield();
  hideAllMenuOverlays();
  document.getElementById('leaderboard-screen').classList.remove('hidden');
  renderLeaderboard();
}

document.getElementById('open-leaderboard-btn').addEventListener('click', openLeaderboard);
document.getElementById('lb-top-back-btn').addEventListener('click', closeSubScreenToMenu);
document.getElementById('close-lb-btn').addEventListener('click', closeSubScreenToMenu);
document.getElementById('lb-tab-global').addEventListener('click', () => {
  currentLeaderboardTab = 'global';
  renderLeaderboard();
});
document.getElementById('lb-tab-personal').addEventListener('click', () => {
  currentLeaderboardTab = 'personal';
  renderLeaderboard();
});

// --- SETTINGS LOGIC ---
const masterSlider = document.getElementById('master-vol-slider');
const musicSlider = document.getElementById('music-vol-slider');
const sfxSlider = document.getElementById('sfx-vol-slider');

let autoFireEnabled = safeGetItem('cyber_dodge_autofire') !== 'false';

function toggleSpaceEnvironment() {
  spaceEnvEnabled = !spaceEnvEnabled;
  safeSetItem('cyber_dodge_space_env', spaceEnvEnabled ? 'true' : 'false');
  updateSpaceEnvUI();
  if (spaceEnvEnabled) {
    const targetSector = Math.max(0, (bossLevel - 1) % SPACE_SECTORS.length);
    cyberGrid.setSector(targetSector, true);
  } else {
    cyberGrid.setSector(0, true);
  }
}

function updateSpaceEnvUI() {
  const valEl = document.getElementById('space-env-val');
  if (valEl) valEl.textContent = spaceEnvEnabled ? 'ENABLED' : 'DISABLED';
  const btn = document.getElementById('toggle-space-env-btn');
  if (btn) {
    btn.textContent = spaceEnvEnabled
      ? 'SPACE ENVIRONMENTS: ON'
      : 'SPACE ENVIRONMENTS: OFF';
    btn.style.color = spaceEnvEnabled ? '#4fd1a5' : '#a0a5c0';
    btn.style.borderColor = spaceEnvEnabled ? 'rgba(79, 209, 165, 0.5)' : 'rgba(255, 255, 255, 0.2)';
  }
}

function toggleAutoFire() {
  autoFireEnabled = !autoFireEnabled;
  safeSetItem('cyber_dodge_autofire', autoFireEnabled ? 'true' : 'false');
  updateAutoFireUI();
  if (gameState === 'PLAYING') {
    player.isFiring = autoFireEnabled || keys.fire || isPointerDown;
  }
}

function updateAutoFireUI() {
  const valEl = document.getElementById('auto-fire-val');
  if (valEl) valEl.textContent = autoFireEnabled ? 'ENABLED' : 'DISABLED';
  const btn = document.getElementById('toggle-autofire-btn');
  if (btn) {
    btn.textContent = autoFireEnabled ? 'AUTO-FIRE: ON' : 'AUTO-FIRE: OFF';
    btn.style.color = autoFireEnabled ? '#4fd1a5' : '#a0a5c0';
    btn.style.borderColor = autoFireEnabled ? 'rgba(79, 209, 165, 0.5)' : 'rgba(255, 255, 255, 0.2)';
  }
}

function syncVolumeSlidersUI() {
  const mPct = Math.round(audio.masterVolume * 100);
  const muPct = Math.round(audio.musicVolume * 100);
  const sPct = Math.round(audio.sfxVolume * 100);

  masterSlider.value = mPct;
  musicSlider.value = muPct;
  sfxSlider.value = sPct;

  document.getElementById('master-vol-val').textContent = mPct >= 100 ? '100% (BOOSTED)' : `${mPct}%`;
  document.getElementById('music-vol-val').textContent = muPct >= 100 ? '100% (BOOSTED)' : `${muPct}%`;
  document.getElementById('sfx-vol-val').textContent = sPct >= 100 ? '100% (BOOSTED)' : `${sPct}%`;

  const statusBadge = document.getElementById('settings-audio-status');
  if (statusBadge) {
    statusBadge.textContent = (audio.enabled && mPct > 0) ? 'AUDIO ON' : 'MUTED';
  }
  updateAutoFireUI();
  updateSpaceEnvUI();
}

function handleVolumeSliderInput() {
  audio.init();
  const m = parseInt(masterSlider.value, 10) / 100;
  const mu = parseInt(musicSlider.value, 10) / 100;
  const s = parseInt(sfxSlider.value, 10) / 100;
  audio.setVolumes(m, mu, s);

  if (m > 0 && !audio.enabled) {
    audio.enabled = true;
    audio.startBGM();
  }
  syncVolumeSlidersUI();
}

masterSlider.addEventListener('input', handleVolumeSliderInput);
musicSlider.addEventListener('input', handleVolumeSliderInput);
sfxSlider.addEventListener('input', handleVolumeSliderInput);
sfxSlider.addEventListener('change', () => audio.laserPew());

function openSettings(returnTarget = 'START') {
  audio.init();
  audio.collectShield();
  settingsReturnTarget = returnTarget;

  const backBtn = document.getElementById('close-settings-btn');
  if (backBtn) {
    backBtn.textContent = returnTarget === 'PAUSED'
      ? '⬅ SAVE & BACK TO PAUSE'
      : '⬅ SAVE & BACK TO MENU';
  }

  syncVolumeSlidersUI();
  updateTrackLabels();
  hideAllMenuOverlays();
  document.getElementById('settings-screen').classList.remove('hidden');
}

function closeSettingsScreen() {
  audio.init();
  audio.collectShield();
  if (settingsReturnTarget === 'PAUSED') {
    hideAllMenuOverlays();
    updateTrackLabels();
    document.getElementById('pause-screen').classList.remove('hidden');
  } else {
    returnToMainMenu();
  }
}

document.getElementById('open-settings-btn').addEventListener('click', () => openSettings('START'));
document.getElementById('pause-settings-btn').addEventListener('click', () => openSettings('PAUSED'));
document.getElementById('settings-top-back-btn').addEventListener('click', closeSettingsScreen);
document.getElementById('close-settings-btn').addEventListener('click', closeSettingsScreen);
document.getElementById('toggle-space-env-btn').addEventListener('click', () => {
  audio.init();
  audio.collectShield();
  toggleSpaceEnvironment();
});
document.getElementById('toggle-autofire-btn').addEventListener('click', () => {
  audio.init();
  audio.collectShield();
  toggleAutoFire();
});

// --- ROGUELITE ABILITY UPGRADE SYSTEM ---
function triggerEMP() {
  screenShake = 18;
  vibrate(150);
  audio.blastSound();
  addPopup('EMP PULSE', player.x, player.y - 50, '#7cc7dc');
  shockwaves.push({
    x: player.x,
    y: player.y,
    radius: 14,
    maxRadius: Math.max(V_WIDTH, V_HEIGHT) * 1.15,
    speed: 850,
    color: '#7cc7dc',
    alpha: 1.0
  });
  if (player.empShieldBonus) {
    player.invulnerableTimer = 2.4;
  }
  for (let i = minions.length - 1; i >= 0; i--) {
    const m = minions[i];
    createExplosion(m.x, m.y, 8, '#7cc7dc');
    minions.splice(i, 1);
    destroyedCount++;
    score += (player.empScoreBonus || 10);
  }
  for (let p = bossProjectiles.length - 1; p >= 0; p--) {
    const proj = bossProjectiles[p];
    createExplosion(proj.x, proj.y, 6, '#7cc7dc');
    bossProjectiles.splice(p, 1);
  }
}

const ABILITY_DATA = {
  spread_laser: {
    id: 'spread_laser',
    name: 'SPREAD CANNONS',
    icon: '🔱',
    color: '#7cc7dc',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'TRIPLE BLASTER',
        desc: 'Upgrades twin cannons to a 3-way spread plasma barrage!',
        apply: () => { player.cannonLevel = 3; }
      },
      {
        title: 'QUAD BLASTER',
        desc: 'Upgrades to 4-way heavy spread lasers for broad lane clearance!',
        apply: () => { player.cannonLevel = 4; }
      },
      {
        title: 'PENTA BLASTER (MAX)',
        desc: 'Ultimate 5-way wide plasma wall vaporizing everything in sight!',
        apply: () => { player.cannonLevel = 5; }
      }
    ]
  },
  rapid_fire: {
    id: 'rapid_fire',
    name: 'HYPER-OVERCLOCK',
    icon: 'IV',
    color: '#ffd700',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'OVERCLOCK I',
        desc: 'Accelerates firing rate by +27% (cooldown: 0.11s) for rapid demolition!',
        apply: () => { player.fireCooldownRate = 0.11; }
      },
      {
        title: 'OVERCLOCK II',
        desc: 'Accelerates firing rate by +47% (cooldown: 0.08s) into a fierce barrage!',
        apply: () => { player.fireCooldownRate = 0.08; }
      },
      {
        title: 'TURBO GATLING (MAX)',
        desc: 'Supercharges to maximum 0.05s cooldown — unstoppable plasma stream!',
        apply: () => { player.fireCooldownRate = 0.05; }
      }
    ]
  },
  plasma_pierce: {
    id: 'plasma_pierce',
    name: 'PLASMA PIERCING',
    icon: '💥',
    color: '#e0584c',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'PIERCING CORE I',
        desc: 'Gold plasma bolts deal 2X DAMAGE against all Minions & Bosses!',
        apply: () => { player.laserDamage = 2; }
      },
      {
        title: 'PIERCING CORE II',
        desc: 'Ruby-gold plasma bolts deal 3X DAMAGE against all Minions & Bosses!',
        apply: () => { player.laserDamage = 3; }
      },
      {
        title: 'HYPER DISRUPTOR (MAX)',
        desc: 'Radiant violet-gold hyper bolts deal 4X DAMAGE against enemies!',
        apply: () => { player.laserDamage = 4; }
      }
    ]
  },
  aegis_heart: {
    id: 'aegis_heart',
    name: 'AEGIS HULL MATRIX',
    icon: '💖',
    color: '#ff4b3e',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'HULL EXPANSION I',
        desc: '+1 Extra Max Heart (4 hearts total) and restores ALL lives to full!',
        apply: () => {
          player.maxLives = Math.max(player.maxLives, 4);
          player.lives = player.maxLives;
          updateHeartsUI();
        }
      },
      {
        title: 'HULL EXPANSION II',
        desc: '+1 Extra Max Heart (5 hearts total) and restores ALL lives to full!',
        apply: () => {
          player.maxLives = Math.max(player.maxLives, 5);
          player.lives = player.maxLives;
          updateHeartsUI();
        }
      },
      {
        title: 'DREADNOUGHT ARMOR (MAX)',
        desc: '+1 Extra Max Heart (6 hearts total!) + full heal + instant Energy Shield!',
        apply: () => {
          player.maxLives = Math.max(player.maxLives, 6);
          player.lives = player.maxLives;
          player.hasShield = true;
          updateHeartsUI();
        }
      }
    ]
  },
  cosmic_magnet: {
    id: 'cosmic_magnet',
    name: 'COSMIC MAGNET',
    icon: '🧲',
    color: '#4fd1a5',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'MAGNETIC FIELD I',
        desc: 'Magnetic field pulls all VIX, Stars & Shields within 130px to your ship!',
        apply: () => { player.magnetRange = 130; player.magnetSpeed = 7.5; }
      },
      {
        title: 'MAGNETIC FIELD II',
        desc: 'Expands tractor beam to 220px with +40% faster magnetic suction speed!',
        apply: () => { player.magnetRange = 220; player.magnetSpeed = 10.5; }
      },
      {
        title: 'GRAVITON VORTEX (MAX)',
        desc: 'Giant 340px full-screen vortex sucking all VIX & power-ups to you!',
        apply: () => { player.magnetRange = 340; player.magnetSpeed = 14; }
      }
    ]
  },
  kinetic_barrier: {
    id: 'kinetic_barrier',
    name: 'KINETIC BARRIER GEN',
    icon: '🛡️',
    color: '#7cc7dc',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'NEON BLUE BARRIER (LV 1)',
        desc: 'Grants a Neon Blue energy shield that auto-recharges every 26s!',
        apply: () => {
          player.shieldLevel = 1;
          player.autoShield = true;
          player.hasShield = true;
          player.autoShieldCooldown = 26;
          player.autoShieldTimer = 26;
        }
      },
      {
        title: 'NEON PURPLE BARRIER (LV 2)',
        desc: 'Upgrades shield to Neon Purple & cuts auto-recharge cooldown to 17s!',
        apply: () => {
          player.shieldLevel = 2;
          player.autoShield = true;
          player.hasShield = true;
          player.autoShieldCooldown = 17;
          player.autoShieldTimer = Math.min(player.autoShieldTimer, 17);
        }
      },
      {
        title: 'NEON RED BARRIER (LV 3 MAX)',
        desc: 'Apex Neon Red shield with ultra-fast 10s auto-recharge cooldown!',
        apply: () => {
          player.shieldLevel = 3;
          player.autoShield = true;
          player.hasShield = true;
          player.autoShieldCooldown = 10;
          player.autoShieldTimer = Math.min(player.autoShieldTimer, 10);
        }
      }
    ]
  },
  warp_thrusters: {
    id: 'warp_thrusters',
    name: 'WARP THRUSTERS',
    icon: 'III',
    color: '#876cc9',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'AFTERBURNER I',
        desc: 'Increases ship speed & agility to 10.2 (+20%) for swift evasions!',
        apply: () => { player.speed = 10.2; }
      },
      {
        title: 'AFTERBURNER II',
        desc: 'Increases ship speed to 12.2 (+43%) with heightened turning response!',
        apply: () => { player.speed = 12.2; }
      },
      {
        title: 'QUANTUM DRIFT (MAX)',
        desc: 'Maximum 14.2 speed (+67%) with glowing twin hyper-drift afterburners!',
        apply: () => { player.speed = 14.2; player.hyperTrails = true; }
      }
    ]
  },
  emp_core: {
    id: 'emp_core',
    name: 'EMP BURST CORE',
    icon: '☢️',
    color: '#f5be41',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'SHOCKWAVE I',
        desc: 'Releases a screen-clearing EMP wave whenever taking damage (+10 pts/kill)!',
        apply: () => { player.empCore = true; player.empScoreBonus = 10; }
      },
      {
        title: 'SHOCKWAVE II',
        desc: 'EMP deals +25 pts per cleared enemy and grants 1.2s invulnerability barrier!',
        apply: () => { player.empScoreBonus = 25; player.empShieldBonus = true; }
      },
      {
        title: 'RESONANCE CORE (MAX)',
        desc: 'EMP deals +50 pts per enemy AND automatically detonates when any Boss arrives!',
        apply: () => { player.empScoreBonus = 50; player.empAutoBoss = true; }
      }
    ]
  },
  attack_drone: {
    id: 'attack_drone',
    name: 'ORBITAL DRONES',
    icon: '🛸',
    color: '#39ff14',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'COMBAT DRONE I',
        desc: '1 Mini Cyber Drone orbits your craft, firing auto-blasters every 0.65s!',
        apply: () => { player.droneCount = 1; player.droneFireRate = 0.65; }
      },
      {
        title: 'COMBAT DRONES II',
        desc: '2 Mini Cyber Drones in synchronized orbit, firing auto-blasters every 0.48s!',
        apply: () => { player.droneCount = 2; player.droneFireRate = 0.48; }
      },
      {
        title: 'TRI-SWARM (MAX)',
        desc: '3 Cyber Drones in rotating formation, rapid-firing plasma bolts every 0.32s!',
        apply: () => { player.droneCount = 3; player.droneFireRate = 0.32; }
      }
    ]
  },
  explosive_plasma: {
    id: 'explosive_plasma',
    name: 'BLAST AMMO',
    icon: '💣',
    color: '#ff6600',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'BLAST AMMO I',
        desc: 'Laser hits create a 52px blast wave damaging nearby minions!',
        apply: () => { player.blastRadius = 52; }
      },
      {
        title: 'BLAST AMMO II',
        desc: 'Expands plasma blast radius to 84px, shattering tight enemy squads!',
        apply: () => { player.blastRadius = 84; }
      },
      {
        title: 'THERMONUCLEAR (MAX)',
        desc: 'Massive 125px shock-blast explosion radius upon every direct laser hit!',
        apply: () => { player.blastRadius = 125; }
      }
    ]
  },
  chrono_matrix: {
    id: 'chrono_matrix',
    name: 'CHRONO MATRIX',
    icon: '⏳',
    color: '#00e5ff',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'TIME WARP I',
        desc: 'Slows down incoming hazards by 50% for 1.4s when danger gets close (12s cooldown)!',
        apply: () => {
          player.chronoLevel = 1;
          player.chronoTimeScale = 0.5;
          player.chronoDuration = 1.4;
          player.chronoMaxCooldown = 12;
        }
      },
      {
        title: 'TIME WARP II',
        desc: 'Slows down hazards by 65% for 2.2s upon close approach (9s cooldown)!',
        apply: () => {
          player.chronoLevel = 2;
          player.chronoTimeScale = 0.35;
          player.chronoDuration = 2.2;
          player.chronoMaxCooldown = 9;
        }
      },
      {
        title: 'CHRONO SINGULARITY (MAX)',
        desc: 'Near-freezes hazards by 80% for 3.2s when close (6.5s cooldown)!',
        apply: () => {
          player.chronoLevel = 3;
          player.chronoTimeScale = 0.20;
          player.chronoDuration = 3.2;
          player.chronoMaxCooldown = 6.5;
        }
      }
    ]
  },
  critical_core: {
    id: 'critical_core',
    name: 'HYPER-CRIT CORE',
    icon: '🎯',
    color: '#f5be41',
    level: 0,
    maxLevel: 3,
    levels: [
      {
        title: 'PRECISION OPTICS I',
        desc: '+22% Critical Hit Chance dealing 2X Super-Gold Crit Damage!',
        apply: () => { player.critChance = 0.22; player.critMultiplier = 2; }
      },
      {
        title: 'PRECISION OPTICS II',
        desc: '+40% Critical Hit Chance dealing 2.5X Mega-Crit Damage!',
        apply: () => { player.critChance = 0.40; player.critMultiplier = 2.5; }
      },
      {
        title: 'OMEGA TARGETING (MAX)',
        desc: '+60% Critical Hit Chance dealing devastating 3X Hyper-Crit Damage!',
        apply: () => { player.critChance = 0.60; player.critMultiplier = 3; }
      }
    ]
  }
};

const UPGRADE_POOL = Object.values(ABILITY_DATA);

function showUpgradeScreen() {
  gameState = 'UPGRADING';
  player.isFiring = false;

  const available = UPGRADE_POOL.filter(u => u.level < u.maxLevel);
  if (available.length === 0) {
    score += 300;
    addVix(3);
    addPopup('MAXED OUT // +300 PTS, +3 VIX', V_WIDTH / 2, V_HEIGHT / 2, '#ffd700');
    gameState = 'PLAYING';
    startSkirmishPhase();
    return;
  }

  const shuffled = [...available].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 3);

  const containerEl = document.getElementById('upgrade-cards-container');
  containerEl.innerHTML = '';

  selected.forEach(upg => {
    const nextLevelIdx = upg.level;
    const nextTier = upg.levels[nextLevelIdx];
    const nextLevelNum = nextLevelIdx + 1;
    const isMax = nextLevelNum === upg.maxLevel;

    const card = document.createElement('div');
    card.className = 'upgrade-card';
    card.style.borderColor = `${upg.color}77`;

    const levelTagText = isMax ? `LEVEL ${nextLevelNum} (MAX)` : `LEVEL ${nextLevelNum} / ${upg.maxLevel}`;

    card.innerHTML = `
      <div class="upgrade-icon" style="border-color: ${upg.color}; color: ${upg.color};">${upg.icon}</div>
      <div class="upgrade-details">
        <div class="upgrade-header-row">
          <span class="upgrade-name" style="color: ${upg.color};">${nextTier.title}</span>
          <span class="upgrade-level-badge" style="color: ${isMax ? '#ffd700' : upg.color}; border-color: ${isMax ? '#ffd700' : upg.color};">${levelTagText}</span>
        </div>
        <div class="upgrade-desc">${nextTier.desc}</div>
      </div>
    `;

    const handleSelect = (e) => {
      e.preventDefault();
      e.stopPropagation();
      audio.init();
      audio.upgradeSelect();
      vibrate(60);

      upg.level++;
      nextTier.apply();

      addPopup(`${nextTier.title} ONLINE`, player.x, player.y - 45, upg.color);

      document.getElementById('upgrade-screen').classList.add('hidden');
      gameState = 'PLAYING';
      startSkirmishPhase();
    };

    card.addEventListener('click', handleSelect);
    containerEl.appendChild(card);
  });

  document.getElementById('upgrade-screen').classList.remove('hidden');
}

// --- INPUT HANDLING (TOUCH & MOUSE) ---
let isPointerDown = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

function getVirtualCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) / scaleRatio,
    y: (clientY - rect.top) / scaleRatio
  };
}

function handlePointerDown(e) {
  if (e.target.closest('button') || e.target.closest('.hud-element') || e.target.closest('.upgrade-card') || e.target.closest('.shop-item-card')) return;
  if (gameState !== 'PLAYING') return;

  e.preventDefault();
  audio.init();
  isPointerDown = true;
  player.isFiring = true;

  const coords = getVirtualCoords(e.clientX, e.clientY);
  dragOffsetX = player.x - coords.x;
  dragOffsetY = player.y - coords.y;

  player.targetX = Math.max(player.width / 2 + 10, Math.min(V_WIDTH - player.width / 2 - 10, coords.x + dragOffsetX));
  player.targetY = Math.max(Math.floor(V_HEIGHT * 0.50), Math.min(V_HEIGHT - 55, coords.y + dragOffsetY));
}

function handlePointerMove(e) {
  if (!isPointerDown || gameState !== 'PLAYING') return;
  e.preventDefault();
  const coords = getVirtualCoords(e.clientX, e.clientY);

  const newX = coords.x + dragOffsetX;
  const newY = coords.y + dragOffsetY;

  player.targetX = Math.max(player.width / 2 + 10, Math.min(V_WIDTH - player.width / 2 - 10, newX));
  player.targetY = Math.max(Math.floor(V_HEIGHT * 0.50), Math.min(V_HEIGHT - 55, newY));
}

function handlePointerUp(e) {
  isPointerDown = false;
  player.isFiring = autoFireEnabled || keys.fire;
  player.targetX = undefined;
  player.targetY = undefined;
}

container.addEventListener('pointerdown', handlePointerDown);
window.addEventListener('pointermove', handlePointerMove, { passive: false });
window.addEventListener('pointerup', handlePointerUp);
window.addEventListener('pointercancel', handlePointerUp);

// Keyboard Support
const keys = { left: false, right: false, up: false, down: false, fire: false };
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.key === ' ' || e.key === 'z' || e.key === 'Z') {
    keys.fire = true;
    if (gameState === 'PLAYING') player.isFiring = true;
  }
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
    if (gameState === 'PLAYING') pauseGame();
    else if (gameState === 'PAUSED') resumeGame();
  }
  if (e.key === 'm' || e.key === 'M') {
    audio.init();
    audio.nextTrack();
    updateTrackLabels();
  }
  updateKeyboardVelocity();
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  if (e.key === ' ' || e.key === 'z' || e.key === 'Z') {
    keys.fire = false;
    if (!isPointerDown && !autoFireEnabled) player.isFiring = false;
  }
  updateKeyboardVelocity();
});

function updateKeyboardVelocity() {
  if (isPointerDown) return;
  player.targetVx = 0;
  player.targetVy = 0;
  if (keys.left) player.targetVx -= player.speed;
  if (keys.right) player.targetVx += player.speed;
  if (keys.up) player.targetVy -= player.speed;
  if (keys.down) player.targetVy += player.speed;

  if (player.targetVx !== 0 && player.targetVy !== 0) {
    const inv = 1 / Math.SQRT2;
    player.targetVx *= inv;
    player.targetVy *= inv;
  }
}

// --- BUTTON EVENT LISTENERS ---
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('pause-btn').addEventListener('click', pauseGame);
document.getElementById('resume-btn').addEventListener('click', resumeGame);
document.getElementById('quit-btn').addEventListener('click', returnToMainMenu);
document.getElementById('gameover-menu-btn').addEventListener('click', returnToMainMenu);

document.getElementById('start-track-btn').addEventListener('click', () => {
  audio.init();
  audio.nextTrack();
  updateTrackLabels();
});
document.getElementById('settings-track-btn').addEventListener('click', () => {
  audio.init();
  audio.nextTrack();
  updateTrackLabels();
});
document.getElementById('settings-prev-track-btn').addEventListener('click', () => {
  audio.init();
  audio.prevTrack();
  updateTrackLabels();
});
document.getElementById('settings-next-track-btn').addEventListener('click', () => {
  audio.init();
  audio.nextTrack();
  updateTrackLabels();
});

// --- COLLISION DETECTION ---
function checkCircleCollision(x1, y1, r1, x2, y2, r2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const distSq = dx * dx + dy * dy;
  const radSum = r1 + r2;
  return distSq < radSum * radSum;
}

function takeDamage() {
  if (player.invulnerableTimer > 0) return;

  if (player.hasShield) {
    const brokenPal = getShieldPalette(player.shieldLevel);
    player.hasShield = false;
    player.invulnerableTimer = 1.2;
    audio.shieldBreak();
    vibrate(80);
    screenShake = 8;
    createExplosion(player.x, player.y, 12, brokenPal.stroke);
    addPopup('BLOCKED', player.x, player.y - 30, brokenPal.stroke);
    return;
  }

  player.lives--;
  player.invulnerableTimer = 1.6;
  damageFlashTimer = 0.25;
  audio.hitDamage();
  vibrate(140);
  screenShake = 14;
  createExplosion(player.x, player.y, 16, '#ff4b3e');
  updateHeartsUI();

  if (player.empCore) {
    triggerEMP();
  }

  if (player.lives <= 0) {
    gameOver();
  }
}

// --- PROGRESSION & SECTOR HELPER ---
function getGameProgression() {
  const scoreFactor = Math.min(1.0, score / 4500);
  const timeFactor = Math.min(1.0, gameTime / 180);
  return Math.max(scoreFactor, timeFactor);
}

function updateSectorProgression() {
  if (!spaceEnvEnabled) {
    const badgeEl = document.getElementById('hud-sector-badge');
    if (badgeEl) badgeEl.classList.add('hidden');
    return;
  }
  // Change sector only when bossLevel increases (i.e. after defeating a boss)
  const targetSector = Math.max(0, (bossLevel - 1) % SPACE_SECTORS.length);
  cyberGrid.setSector(targetSector, false);
}

// --- MAIN UPDATE LOOP ---
let lastTime = performance.now();

function update(dt) {
  if (gameState !== 'PLAYING') {
    cyberGrid.update(0.7, dt);
    if (gameState === 'START') {
      player.menuFlight(dt);
    }
    return;
  }

  gameTime += dt;
  const prog = getGameProgression();
  const speedMultiplier = 1.0 + prog * 0.42;
  const enemyTimeScale = player.chronoActiveTimer > 0 ? player.chronoTimeScale : 1.0;
  const edDt = dt * enemyTimeScale;

  if (damageFlashTimer > 0) {
    damageFlashTimer = Math.max(0, damageFlashTimer - dt);
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.radius += sw.speed * dt;
    sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
    if (sw.radius >= sw.maxRadius) {
      shockwaves.splice(i, 1);
    }
  }

  if (sectorBannerTimer > 0) {
    sectorBannerTimer -= dt;
    if (sectorBannerTimer <= 0) {
      const sBanner = document.getElementById('sector-banner');
      if (sBanner) sBanner.classList.add('hidden');
    }
  }

  if (waveBannerTimer > 0) {
    waveBannerTimer -= dt;
    if (waveBannerTimer <= 0) {
      document.getElementById('wave-banner').classList.add('hidden');
    }
  }

  if (phaseTransitionTimer > 0) {
    phaseTransitionTimer -= dt;
    if (phaseTransitionTimer <= 0) {
      if (cyclePhase === 'WAVE_1') {
        startWave(2);
      } else if (cyclePhase === 'WAVE_2') {
        triggerBossEncounter();
      }
    }
  }

  if (bossWarningTimer > 0) {
    bossWarningTimer -= dt;
    if (bossWarningTimer <= 0) {
      document.getElementById('boss-warning').classList.add('hidden');
      currentBoss = new AlienBoss(bossLevel, nextBossType);
      const bossHud = document.getElementById('boss-hud');
      document.getElementById('boss-name').textContent = `${currentBoss.name} (LV.${bossLevel})`;
      document.getElementById('boss-name').style.color = currentBoss.themeColor;
      document.getElementById('boss-hp-fill').style.background = currentBoss.barGradient;
      document.getElementById('boss-hp-fill').style.width = '100%';
      document.getElementById('boss-hp-text').textContent = `${currentBoss.hp} / ${currentBoss.maxHp}`;
      bossHud.classList.remove('hidden');
    }
  }

  score += dt * 10;

  const phaseBadge = document.getElementById('hud-boss-counter');
  if (cyclePhase === 'SKIRMISH') {
    skirmishTimer -= dt;
    phaseBadge.textContent = `SKIRMISH: ${Math.max(0, Math.ceil(skirmishTimer))}s`;
    phaseBadge.style.color = '#62d1b8';
    phaseBadge.style.borderColor = 'rgba(0, 255, 234, 0.45)';

    minionSpawnTimer -= edDt;
    if (minionSpawnTimer <= 0) {
      spawnSingleMinion(false, true);
      const baseSpawn = Math.max(0.45, 0.92 - bossLevel * 0.05);
      minionSpawnTimer = baseSpawn * (1.0 - prog * 0.30);
    }

    if (skirmishTimer <= 0) {
      startWave(1);
    }
  } else if (cyclePhase === 'WAVE_1' || cyclePhase === 'WAVE_2') {
    const waveNum = cyclePhase === 'WAVE_1' ? 1 : 2;
    const remaining = waveToSpawn + minions.length;
    phaseBadge.textContent = `WAVE ${waveNum}/2 // ${remaining} LEFT`;
    phaseBadge.style.color = waveNum === 1 ? '#7cc7dc' : '#d400ff';
    phaseBadge.style.borderColor = waveNum === 1 ? 'rgba(124, 199, 220, 0.45)' : 'rgba(212, 0, 255, 0.5)';

    if (waveToSpawn > 0) {
      minionSpawnTimer -= edDt;
      if (minionSpawnTimer <= 0) {
        spawnMinionFromWave();
        const baseWaveSpawn = waveNum === 1 ? 0.50 : 0.42;
        minionSpawnTimer = baseWaveSpawn * (1.0 - prog * 0.25);
      }
    } else if (minions.length === 0 && phaseTransitionTimer <= 0) {
      phaseTransitionTimer = 1.0;
      const banner = document.getElementById('wave-banner');
      banner.textContent = waveNum === 1 ? `WAVE 1 CLEARED // WAVE 2 INCOMING` : `WAVE 2 CLEARED // BOSS INBOUND`;
      banner.style.background = 'rgba(79, 209, 165, 0.3)';
      banner.style.borderColor = '#4fd1a5';
      banner.classList.remove('hidden');
      waveBannerTimer = 1.5;
      audio.collectStar();
    }
  } else if (cyclePhase === 'BOSS') {
    phaseBadge.textContent = `BOSS LV.${bossLevel}`;
    phaseBadge.style.color = '#e0584c';
    phaseBadge.style.borderColor = 'rgba(255, 0, 127, 0.55)';
  }

  document.getElementById('hud-score').textContent = Math.floor(score).toLocaleString();
  const displayBest = Math.max(highScore, Math.floor(score));
  document.getElementById('hud-best-indicator').textContent = `BEST: ${displayBest.toLocaleString()}`;

  if (screenShake > 0) {
    screenShake = Math.max(0, screenShake - dt * 45);
  }

  cyberGrid.update(speedMultiplier * (player.chronoActiveTimer > 0 ? 0.6 : 1.0), dt);
  player.update(dt);

  if (currentBoss) {
    currentBoss.update(edDt);
  }

  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i];
    l.update(dt);
    if (l.y < -20 || l.x < -20 || l.x > V_WIDTH + 20) {
      lasers.splice(i, 1);
      continue;
    }

    let hitSomething = false;

    if (currentBoss && currentBoss.y >= currentBoss.targetY - 25) {
      if (Math.abs(l.x - currentBoss.x) < currentBoss.width * 0.48 &&
          Math.abs(l.y - currentBoss.y) < currentBoss.height * 0.45) {
        const didDamage = currentBoss.takeDamage(l.damage, l.x, l.y);
        if (didDamage) {
          createExplosion(l.x, l.y, l.isCrit ? 12 : 6, l.isCrit ? '#f5be41' : '#7cc7dc');
          if (l.isCrit) {
            addPopup(`CRIT -${Math.round(l.damage)}!`, l.x, l.y - 12, '#f5be41');
          }
        } else {
          createExplosion(l.x, l.y, 6, currentBoss.themeColor);
        }
        hitSomething = true;

        if (currentBoss && currentBoss.hp <= 0) {
          defeatBoss();
        }
      }
    }

    if (!hitSomething) {
      for (let j = minions.length - 1; j >= 0; j--) {
        const m = minions[j];
        if (checkCircleCollision(l.x, l.y, 7, m.x, m.y, m.radius)) {
          const hitX = l.x;
          const hitY = l.y;
          const isDead = m.takeDamage(l.damage);
          hitSomething = true;

          if (player.blastRadius > 0) {
            const blastDmg = Math.max(1, Math.ceil(l.damage * 0.6));
            shockwaves.push({
              x: hitX,
              y: hitY,
              radius: 8,
              maxRadius: player.blastRadius,
              speed: 380,
              color: '#ff6600',
              alpha: 0.9
            });

            for (let k = minions.length - 1; k >= 0; k--) {
              if (k === j) continue;
              const splashTarget = minions[k];
              const distSq = (splashTarget.x - hitX) ** 2 + (splashTarget.y - hitY) ** 2;
              if (distSq <= player.blastRadius * player.blastRadius) {
                const splashDead = splashTarget.takeDamage(blastDmg);
                if (splashDead) {
                  const sX = splashTarget.x;
                  const sY = splashTarget.y;
                  const sColor = splashTarget.color;
                  const sScore = splashTarget.scoreValue;
                  const sType = splashTarget.type;

                  audio.blastSound();
                  createExplosion(sX, sY, 10, sColor);
                  minions.splice(k, 1);
                  if (k < j) j--;

                  destroyedCount++;
                  score += sScore;
                  addPopup(`+${sScore} BLAST!`, sX, sY, '#ff6600');

                  if (sType === 'strafer' || sType === 'bruiser') {
                    collectibles.push(new Collectible(sX, sY, 'vix', 2));
                  } else if (Math.random() < 0.45) {
                    collectibles.push(new Collectible(sX, sY, 'vix', 1));
                  }
                }
              }
            }
          }

          if (isDead) {
            audio.blastSound();
            vibrate(25);
            createExplosion(m.x, m.y, 12, m.color);
            minions.splice(j, 1);
            destroyedCount++;
            score += m.scoreValue;
            addPopup(l.isCrit ? `CRIT +${m.scoreValue}` : `+${m.scoreValue} KILL!`, m.x, m.y, l.isCrit ? '#f5be41' : m.color);

            if (m.type === 'strafer') {
              collectibles.push(new Collectible(m.x, m.y, 'vix', 2));
            } else if (m.type === 'bruiser') {
              collectibles.push(new Collectible(m.x, m.y, 'vix', 2));
            } else if (Math.random() < 0.45) {
              collectibles.push(new Collectible(m.x, m.y, 'vix', 1));
            }
          } else {
            audio.bossHit();
            createExplosion(l.x, l.y, l.isCrit ? 10 : 5, l.isCrit ? '#f5be41' : '#ffffff');
            if (l.isCrit) {
              addPopup(`CRIT -${Math.round(l.damage)}!`, l.x, l.y - 10, '#f5be41');
            }
          }
          break;
        }
      }
    }

    if (hitSomething) {
      lasers.splice(i, 1);
    }
  }

  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    const proj = bossProjectiles[i];
    proj.update(edDt);

    if (proj.y > V_HEIGHT + 30 || proj.x < -30 || proj.x > V_WIDTH + 30) {
      bossProjectiles.splice(i, 1);
      continue;
    }

    if (checkCircleCollision(player.x, player.y, 14, proj.x, proj.y, proj.radius)) {
      createExplosion(proj.x, proj.y, 10, proj.color);
      bossProjectiles.splice(i, 1);
      takeDamage();
    } else if (!proj.closeCallTriggered && proj.y > player.y - 10 && proj.y < player.y + 30) {
      const dist = Math.abs(player.x - proj.x);
      if (dist < 42) {
        proj.closeCallTriggered = true;
        closeCallCount++;
        score += 15;
        audio.closeCallChirp();
        addPopup('+15 DODGE!', player.x, player.y - 35, '#4fd1a5');
      }
    }
  }

  powerupTimer -= dt;
  if (powerupTimer <= 0) {
    powerupTimer = POWERUP_INTERVAL;
    const margin = 40;
    const x = margin + Math.random() * (V_WIDTH - margin * 2);
    const type = Math.random() > 0.45 ? 'star' : 'shield';
    collectibles.push(new Collectible(x, -30, type));
  }

  for (let i = minions.length - 1; i >= 0; i--) {
    const m = minions[i];
    m.update(edDt);

    if (m.type === 'strafer' && m.beamState === 'firing') {
      if (player.y > m.y && Math.abs(player.x - m.x) < 15) {
        takeDamage();
      }
    }

    if (checkCircleCollision(player.x, player.y, 14, m.x, m.y, m.radius * 0.85)) {
      createExplosion(m.x, m.y, 12, m.color);
      minions.splice(i, 1);
      takeDamage();
      continue;
    }

    if (!m.closeCallTriggered && !m.staysOnScreen && m.y > player.y + 20) {
      const dist = Math.abs(player.x - m.x);
      if (dist < 48 + m.radius) {
        m.closeCallTriggered = true;
        closeCallCount++;
        score += 20;
        audio.closeCallChirp();
        addPopup('+20 CLOSE CALL!', player.x, player.y - 35, '#7cc7dc');
      }
    }

    if (!m.staysOnScreen && m.y > V_HEIGHT + m.radius + 30) {
      minions.splice(i, 1);
    }
  }

  for (let i = collectibles.length - 1; i >= 0; i--) {
    const c = collectibles[i];
    c.update(dt);

    if (player.magnetRange > 0) {
      const dx = player.x - c.x;
      const dy = player.y - c.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < player.magnetRange * player.magnetRange && distSq > 1) {
        const dist = Math.sqrt(distSq);
        const pull = player.magnetSpeed || 7.5;
        c.x += (dx / dist) * pull;
        c.y += (dy / dist) * pull;
      }
    }

    if (checkCircleCollision(player.x, player.y, 20, c.x, c.y, c.radius)) {
      if (c.type === 'vix') {
        audio.collectVix();
        vibrate(25);
        addVix(c.vixAmount);
        addPopup(`+${c.vixAmount} VIX`, player.x, player.y - 30, '#62d1b8');
      } else if (c.type === 'star') {
        audio.collectStar();
        vibrate(40);
        score += 50;
        addPopup('+50 BONUS!', player.x, player.y - 30, '#ffd700');
      } else if (c.type === 'shield') {
        const pal = getShieldPalette(player.shieldLevel);
        audio.collectShield();
        vibrate(50);
        player.hasShield = true;
        addPopup('SHIELD ON', player.x, player.y - 30, pal.stroke);
      }
      collectibles.splice(i, 1);
      continue;
    }

    if (c.y > V_HEIGHT + 40) {
      collectibles.splice(i, 1);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= dt * (p.decay || 1.4);
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = popups.length - 1; i >= 0; i--) {
    const pop = popups[i];
    pop.y += pop.vy;
    pop.life -= dt * 1.1;
    if (pop.life <= 0) popups.splice(i, 1);
  }
}

// --- MAIN RENDER LOOP ---
function draw() {
  ctx.save();

  if (screenShake > 0 && !prefersReducedMotion()) {
    const sx = (Math.random() - 0.5) * screenShake;
    const sy = (Math.random() - 0.5) * screenShake;
    ctx.translate(sx, sy);
  }

  cyberGrid.draw();

  if (gameState === 'START') {
    player.draw();
    ctx.restore();
    return;
  }

  for (const l of lasers) l.draw();
  for (const c of collectibles) c.draw();
  for (const m of minions) m.draw();
  if (currentBoss) currentBoss.draw();
  for (const proj of bossProjectiles) proj.draw();

  if (gameState !== 'GAMEOVER') {
    player.draw();
  }

  // Velocity-stretched spark debris & ember cores
  for (const p of particles) {
    const alpha = Math.max(0, p.life);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = p.color;
    ctx.fillStyle = p.color;
    const speed = Math.hypot(p.vx || 0, p.vy || 0);
    if (speed > 65) {
      const len = Math.min(12, speed * 0.042 + p.size * 0.8);
      const nx = p.vx / speed;
      const ny = p.vy / speed;
      ctx.lineWidth = Math.max(1.2, p.size * 0.52);
      ctx.beginPath();
      ctx.moveTo(p.x - nx * len, p.y - ny * len);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else {
      const s = p.size * (0.6 + alpha * 0.4);
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
  }
  ctx.globalAlpha = 1;

  // Dual-ring impact shockwaves
  for (const sw of shockwaves) {
    ctx.save();
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = sw.alpha * 0.9;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
    ctx.stroke();
    if (!lowMemMode && sw.radius > 14) {
      ctx.lineWidth = 1;
      ctx.globalAlpha = sw.alpha * 0.45;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius * 0.82, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Warm vermilion damage flash (respects reduced motion)
  if (damageFlashTimer > 0 && !prefersReducedMotion()) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 75, 62, ${damageFlashTimer * 0.95})`;
    ctx.fillRect(-20, -20, V_WIDTH + 40, V_HEIGHT + 60);
    ctx.restore();
  }

  // Reuse cached vignette gradient (zero per-frame allocations)
  if (cachedVignette && !lowMemMode) {
    ctx.fillStyle = cachedVignette;
    ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);
  }

  // Crisp outlined monospace combat popups
  ctx.font = '700 11px "JetBrains Mono", "SF Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8, 9, 12, 0.88)';
  for (const pop of popups) {
    ctx.globalAlpha = Math.max(0, pop.life);
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

let lastGamepadPause = false;
function pollGamepad() {
  if (!navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  const pad = pads && Array.from(pads).find(Boolean);
  if (!pad) return;

  // Pause toggle on Start (button 9)
  const pausePressed = !!(pad.buttons[9] && pad.buttons[9].pressed);
  if (pausePressed && !lastGamepadPause) {
    if (gameState === 'PLAYING') pauseGame();
    else if (gameState === 'PAUSED') resumeGame();
  }
  lastGamepadPause = pausePressed;

  if (gameState !== 'PLAYING' || isPointerDown) return;

  const deadzone = 0.2;
  let ax = pad.axes[0] || 0;
  let ay = pad.axes[1] || 0;
  if (Math.abs(ax) < deadzone) ax = 0;
  if (Math.abs(ay) < deadzone) ay = 0;

  // D-pad fallback (buttons 12-15)
  if (pad.buttons[14]?.pressed) ax = -1;
  if (pad.buttons[15]?.pressed) ax = 1;
  if (pad.buttons[12]?.pressed) ay = -1;
  if (pad.buttons[13]?.pressed) ay = 1;

  if (ax !== 0 || ay !== 0) {
    const gpSpeed = 340;
    player.targetVx = ax * gpSpeed;
    player.targetVy = ay * gpSpeed;
  } else if (!keys.left && !keys.right && !keys.up && !keys.down) {
    player.targetVx = 0;
    player.targetVy = 0;
  }

  const firePressed = !!(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed || pad.buttons[7]?.pressed);
  if (firePressed) {
    player.isFiring = true;
  } else if (!keys.fire && !autoFireEnabled) {
    player.isFiring = false;
  }
}

function gameLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = Math.max(0, Math.min(0.05, (timestamp - lastTime) / 1000));
  lastTime = timestamp;

  pollGamepad();
  update(dt);
  draw();

  requestAnimationFrame(gameLoop);
}

// Initialize UI & Launch Loop
document.getElementById('start-high-score').textContent = highScore.toLocaleString();
updateVixUI();
updateTrackLabels();
syncVolumeSlidersUI();
requestAnimationFrame(gameLoop);

// --- PWA SERVICE WORKER & MOBILE HOME SCREEN / DOWNLOAD ---
let deferredInstallPrompt = null;
let pwaToastTimer = null;
const downloadGameBtn = document.getElementById('download-game-btn');
const downloadBtnLabel = document.getElementById('download-btn-label');
const mobileInstallModal = document.getElementById('mobile-install-modal');
const mobileInstallSteps = document.getElementById('mobile-install-steps');
const modalDownloadHtmlBtn = document.getElementById('modal-download-html-btn');
const closeInstallModalBtn = document.getElementById('close-install-modal-btn');

const ua = navigator.userAgent || '';
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(ua);
const isMobileDevice = isIOS || isAndroid || /Mobile/i.test(ua);
const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

function showPwaToast(message) {
  const toast = document.getElementById('pwa-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  if (pwaToastTimer) clearTimeout(pwaToastTimer);
  pwaToastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3400);
}

async function downloadStandaloneHtml() {
  try {
    let docHtml;
    if (window.location.protocol.startsWith('http')) {
      const [htmlRes, cssRes, jsRes] = await Promise.all([
        fetch('./index.html', { cache: 'no-store' }),
        fetch('./styles.css', { cache: 'no-store' }),
        fetch('./game.js', { cache: 'no-store' })
      ]);
      if (!htmlRes.ok || !cssRes.ok || !jsRes.ok) {
        throw new Error('Asset fetch failed');
      }
      const [rawHtml, rawCss, rawJs] = await Promise.all([
        htmlRes.text(),
        cssRes.text(),
        jsRes.text()
      ]);
      docHtml = rawHtml
        .replace('<link rel="stylesheet" href="styles.css">', `<style>\n${rawCss}\n</style>`)
        .replace('<script src="game.js" defer></script>', `<script>\n${rawJs}\n</script>`);
    } else {
      docHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
    }
    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyber-drift.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showPwaToast('Downloaded cyber-drift.html');
  } catch (err) {
    showPwaToast('Download unavailable in this preview.');
  }
}

function openMobileInstallModal() {
  if (!mobileInstallModal || !mobileInstallSteps) return;
  mobileInstallSteps.textContent = '';

  const title = document.createElement('strong');
  const lines = isIOS
    ? [
        '1. Open this game in Safari (over HTTPS).',
        '2. Tap the Share button at the bottom.',
        '3. Tap "Add to Home Screen" for fullscreen offline play.'
      ]
    : [
        '1. Open the hosted link in Chrome (over HTTPS).',
        '2. Tap the Menu icon (top right) -> "Install app".',
        '3. Launch Cyber Drift from your home screen offline.'
      ];
  title.textContent = isIOS ? 'Add to iPhone / iPad Home Screen:' : 'Add to Android Home Screen:';
  mobileInstallSteps.appendChild(title);
  mobileInstallSteps.appendChild(document.createElement('br'));
  lines.forEach((line, idx) => {
    mobileInstallSteps.appendChild(document.createTextNode(line));
    if (idx < lines.length - 1) mobileInstallSteps.appendChild(document.createElement('br'));
  });

  mobileInstallModal.classList.remove('hidden');
}

if (isStandaloneMode && downloadBtnLabel) {
  downloadBtnLabel.textContent = 'DOWNLOAD COPY';
}

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    showPwaToast('Update ready — tap here to reload');
    const toast = document.getElementById('pwa-toast');
    if (toast) {
      toast.onclick = () => window.location.reload();
    }
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  if (downloadBtnLabel) {
    downloadBtnLabel.textContent = 'INSTALL APP';
  }
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (downloadBtnLabel) {
    downloadBtnLabel.textContent = 'INSTALL APP';
  }
  showPwaToast('Cyber Drift added to your Home Screen.');
});

if (downloadGameBtn) {
  downloadGameBtn.addEventListener('click', async () => {
    audio.init();
    audio.collectShield();
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showPwaToast('Adding Cyber Drift to Home Screen...');
        }
        deferredInstallPrompt = null;
        if (downloadBtnLabel) downloadBtnLabel.textContent = 'INSTALL APP';
        return;
      } catch (err) {}
    }

    if (isMobileDevice && !isStandaloneMode) {
      openMobileInstallModal();
    } else {
      downloadStandaloneHtml();
    }
  });
}

if (modalDownloadHtmlBtn) {
  modalDownloadHtmlBtn.addEventListener('click', () => {
    audio.init();
    audio.collectShield();
    downloadStandaloneHtml();
  });
}

if (closeInstallModalBtn) {
  closeInstallModalBtn.addEventListener('click', () => {
    audio.init();
    if (mobileInstallModal) mobileInstallModal.classList.add('hidden');
  });
}
  

// Auto-pause when tab is hidden or window loses focus during active play
document.addEventListener('visibilitychange', () => {
  if (document.hidden && gameState === 'PLAYING') {
    pauseGame();
  }
});
window.addEventListener('blur', () => {
  if (gameState === 'PLAYING') {
    pauseGame();
  }
});

// ==========================================================================
// SHARE SCORE CARD & SAVE BACKUP (EXPORT / IMPORT JSON)
// ==========================================================================
const shareScoreBtn = document.getElementById('share-score-btn');
if (shareScoreBtn) {
  shareScoreBtn.addEventListener('click', async () => {
    audio.init();
    audio.collectShield();
    const shipName = getEquippedPlane().name;
    const text = `Cyber Drift // Score: ${Math.floor(score).toLocaleString()} | Best: ${highScore.toLocaleString()} | Hull: ${shipName} | Bosses: ${bossesDefeated}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Cyber Drift Score', text });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showPwaToast('Score copied to clipboard');
      } else {
        showPwaToast(text);
      }
    } catch (err) {
      // User dismissed share dialog
    }
  });
}

const exportSaveBtn = document.getElementById('export-save-btn');
const importSaveBtn = document.getElementById('import-save-btn');
const importSaveInput = document.getElementById('import-save-input');

if (exportSaveBtn) {
  exportSaveBtn.addEventListener('click', () => {
    audio.init();
    const payload = { version: 2, exportedAt: new Date().toISOString(), data: {} };
    STORAGE_KEYS.forEach((k) => {
      const v = safeGetItem(k);
      if (v !== null) payload.data[k] = v;
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyber-drift-save.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showPwaToast('Save data exported');
  });
}

if (importSaveBtn && importSaveInput) {
  importSaveBtn.addEventListener('click', () => {
    audio.init();
    importSaveInput.click();
  });
  importSaveInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const data = parsed && typeof parsed.data === 'object' ? parsed.data : parsed;
        let restored = 0;
        STORAGE_KEYS.forEach((k) => {
          if (Object.prototype.hasOwnProperty.call(data, k) && typeof data[k] === 'string') {
            safeSetItem(k, data[k]);
            restored++;
          }
        });
        if (restored > 0) {
          showPwaToast(`Imported ${restored} settings — reloading...`);
          setTimeout(() => window.location.reload(), 900);
        } else {
          showPwaToast('No valid Cyber Drift keys found');
        }
      } catch (err) {
        showPwaToast('Invalid save JSON file');
      }
    };
    reader.readAsText(file);
    importSaveInput.value = '';
  });
}


// ==========================================================================
// 2 GB RAM / LITE PERFORMANCE MODE TOGGLE (SETTINGS)
// ==========================================================================
function updateLowMemUI() {
  const valEl = document.getElementById('low-mem-val');
  const btnEl = document.getElementById('toggle-low-mem-btn');
  if (valEl) {
    valEl.textContent = lowMemSetting === 'auto'
      ? (lowMemMode ? 'AUTO (LITE)' : 'AUTO (FULL)')
      : (lowMemMode ? 'LITE ON' : 'FULL');
  }
  if (btnEl) {
    btnEl.textContent = lowMemMode
      ? 'Performance Mode: LITE (2 GB RAM)'
      : 'Performance Mode: FULL';
    btnEl.style.color = lowMemMode ? 'var(--amber)' : 'var(--mint)';
    btnEl.style.borderColor = lowMemMode ? 'rgba(255,170,34,0.5)' : 'rgba(79,209,165,0.45)';
  }
}

const toggleLowMemBtn = document.getElementById('toggle-low-mem-btn');
if (toggleLowMemBtn) {
  toggleLowMemBtn.addEventListener('click', () => {
    audio.init();
    if (lowMemSetting === 'auto') {
      lowMemSetting = lowMemMode ? 'off' : 'on';
    } else if (lowMemSetting === 'on') {
      lowMemSetting = 'off';
    } else {
      lowMemSetting = 'on';
    }
    lowMemMode = lowMemSetting === 'on';
    safeSetItem('cyber_dodge_low_mem', lowMemSetting);
    applyLowMemClass();
    resizeCanvas();
    if (lowMemMode && particles.length > getParticleCap()) {
      particles.length = getParticleCap();
    }
    updateLowMemUI();
    showPwaToast(lowMemMode ? 'Lite mode enabled (lower RAM & GPU use)' : 'Full visual mode enabled');
  });
}
updateLowMemUI();
