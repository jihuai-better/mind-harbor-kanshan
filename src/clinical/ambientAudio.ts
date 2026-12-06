/**
 * Pure Web Audio API Gentle Harbor Ocean / Rain Ambience
 * Zero external audio files — pink-noise filtered slow surf swell for calm counseling atmosphere.
 */
export class HarborAmbientAudio {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  private active = false;

  start(): boolean {
    if (this.active) return true;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Paul Kellet pink-noise approximation for warm, non-harsh ocean/rain texture
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
        b6 = white * 0.115926;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);

      // Gentle 0.12Hz slow wave swell LFO modulating filter warmth
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
      lfoGain.gain.setValueAtTime(160, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 1.5);

      source.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      source.start();
      lfo.start();

      this.ctx = ctx;
      this.gainNode = master;
      this.source = source;
      this.lfo = lfo;
      this.active = true;
      return true;
    } catch {
      return false;
    }
  }

  stop(): void {
    if (!this.active || !this.ctx || !this.gainNode) return;
    try {
      this.gainNode.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.2);
      const oldSource = this.source;
      const oldLfo = this.lfo;
      const oldCtx = this.ctx;
      setTimeout(() => {
        try {
          oldSource?.stop();
          oldLfo?.stop();
        } catch {
          // ignore
        }
        oldCtx.close().catch(() => {});
      }, 450);
    } catch {
      // ignore
    }
    this.ctx = null;
    this.gainNode = null;
    this.source = null;
    this.lfo = null;
    this.active = false;
  }
}
