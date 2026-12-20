"use client";

/**
 * Web Audio API festive Indian party-game sound synthesizer.
 * Zero external audio assets needed; strictly respects user mute setting
 * and never autoplays before first user interaction.
 */

const MUTE_STORAGE_KEY = "rrsc_sound_muted";

let audioCtx = null;
let unlocked = false;

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  return audioCtx;
}

export function isSoundMuted() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "true" : "false");
  } catch {
    // ignore storage errors
  }
}

export function unlockAudio() {
  if (unlocked) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  unlocked = true;
}

function playTone(freq, duration, { type = "sine", gain = 0.08, delay = 0, slideTo = null } = {}) {
  if (isSoundMuted()) return;
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.exponentialRampToValueAtTime(gain, now + 0.02);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.04);
}

export function playSound(name) {
  if (typeof window === "undefined" || isSoundMuted()) return;
  try {
    switch (name) {
      case "click":
        playTone(580, 0.08, { type: "triangle", gain: 0.05, slideTo: 720 });
        break;
      case "join":
        playTone(523.25, 0.14, { type: "triangle", gain: 0.07, delay: 0 });
        playTone(659.25, 0.18, { type: "triangle", gain: 0.07, delay: 0.09 });
        playTone(783.99, 0.28, { type: "sine", gain: 0.06, delay: 0.18 });
        break;
      case "ready":
        playTone(523.25, 0.14, { type: "triangle", gain: 0.08, delay: 0 });
        playTone(659.25, 0.14, { type: "triangle", gain: 0.08, delay: 0.1 });
        playTone(783.99, 0.14, { type: "triangle", gain: 0.08, delay: 0.2 });
        playTone(1046.5, 0.4, { type: "sine", gain: 0.09, delay: 0.3 });
        break;
      case "flip":
        playTone(300, 0.12, { type: "triangle", gain: 0.06, slideTo: 820 });
        playTone(640, 0.16, { type: "sine", gain: 0.05, delay: 0.08, slideTo: 980 });
        break;
      case "sipahiReveal":
        // Royal brass-like chord fanfare
        playTone(293.66, 0.45, { type: "sawtooth", gain: 0.035, delay: 0 });
        playTone(440, 0.45, { type: "triangle", gain: 0.06, delay: 0.08 });
        playTone(587.33, 0.55, { type: "triangle", gain: 0.07, delay: 0.16 });
        break;
      case "caught":
        // Joyful celebration arpeggio
        playTone(523.25, 0.15, { type: "triangle", gain: 0.09, delay: 0 });
        playTone(659.25, 0.15, { type: "triangle", gain: 0.09, delay: 0.08 });
        playTone(783.99, 0.15, { type: "triangle", gain: 0.09, delay: 0.16 });
        playTone(1046.5, 0.35, { type: "triangle", gain: 0.1, delay: 0.24 });
        playTone(1318.5, 0.5, { type: "sine", gain: 0.07, delay: 0.34 });
        break;
      case "escaped":
        // Playful cheeky slide down-up-down
        playTone(440, 0.18, { type: "sawtooth", gain: 0.045, delay: 0, slideTo: 290 });
        playTone(392, 0.18, { type: "sawtooth", gain: 0.04, delay: 0.18, slideTo: 240 });
        playTone(330, 0.36, { type: "triangle", gain: 0.06, delay: 0.36, slideTo: 185 });
        break;
      case "gameOver":
        playTone(523.25, 0.22, { type: "triangle", gain: 0.08, delay: 0 });
        playTone(659.25, 0.22, { type: "triangle", gain: 0.08, delay: 0.15 });
        playTone(783.99, 0.22, { type: "triangle", gain: 0.08, delay: 0.3 });
        playTone(1046.5, 0.6, { type: "triangle", gain: 0.1, delay: 0.45 });
        playTone(1318.5, 0.6, { type: "sine", gain: 0.06, delay: 0.45 });
        break;
      default:
        break;
    }
  } catch {
    // gracefully ignore Web Audio errors
  }
}
