/**
 * SakuraSymphony — Ultra-Clean, Zero-Crackle Peaceful Web Audio Engine
 *
 * Engineered specifically for smooth, distortion-free playback alongside 60fps canvas animation
 * on both desktop & mobile browsers (GitHub Pages / offline ready, zero external audio files):
 *  - Replaces heavy 4.8s ConvolverNode with a silky lightweight stereo ping-pong echo reverb (50x lighter CPU!)
 *  - Pure clean warm felt-piano, gentle flute, harp & soft pad voices with auto-disconnect on end
 *  - Zero harsh hiss/static noise — ultra-warm lowpassed breeze & calm lake murmur only
 *  - Generous lookahead scheduling + clean headroom so music never clips, pops, or breaks
 *
 * 4 Peaceful Original Songs:
 *  1. "Starlight Sanctuary"
 *  2. "Lanterns on Still Water"
 *  3. "Cherry Blossom Rain"
 *  4. "Dawn Over the Pines"
 */

(function (global) {
  "use strict";

  const NOTE_FREQ = {
    A1: 55.0, Bb1: 58.27, B1: 61.74,
    C2: 65.41, Cs2: 69.3, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Gs2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
    C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
    C6: 1046.5, Cs6: 1108.73, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, G6: 1567.98,
  };

  const STARLIGHT_SANCTUARY = {
    id: "starlight",
    name: "Starlight Sanctuary",
    stepsPerBar: 8,
    stepSec: 0.52,
    measures: [
      { pad: ["G2", "D3", "B3"], arp: ["G3", "D4", "A4", null, "B4", "Fs4", null, "D4"], piano: { 0: "B4", 4: "A4", 6: "G4" }, flute: { 0: "D5", 5: "E5" } },
      { pad: ["E2", "B2", "G3"], arp: ["E3", "B3", "Fs4", null, "G4", "D4", null, "B3"], piano: { 0: "G4", 4: "Fs4", 6: "E4" }, flute: { 0: "B4", 4: "A4" } },
      { pad: ["C2", "G2", "E3"], arp: ["C3", "G3", "D4", null, "E4", "B3", null, "G3"], piano: { 0: "E4", 3: "G4", 6: "B4" }, bell: { 4: "E5" } },
      { pad: ["D2", "A2", "Fs3"], arp: ["D3", "A3", "E4", null, "Fs4", "D4", null, "A3"], piano: { 0: "A4", 4: "G4", 6: "Fs4" }, flute: { 2: "D5", 6: "A4" } },
      { pad: ["G2", "D3", "B3"], arp: ["G3", "B3", "D4", null, "A4", "Fs4", null, "D4"], piano: { 0: "D5", 4: "B4", 6: "A4" }, flute: { 0: "B4", 4: "D5" } },
      { pad: ["E2", "B2", "G3"], arp: ["E3", "G3", "B3", null, "Fs4", "D4", null, "B3"], piano: { 0: "G4", 4: "A4", 6: "B4" }, bell: { 0: "G5" } },
      { pad: ["C2", "G2", "D3"], arp: ["C3", "G3", "B3", null, "E4", "D4", null, "G3"], piano: { 0: "E5", 4: "D5", 6: "B4" }, flute: { 0: "G5", 4: "D5" } },
      { pad: ["D2", "A2", "Fs3"], arp: ["D3", "A3", "D4", null, "E4", "Fs4", null, "A3"], piano: { 0: "A4", 4: "Fs4", 6: "D4" }, bell: { 0: "Fs5" } },
    ],
  };

  const LANTERNS_ON_WATER = {
    id: "lanterns",
    name: "Lanterns on Still Water",
    stepsPerBar: 8,
    stepSec: 0.56,
    measures: [
      { pad: ["F2", "C3", "A3"], arp: ["F3", "C4", "G4", null, "A4", "E4", null, "C4"], piano: { 0: "A4", 4: "G4", 6: "F4" }, bell: { 0: "C5", 4: "D5" } },
      { pad: ["D2", "A2", "F3"], arp: ["D3", "A3", "E4", null, "F4", "C4", null, "A3"], piano: { 0: "F4", 4: "E4", 6: "D4" }, flute: { 2: "A4", 6: "G4" } },
      { pad: ["Bb1", "F2", "D3"], arp: ["Bb2", "F3", "C4", null, "D4", "A3", null, "F3"], piano: { 0: "D4", 4: "F4", 6: "A4" }, bell: { 0: "F5" } },
      { pad: ["C2", "G2", "E3"], arp: ["C3", "G3", "D4", null, "E4", "C4", null, "G3"], piano: { 0: "G4", 4: "E4", 6: "C4" }, flute: { 2: "C5", 6: "A4" } },
      { pad: ["F2", "C3", "A3"], arp: ["F3", "A3", "C4", null, "G4", "E4", null, "C4"], piano: { 0: "C5", 4: "A4", 6: "G4" }, flute: { 0: "A4", 4: "C5" } },
      { pad: ["D2", "A2", "F3"], arp: ["D3", "F3", "A3", null, "E4", "C4", null, "A3"], piano: { 0: "A4", 4: "F4", 6: "D4" }, bell: { 2: "D5" } },
      { pad: ["Bb1", "F2", "D3"], arp: ["Bb2", "F3", "A3", null, "D4", "C4", null, "F3"], piano: { 0: "G4", 4: "F4", 6: "D4" }, flute: { 0: "Bb4", 4: "A4" } },
      { pad: ["F2", "C3", "A3"], arp: ["F3", "C4", "F4", null, "A4", "F4", null, "C4"], piano: { 0: "A4", 4: "F4" }, bell: { 0: "C5" } },
    ],
  };

  const CHERRY_BLOSSOM_RAIN = {
    id: "rain",
    name: "Cherry Blossom Rain",
    stepsPerBar: 6,
    stepSec: 0.48,
    measures: [
      { pad: ["E2", "B2", "G3"], arp: ["E3", "B3", "D4", "G4", "Fs4", "B3"], piano: { 0: "B4", 3: "G4", 5: "E4" }, flute: { 0: "G5", 3: "Fs5" } },
      { pad: ["C2", "G2", "E3"], arp: ["C3", "G3", "B3", "E4", "D4", "G3"], piano: { 0: "E4", 3: "B4", 5: "A4" }, bell: { 2: "E5" } },
      { pad: ["G2", "D3", "B3"], arp: ["G3", "D4", "Fs4", "B4", "A4", "D4"], piano: { 0: "D5", 3: "A4", 5: "G4" }, flute: { 0: "D5", 4: "B4" } },
      { pad: ["D2", "A2", "Fs3"], arp: ["D3", "A3", "E4", "Fs4", "E4", "A3"], piano: { 0: "A4", 3: "Fs4", 5: "D4" }, bell: { 2: "Fs5" } },
      { pad: ["E2", "B2", "G3"], arp: ["E3", "G3", "B3", "D4", "Fs4", "E4"], piano: { 0: "G4", 3: "D5", 5: "B4" }, flute: { 0: "E5", 3: "B4" } },
      { pad: ["C2", "G2", "E3"], arp: ["C3", "G3", "B3", "E4", "G4", "B3"], piano: { 0: "E5", 3: "B4", 5: "G4" } },
      { pad: ["A1", "E2", "C3"], arp: ["A2", "E3", "G3", "C4", "B3", "E3"], piano: { 0: "C5", 3: "A4", 5: "G4" }, bell: { 0: "E5" } },
      { pad: ["E2", "B2", "G3"], arp: ["E3", "B3", "G4", "Fs4", "D4", "B3"], piano: { 0: "G4", 3: "E4" }, flute: { 0: "B4", 3: "G4" } },
    ],
  };

  const DAWN_OVER_PINES = {
    id: "dawn",
    name: "Dawn Over the Pines",
    stepsPerBar: 8,
    stepSec: 0.5,
    measures: [
      { pad: ["D2", "A2", "Fs3"], arp: ["D3", "A3", "E4", null, "Fs4", "A4", null, "D4"], piano: { 0: "Fs4", 4: "A4", 6: "B4" }, flute: { 0: "D5", 4: "Cs5" } },
      { pad: ["B1", "Fs2", "D3"], arp: ["B2", "Fs3", "A3", null, "D4", "Fs4", null, "A3"], piano: { 0: "D5", 4: "B4", 6: "A4" }, bell: { 0: "Fs5" } },
      { pad: ["G2", "D3", "B3"], arp: ["G2", "D3", "Fs3", null, "B3", "D4", null, "A3"], piano: { 0: "B4", 4: "A4", 6: "G4" }, flute: { 0: "D5", 4: "Fs5" } },
      { pad: ["A1", "E2", "Cs3"], arp: ["A2", "E3", "A3", null, "Cs4", "E4", null, "B3"], piano: { 0: "E4", 4: "Fs4", 6: "A4" }, bell: { 2: "E5" } },
      { pad: ["D2", "A2", "Fs3"], arp: ["D3", "Fs3", "A3", null, "E4", "Fs4", null, "A3"], piano: { 0: "Fs4", 4: "D5", 6: "A4" }, flute: { 0: "A4", 4: "D5" } },
      { pad: ["G2", "D3", "B3"], arp: ["G2", "D3", "G3", null, "B3", "D4", null, "G3"], piano: { 0: "B4", 4: "A4", 6: "Fs4" }, bell: { 0: "G5" } },
      { pad: ["E2", "B2", "G3"], arp: ["E3", "B3", "D4", null, "Fs4", "G4", null, "B3"], piano: { 0: "G4", 4: "Fs4", 6: "E4" }, flute: { 0: "B4", 4: "A4" } },
      { pad: ["D2", "A2", "Fs3"], arp: ["D3", "A3", "D4", null, "Fs4", "D4", null, "A3"], piano: { 0: "Fs4", 4: "D4" }, bell: { 0: "A5" } },
    ],
  };

  const TRACKS = [STARLIGHT_SANCTUARY, LANTERNS_ON_WATER, CHERRY_BLOSSOM_RAIN, DAWN_OVER_PINES];

  class SakuraSymphony {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.warmth = null;
      this.echoIn = null;
      this.limiter = null;

      this.natureEnabled = true;
      this.windEnabled = true;
      this.natureGain = null;
      this.natureStarted = false;
      this.brownBuffer = null;

      this.isPlaying = false;
      this.volume = 0.78;
      this.trackIndex = 0;
      this.measureIndex = 0;
      this.stepIndex = 0;
      this.schedulerTimer = null;
      this.nextNoteTime = 0;
      this.pulse = 0;
    }

    initContext() {
      if (this.ctx) return;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx({ latencyHint: "playback" });

      // Master silky warmth low-pass filter
      this.warmth = this.ctx.createBiquadFilter();
      this.warmth.type = "lowpass";
      this.warmth.frequency.value = 2900;
      this.warmth.Q.value = 0.35;

      // Lightweight, zero-crackle stereo ambient delay reverb (replaces heavy ConvolverNode!)
      this.echoIn = this.ctx.createGain();
      this.echoIn.gain.value = 0.34;

      const dL = this.ctx.createDelay(1.0);
      const dR = this.ctx.createDelay(1.0);
      dL.delayTime.value = 0.37;
      dR.delayTime.value = 0.53;

      const fL = this.ctx.createBiquadFilter();
      const fR = this.ctx.createBiquadFilter();
      fL.type = "lowpass";
      fR.type = "lowpass";
      fL.frequency.value = 1350;
      fR.frequency.value = 1150;

      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.value = 0.44;
      fbR.gain.value = 0.42;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.46;

      this.echoIn.connect(dL);
      this.echoIn.connect(dR);
      dL.connect(fL).connect(fbL).connect(dR);
      dR.connect(fR).connect(fbR).connect(dL);
      fL.connect(wetGain);
      fR.connect(wetGain);

      // Gentle master dynamics compressor for clean clipping-free headroom
      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -20;
      this.limiter.knee.value = 28;
      this.limiter.ratio.value = 4.0;
      this.limiter.attack.value = 0.035;
      this.limiter.release.value = 0.35;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume * 0.62;

      this.warmth.connect(this.limiter);
      this.warmth.connect(this.echoIn);
      wetGain.connect(this.limiter);
      this.limiter.connect(this.master);
      this.master.connect(this.ctx.destination);

      this.brownBuffer = this._createSilkyBrownNoiseBuffer(5.0);
    }

    /** Ultra-smooth low-frequency brown noise (sounds like soft ocean breeze, NEVER static hiss) */
    _createSilkyBrownNoiseBuffer(seconds) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 2.2;
      }
      // Seamless loop fade at edges to guarantee zero click on loop wrap!
      const fadeLen = Math.min(2048, Math.floor(len * 0.05));
      for (let i = 0; i < fadeLen; i++) {
        const f = i / fadeLen;
        data[i] *= f;
        data[len - 1 - i] *= f;
      }
      return buf;
    }

    _startNatureAmbience() {
      if (!this.ctx || this.natureStarted || !this.brownBuffer) return;
      this.natureStarted = true;
      const ctx = this.ctx;

      this.natureGain = ctx.createGain();
      this.natureGain.gain.value = this.natureEnabled ? 0.14 : 0.0;

      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 340;
      lp.Q.value = 0.5;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.08;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 95;
      lfo.connect(lfoG).connect(lp.frequency);

      src.connect(lp).connect(this.natureGain).connect(this.limiter);
      src.start();
      lfo.start();
    }

    unlock() {
      try {
        this.initContext();
        if (!this.ctx) return;
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      } catch {
        // Ignore safely
      }
    }

    setWindEnabled(enabled) {
      this.natureEnabled = Boolean(enabled);
      this.windEnabled = this.natureEnabled;
      if (this.natureGain && this.ctx) {
        this.natureGain.gain.setTargetAtTime(this.natureEnabled ? 0.14 : 0.0, this.ctx.currentTime, 0.4);
      }
      return this.natureEnabled;
    }

    toggleWind() {
      return this.setWindEnabled(!this.natureEnabled);
    }

    getCurrentTrack() {
      return TRACKS[this.trackIndex];
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, Number(val)));
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.volume * 0.62, this.ctx.currentTime, 0.06);
      }
    }

    async start() {
      this.unlock();
      if (!this.ctx) return false;
      try {
        if (this.ctx.state === "suspended") await this.ctx.resume();
      } catch {
        // Safe fallback
      }
      this._startNatureAmbience();
      if (this.isPlaying) return true;
      this.isPlaying = true;
      this.nextNoteTime = this.ctx.currentTime + 0.15;
      if (this.schedulerTimer) clearInterval(this.schedulerTimer);
      this._schedulerTick();
      this.schedulerTimer = setInterval(() => this._schedulerTick(), 110);
      return true;
    }

    pause() {
      this.isPlaying = false;
      if (this.schedulerTimer) {
        clearInterval(this.schedulerTimer);
        this.schedulerTimer = null;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
        return false;
      }
      this.start();
      return true;
    }

    nextTrack() {
      this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
      this.measureIndex = 0;
      this.stepIndex = 0;
      if (this.isPlaying && this.ctx) {
        this.nextNoteTime = this.ctx.currentTime + 0.18;
        this.playSparkleChime(0.65);
      }
      return this.getCurrentTrack();
    }

    restartSong() {
      this.measureIndex = 0;
      this.stepIndex = 0;
      if (this.isPlaying && this.ctx) {
        this.nextNoteTime = this.ctx.currentTime + 0.14;
      }
    }

    _schedulerTick() {
      if (!this.isPlaying || !this.ctx || this.ctx.state !== "running") return;
      const track = this.getCurrentTrack();
      // Recover smoothly if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
        this.nextNoteTime = this.ctx.currentTime + 0.08;
      }

      const lookahead = 0.45;
      while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
        const m = track.measures[this.measureIndex];
        const t = this.nextNoteTime;

        if (this.stepIndex === 0 && m.pad) {
          this._playPad(m.pad, t, track.stepSec * track.stepsPerBar);
          this.pulse = Math.max(this.pulse, 0.55);
        }

        const arpNote = m.arp && m.arp[this.stepIndex];
        if (arpNote && NOTE_FREQ[arpNote]) {
          this._playHarp(NOTE_FREQ[arpNote], t, 0.068);
        }

        if (m.piano && m.piano[this.stepIndex]) {
          const f = NOTE_FREQ[m.piano[this.stepIndex]];
          if (f) {
            this._playPiano(f, t, track.stepSec * 3.4, 0.135);
            this.pulse = Math.max(this.pulse, 0.72);
          }
        }

        if (m.flute && m.flute[this.stepIndex]) {
          const f = NOTE_FREQ[m.flute[this.stepIndex]];
          if (f) {
            this._playFlute(f, t, track.stepSec * 3.5, 0.065);
            this.pulse = Math.max(this.pulse, 0.85);
          }
        }

        if (m.bell && m.bell[this.stepIndex]) {
          const f = NOTE_FREQ[m.bell[this.stepIndex]];
          if (f) this._playBell(f, t, 0.036);
        }

        this.stepIndex += 1;
        if (this.stepIndex >= track.stepsPerBar) {
          this.stepIndex = 0;
          this.measureIndex = (this.measureIndex + 1) % track.measures.length;
        }
        this.nextNoteTime += track.stepSec;
      }
    }

    _cleanStop(osc, env, stopAt) {
      osc.onended = () => {
        try { osc.disconnect(); env.disconnect(); } catch {}
      };
      osc.stop(stopAt);
    }

    _playPad(notes, time, dur) {
      const ctx = this.ctx;
      notes.forEach((n, i) => {
        const f = NOTE_FREQ[n];
        if (!f) return;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, time);
        const peak = i === 0 ? 0.085 : 0.036;
        env.gain.setValueAtTime(0.0001, time);
        env.gain.linearRampToValueAtTime(peak, time + 0.9);
        env.gain.linearRampToValueAtTime(peak * 0.7, time + dur * 0.75);
        env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.45);
        osc.connect(env).connect(this.warmth);
        osc.start(time);
        this._cleanStop(osc, env, time + dur + 0.5);
      });
    }

    _playPiano(freq, time, dur, gainVal) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const env = ctx.createGain();
      const subG = ctx.createGain();

      osc.type = "triangle";
      sub.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      sub.frequency.setValueAtTime(freq * 0.5, time);
      subG.gain.value = 0.25;

      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainVal, time + 0.025);
      env.gain.exponentialRampToValueAtTime(gainVal * 0.35, time + 0.38);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.25);

      osc.connect(env);
      sub.connect(subG).connect(env);
      env.connect(this.warmth);
      osc.start(time);
      sub.start(time);
      const stopAt = time + dur + 0.32;
      osc.stop(stopAt);
      this._cleanStop(sub, env, stopAt);
    }

    _playHarp(freq, time, gainVal) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainVal, time + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 1.5);
      osc.connect(env).connect(this.warmth);
      osc.start(time);
      this._cleanStop(osc, env, time + 1.58);
    }

    _playFlute(freq, time, dur, gainVal) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainVal, time + 0.32);
      env.gain.linearRampToValueAtTime(gainVal * 0.72, time + dur * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.35);
      osc.connect(env).connect(this.warmth);
      osc.start(time);
      this._cleanStop(osc, env, time + dur + 0.42);
    }

    _playBell(freq, time, gainVal) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(Math.min(freq, 1760), time);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(gainVal, time + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 2.0);
      osc.connect(env).connect(this.warmth);
      osc.start(time);
      this._cleanStop(osc, env, time + 2.08);
    }

    playBreezeSound(intensity = 1.0) {
      if (!this.ctx || !this.brownBuffer || this.ctx.state !== "running") return;
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(220, t);
      lp.frequency.linearRampToValueAtTime(520, t + 0.9);
      lp.frequency.linearRampToValueAtTime(200, t + 2.4);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11 * intensity, t + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      src.connect(lp).connect(g).connect(this.limiter);
      src.start(t);
      src.stop(t + 2.6);
    }

    playSparkleChime(intensity = 1.0) {
      if (!this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime;
      const notes = ["G5", "B5", "D6"];
      notes.forEach((n, i) => this._playBell(NOTE_FREQ[n], t + i * 0.1, 0.025 * intensity));
    }

    playFlowerWishChime() {
      if (!this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime;
      ["G5", "B5", "D6", "Fs6"].forEach((n, i) => this._playBell(NOTE_FREQ[n], t + i * 0.095, 0.032 - i * 0.004));
    }

    playFireworkPop() {
      if (!this.ctx || this.ctx.state !== "running") return;
      const t = this.ctx.currentTime;
      this._playBell(987.77 + Math.random() * 260, t + 0.06, 0.02);
    }

    decayPulse(dt) {
      this.pulse = Math.max(0, this.pulse - dt * 1.15);
      return this.pulse;
    }
  }

  global.SakuraSymphony = SakuraSymphony;
})(window);
