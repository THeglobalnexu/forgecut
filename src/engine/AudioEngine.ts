// Real-time Web Audio API Engine for ForgeCut

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;
  private audioCache: Map<string, AudioBuffer> = new Map();
  private activeSources: Map<string, AudioBufferSourceNode> = new Map();

  constructor() {
    // Lazy init on user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 1;
    }
  }

  public async loadAudio(src: string): Promise<AudioBuffer | null> {
    if (this.audioCache.has(src)) {
      return this.audioCache.get(src)!;
    }
    try {
      this.initCtx();
      if (!this.ctx) return null;
      const response = await fetch(src);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this.audioCache.set(src, audioBuffer);
      return audioBuffer;
    } catch (e) {
      console.warn('Could not decode audio from:', src, e);
      return null;
    }
  }

  // Play a sound effect or clip preview
  public playClip(src: string, volume: number = 1) {
    this.initCtx();
    if (!this.ctx || this.isMuted) return;

    this.loadAudio(src).then((buffer) => {
      if (!buffer || !this.ctx) return;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      source.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      source.start(0);
    });
  }

  // Generate waveform array (points 0 to 1) for timeline UI rendering
  public generateWaveformPoints(samples: number = 50): number[] {
    const points: number[] = [];
    for (let i = 0; i < samples; i++) {
      // Realistic pseudorandom wave shape for visual timeline representation
      const val = 0.2 + Math.abs(Math.sin(i * 0.4) * 0.6) + (Math.random() * 0.2);
      points.push(Math.min(1, Math.max(0.1, val)));
    }
    return points;
  }
}

export const audioEngine = new AudioEngine();
