/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundEffects {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(350, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {
      // Gracefully handle browser block policies
    }
  }

  playCorrect() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((note, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now + index * 0.07);

        gain.gain.setValueAtTime(0.0, now + index * 0.07);
        gain.gain.linearRampToValueAtTime(0.12, now + index * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.07 + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + index * 0.07);
        osc.stop(now + index * 0.07 + 0.2);
      });
    } catch (e) {}
  }

  playIncorrect() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.24);

      gain.gain.setValueAtTime(0.10, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.24);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + 0.24);
    } catch (e) {}
  }

  playStar() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // High pitched rapid fairy sparkle sound
      const notes = [880, 987.77, 1174.66, 1318.51, 1567.98, 1760]; 
      notes.forEach((note, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now + i * 0.04);

        gain.gain.setValueAtTime(0.08, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.15);
      });
    } catch (e) {}
  }

  playCheer() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      // Trumpet fanfare chords!
      const chords = [
        [392.00, 493.88, 587.33], // G major triad
        [523.25, 659.25, 783.99], // C major triad
        [587.33, 739.99, 880.00], // D major triad
        [1046.50, 1318.51, 1567.98] // high C major triad
      ];
      chords.forEach((chordGroup, stepIndex) => {
        const timeOffset = stepIndex * 0.16;
        chordGroup.forEach(freq => {
          const osc = this.ctx!.createOscillator();
          const gain = this.ctx!.createGain();

          osc.type = stepIndex === 3 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now + timeOffset);

          gain.gain.setValueAtTime(0.0, now + timeOffset);
          gain.gain.linearRampToValueAtTime(0.08, now + timeOffset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.002, now + timeOffset + (stepIndex === 3 ? 0.44 : 0.22));

          osc.connect(gain);
          gain.connect(this.ctx!.destination);
          osc.start(now + timeOffset);
          osc.stop(now + timeOffset + 0.5);
        });
      });
    } catch (e) {}
  }
}

export const sfx = new SoundEffects();
