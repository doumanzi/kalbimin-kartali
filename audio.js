// Kalbimin Kartalı: Taha ♥ Hilal — Web Audio API Synthesizer & Cozy BGM Engine
(function () {
  class GameAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.currentChapter = 0;
      this.bgmPlaying = false;
      this.masterGain = null;
      this.bgmGain = null;
      this.sfxGain = null;

      try {
        const saved = localStorage.getItem('kk_muted');
        if (saved === '1') this.muted = true;
      } catch (_) {}
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.22;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.masterGain);
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem('kk_muted', this.muted ? '1' : '0');
      } catch (_) {}
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.03);
      }
      return this.muted;
    }

    _playTone(freq, duration, type = 'sine', volume = 0.3, delay = 0, dest = null, slideTo = null) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(dest || this.sfxGain);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    _playNoise(duration, volume = 0.2, filterFreq = 1200, delay = 0) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime + delay;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.value = 1.2;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      noise.start(now);
    }

    // --- SFX ---
    playClick() {
      this.init();
      this._playTone(580, 0.06, 'triangle', 0.22, 0, null, 720);
    }

    playJump() {
      this.init();
      this._playTone(320, 0.14, 'sine', 0.28, 0, null, 620);
      this._playTone(480, 0.1, 'triangle', 0.12, 0.02, null, 780);
    }

    playFloat() {
      this.init();
      this._playTone(523.25, 0.18, 'sine', 0.2, 0, null, 783.99);
      this._playTone(659.25, 0.2, 'triangle', 0.14, 0.05, null, 987.77);
    }

    playDash() {
      this.init();
      this._playNoise(0.18, 0.35, 1800, 0);
      this._playTone(440, 0.16, 'sawtooth', 0.16, 0, null, 180);
      this._playTone(880, 0.12, 'triangle', 0.18, 0.03, null, 1180);
    }

    playSwap() {
      this.init();
      this._playTone(440, 0.09, 'triangle', 0.22, 0);
      this._playTone(659.25, 0.12, 'sine', 0.25, 0.06);
    }

    playCollect(type = 'coffee', combo = 1) {
      this.init();
      const pitchBoost = Math.min(1.5, 1 + (combo - 1) * 0.05);
      if (type === 'badge') {
        this._playTone(523.25 * pitchBoost, 0.1, 'triangle', 0.28, 0);
        this._playTone(659.25 * pitchBoost, 0.1, 'triangle', 0.28, 0.06);
        this._playTone(783.99 * pitchBoost, 0.16, 'sine', 0.32, 0.12);
      } else if (type === 'heart') {
        this._playTone(587.33 * pitchBoost, 0.12, 'sine', 0.28, 0);
        this._playTone(880 * pitchBoost, 0.18, 'sine', 0.28, 0.07);
      } else if (type === 'rose') {
        this._playTone(659.25 * pitchBoost, 0.12, 'sine', 0.25, 0);
        this._playTone(987.77 * pitchBoost, 0.15, 'triangle', 0.22, 0.06);
      } else {
        this._playTone(523.25 * pitchBoost, 0.1, 'sine', 0.25, 0);
        this._playTone(783.99 * pitchBoost, 0.12, 'triangle', 0.2, 0.05);
      }
    }

    playSmash() {
      this.init();
      this._playNoise(0.14, 0.38, 900, 0);
      this._playTone(220, 0.14, 'square', 0.22, 0, null, 95);
      this._playTone(660, 0.12, 'triangle', 0.2, 0.04, null, 920);
    }

    playHurt() {
      this.init();
      this._playTone(240, 0.18, 'sawtooth', 0.28, 0, null, 110);
      this._playTone(170, 0.22, 'square', 0.2, 0.06, null, 85);
    }

    playIremSummon() {
      this.init();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this._playTone(n, 0.13, 'triangle', 0.26, i * 0.065);
      });
    }

    playLoveCombo() {
      this.init();
      const chord = [523.25, 659.25, 783.99, 987.77, 1046.5];
      chord.forEach((n, i) => {
        this._playTone(n, 0.28, 'sine', 0.24, i * 0.055);
        this._playTone(n * 0.5, 0.26, 'triangle', 0.14, i * 0.055);
      });
    }

    playChapterClear() {
      this.init();
      const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      const times = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
      melody.forEach((n, i) => {
        this._playTone(n, 0.28, 'triangle', 0.28, times[i]);
        this._playTone(n * 0.5, 0.3, 'sine', 0.16, times[i]);
      });
    }

    // --- Cozy Romantic BGM Loops per Chapter ---
    startBGM(chapterIndex = 0) {
      this.init();
      this.currentChapter = chapterIndex;
      if (this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.bgmStep = 0;

      // 3 distinct cozy romantic progressions
      const melodies = [
        // Ch 1: Beşiktaş Kafe Akşamı (warm cozy lo-fi cafe)
        {
          tempoMs: 260,
          lead: [392, 0, 440, 523.25, 493.88, 0, 392, 329.63, 349.23, 0, 440, 523.25, 587.33, 0, 523.25, 493.88],
          bass: [130.81, 0, 130.81, 0, 164.81, 0, 164.81, 0, 174.61, 0, 174.61, 0, 196.0, 0, 196.0, 0],
          wave: 'triangle'
        },
        // Ch 2: Nar Bahçesi Buluşması (bright whimsical garden)
        {
          tempoMs: 240,
          lead: [523.25, 587.33, 659.25, 0, 783.99, 659.25, 587.33, 0, 440, 523.25, 659.25, 587.33, 523.25, 0, 392, 0],
          bass: [174.61, 0, 174.61, 0, 130.81, 0, 130.81, 0, 146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0],
          wave: 'sine'
        },
        // Ch 3: Boğaz Yıldızları (dreamy starry romance)
        {
          tempoMs: 275,
          lead: [659.25, 0, 587.33, 523.25, 493.88, 0, 523.25, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0, 493.88, 0],
          bass: [110.0, 0, 164.81, 0, 146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0, 174.61, 0, 196.0, 0],
          wave: 'sine'
        }
      ];

      const tick = () => {
        if (!this.bgmPlaying) return;
        const track = melodies[this.currentChapter % melodies.length];
        const idx = this.bgmStep % track.lead.length;
        const leadNote = track.lead[idx];
        const bassNote = track.bass[idx];

        if (this.ctx && this.ctx.state === 'running' && !this.muted) {
          if (leadNote > 0) {
            this._playTone(leadNote, 0.24, track.wave, 0.22, 0, this.bgmGain);
          }
          if (bassNote > 0) {
            this._playTone(bassNote, 0.34, 'sine', 0.26, 0, this.bgmGain);
          }
        }
        this.bgmStep++;
        this.bgmTimer = setTimeout(tick, track.tempoMs);
      };

      tick();
    }

    stopBGM() {
      this.bgmPlaying = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.GameAudio = new GameAudio();
})();
