import { Clip, Keyframe, Project, Track } from '../types';

interface RenderOptions {
  showSafeArea?: boolean;
  showGrid?: boolean;
  selectedClipId?: string | null;
}

export class VideoEngine {
  private mediaCache: Map<string, HTMLImageElement | HTMLVideoElement> = new Map();
  private offscreenCanvas: HTMLCanvasElement;
  private offscreenCtx: CanvasRenderingContext2D | null;

  constructor() {
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCtx = this.offscreenCanvas.getContext('2d', { willReadFrequently: true });
  }

  // Calculate resolution dimensions from Resolution and AspectRatio
  public getDimensions(resolution: string, aspectRatio: string): { width: number; height: number } {
    let baseHeight = 1080;
    if (resolution === '480p') baseHeight = 480;
    else if (resolution === '720p') baseHeight = 720;
    else if (resolution === '1080p') baseHeight = 1080;
    else if (resolution === '1440p') baseHeight = 1440;
    else if (resolution === '4K') baseHeight = 2160;

    let aspect = 16 / 9;
    if (aspectRatio === '9:16') aspect = 9 / 16;
    else if (aspectRatio === '1:1') aspect = 1 / 1;
    else if (aspectRatio === '4:5') aspect = 4 / 5;
    else if (aspectRatio === '21:9') aspect = 21 / 9;

    const width = Math.round(baseHeight * aspect);
    return { width, height: baseHeight };
  }

  // Preload and cache media elements
  public preloadMedia(src: string, type: 'image' | 'video'): Promise<HTMLImageElement | HTMLVideoElement | null> {
    if (this.mediaCache.has(src)) {
      return Promise.resolve(this.mediaCache.get(src)!);
    }

    if (!src) return Promise.resolve(null);

    return new Promise((resolve) => {
      if (type === 'image' || src.startsWith('http') || src.startsWith('data:image')) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          this.mediaCache.set(src, img);
          resolve(img);
        };
        img.onerror = () => {
          resolve(null);
        };
        img.src = src;
      } else {
        const vid = document.createElement('video');
        vid.crossOrigin = 'anonymous';
        vid.src = src;
        vid.muted = true;
        vid.preload = 'auto';
        vid.onloadeddata = () => {
          this.mediaCache.set(src, vid);
          resolve(vid);
        };
        vid.onerror = () => {
          resolve(null);
        };
      }
    });
  }

  // Interpolate keyframe properties at given relative time inside clip
  private getInterpolatedKeyframes(clip: Clip, relTime: number) {
    const props = {
      x: clip.transform.x,
      y: clip.transform.y,
      scaleX: clip.transform.scaleX,
      scaleY: clip.transform.scaleY,
      rotation: clip.transform.rotation,
      opacity: clip.opacity,
    };

    if (!clip.keyframes || clip.keyframes.length === 0) return props;

    for (const key in props) {
      const propKey = key as keyof typeof props;
      const keyframesForProp = clip.keyframes
        .filter((k) => k.property === propKey)
        .sort((a, b) => a.time - b.time);

      if (keyframesForProp.length > 0) {
        if (relTime <= keyframesForProp[0].time) {
          props[propKey] = keyframesForProp[0].value;
        } else if (relTime >= keyframesForProp[keyframesForProp.length - 1].time) {
          props[propKey] = keyframesForProp[keyframesForProp.length - 1].value;
        } else {
          for (let i = 0; i < keyframesForProp.length - 1; i++) {
            const k1 = keyframesForProp[i];
            const k2 = keyframesForProp[i + 1];
            if (relTime >= k1.time && relTime <= k2.time) {
              const t = (relTime - k1.time) / (k2.time - k1.time);
              props[propKey] = k1.value + t * (k2.value - k1.value);
              break;
            }
          }
        }
      }
    }

    return props;
  }

  // Render a full composite frame at currentTime onto target canvas
  public renderFrame(
    canvas: HTMLCanvasElement,
    project: Project,
    currentTime: number,
    options: RenderOptions = {}
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = this.getDimensions(project.resolution, project.aspectRatio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    if (this.offscreenCanvas.width !== width || this.offscreenCanvas.height !== height) {
      this.offscreenCanvas.width = width;
      this.offscreenCanvas.height = height;
    }

    // 1. Clear background
    ctx.fillStyle = '#090B0E';
    ctx.fillRect(0, 0, width, height);

    // 2. Render visual tracks bottom to top
    // Sort tracks so video/image are rendered below text/effects
    const sortedTracks = [...project.tracks].reverse();

    for (const track of sortedTracks) {
      if (track.isHidden) continue;

      // Find clip active at currentTime
      const activeClip = track.clips.find(
        (clip) => currentTime >= clip.startTime && currentTime < clip.startTime + clip.duration
      );

      if (!activeClip) continue;

      const relTime = currentTime - activeClip.startTime;
      const kfValues = this.getInterpolatedKeyframes(activeClip, relTime);

      // Check transition in/out progress
      let transitionOpacity = 1;
      let transitionScale = 1;
      let transitionOffsetX = 0;

      if (activeClip.transitionIn && relTime < activeClip.transitionIn.duration) {
        const progress = relTime / activeClip.transitionIn.duration;
        if (activeClip.transitionIn.type === 'fade') transitionOpacity = progress;
        else if (activeClip.transitionIn.type === 'zoom') transitionScale = 0.5 + progress * 0.5;
        else if (activeClip.transitionIn.type === 'slide') transitionOffsetX = -width * (1 - progress);
        else if (activeClip.transitionIn.type === 'flash') transitionOpacity = Math.sin(progress * Math.PI);
      } else if (
        activeClip.transitionOut &&
        relTime > activeClip.duration - activeClip.transitionOut.duration
      ) {
        const remaining = activeClip.duration - relTime;
        const progress = remaining / activeClip.transitionOut.duration;
        if (activeClip.transitionOut.type === 'fade') transitionOpacity = progress;
        else if (activeClip.transitionOut.type === 'zoom') transitionScale = progress;
        else if (activeClip.transitionOut.type === 'slide') transitionOffsetX = width * (1 - progress);
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, kfValues.opacity * transitionOpacity));
      if (activeClip.blendMode && activeClip.blendMode !== 'normal') {
        ctx.globalCompositeOperation = activeClip.blendMode as GlobalCompositeOperation;
      }

      // Center pivot point
      const centerX = width / 2 + kfValues.x + transitionOffsetX;
      const centerY = height / 2 + kfValues.y;

      ctx.translate(centerX, centerY);
      if (kfValues.rotation !== 0) ctx.rotate((kfValues.rotation * Math.PI) / 180);
      ctx.scale(kfValues.scaleX * transitionScale, kfValues.scaleY * transitionScale);

      if (activeClip.mediaType === 'text' && activeClip.textConfig) {
        this.renderTextClip(ctx, activeClip, relTime);
      } else if (activeClip.mediaType === 'video' || activeClip.mediaType === 'image') {
        this.renderMediaClip(ctx, activeClip, width, height);
      }

      ctx.restore();

      // Render selection outline if selected
      if (options.selectedClipId === activeClip.id) {
        ctx.save();
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 4;
        ctx.setLineDash([8, 8]);
        ctx.strokeRect(centerX - width / 4, centerY - height / 4, width / 2, height / 2);
        ctx.restore();
      }
    }

    // 3. Render Safe Area Overlay
    if (options.showSafeArea) {
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      // 90% Safe title area
      ctx.strokeRect(width * 0.05, height * 0.05, width * 0.9, height * 0.9);
      // 80% Safe action area
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.strokeRect(width * 0.1, height * 0.1, width * 0.8, height * 0.8);
      ctx.restore();
    }

    // 4. Render Grid Lines
    if (options.showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      // Rule of thirds
      ctx.beginPath();
      ctx.moveTo(width / 3, 0); ctx.lineTo(width / 3, height);
      ctx.moveTo((width * 2) / 3, 0); ctx.lineTo((width * 2) / 3, height);
      ctx.moveTo(0, height / 3); ctx.lineTo(width, height / 3);
      ctx.moveTo(0, (height * 2) / 3); ctx.lineTo(width, (height * 2) / 3);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderTextClip(ctx: CanvasRenderingContext2D, clip: Clip, relTime: number) {
    const config = clip.textConfig!;
    let displayText = config.content || '';

    // Handle Typewriter Animation
    if (config.animation === 'typewriter') {
      const charCount = Math.floor((relTime / clip.duration) * displayText.length * 1.5);
      displayText = displayText.slice(0, Math.min(displayText.length, charCount));
    }

    ctx.font = `bold ${config.fontSize || 48}px "${config.fontFamily || 'Inter'}", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Text Shadow / Glow
    if (config.glowColor) {
      ctx.shadowColor = config.glowColor;
      ctx.shadowBlur = config.glowRadius || 20;
    } else if (config.shadowColor) {
      ctx.shadowColor = config.shadowColor;
      ctx.shadowBlur = config.shadowBlur || 10;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 4;
    }

    // Stroke / Outline
    if (config.strokeColor && config.strokeWidth) {
      ctx.strokeStyle = config.strokeColor;
      ctx.lineWidth = config.strokeWidth;
      ctx.strokeText(displayText, 0, 0);
    }

    // Gradient or Solid Fill
    if (config.gradientColor) {
      const grad = ctx.createLinearGradient(-100, 0, 100, 0);
      grad.addColorStop(0, config.fillColor || '#FFFFFF');
      grad.addColorStop(1, config.gradientColor);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = config.fillColor || '#FFFFFF';
    }

    ctx.fillText(displayText, 0, 0);
    ctx.shadowBlur = 0; // reset
  }

  private renderMediaClip(
    ctx: CanvasRenderingContext2D,
    clip: Clip,
    canvasWidth: number,
    canvasHeight: number
  ) {
    const cached = this.mediaCache.get(clip.src);

    // Apply Filter Effects via Canvas Filter String
    let filterStr = '';
    const f = clip.filters;
    if (f) {
      if (f.blur) filterStr += `blur(${f.blur}px) `;
      if (f.brightness !== undefined && f.brightness !== 1) filterStr += `brightness(${f.brightness * 100}%) `;
      if (f.contrast !== undefined && f.contrast !== 1) filterStr += `contrast(${f.contrast * 100}%) `;
      if (f.saturate !== undefined && f.saturate !== 1) filterStr += `saturate(${f.saturate * 100}%) `;
    }

    ctx.filter = filterStr.trim() || 'none';

    const drawWidth = canvasWidth * (1 - (clip.transform.cropLeft + clip.transform.cropRight) / 100);
    const drawHeight = canvasHeight * (1 - (clip.transform.cropTop + clip.transform.cropBottom) / 100);

    if (cached) {
      try {
        ctx.drawImage(cached, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
      } catch (e) {
        // Fallback placeholder
        this.renderFallbackBox(ctx, drawWidth, drawHeight, clip.name);
      }
    } else {
      // Trigger lazy load
      this.preloadMedia(clip.src, clip.mediaType === 'image' ? 'image' : 'video');
      this.renderFallbackBox(ctx, drawWidth, drawHeight, clip.name);
    }

    ctx.filter = 'none';

    // Render Vignette
    if (f && f.vignette) {
      const vigRadius = Math.max(drawWidth, drawHeight) / 2;
      const grad = ctx.createRadialGradient(0, 0, vigRadius * 0.5, 0, 0, vigRadius);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(1, `rgba(0, 0, 0, ${f.vignette})`);
      ctx.fillStyle = grad;
      ctx.fillRect(-drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    }
  }

  private renderFallbackBox(ctx: CanvasRenderingContext2D, w: number, h: number, label: string) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label || 'Media Clip', 0, 0);
  }
}

export const videoEngine = new VideoEngine();
