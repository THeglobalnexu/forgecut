export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '21:9';
export type Resolution = '480p' | '720p' | '1080p' | '1440p' | '4K';
export type FrameRate = 24 | 30 | 60;
export type TrackType = 'video' | 'audio' | 'text' | 'image' | 'effect';
export type MediaType = 'video' | 'audio' | 'image' | 'text';

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge';

export type TransitionType =
  | 'none'
  | 'fade'
  | 'slide'
  | 'zoom'
  | 'spin'
  | 'whip'
  | 'glitch'
  | 'flash'
  | 'ripple'
  | 'rotate3d'
  | 'pageTurn';

export type TextAnimation = 'none' | 'typewriter' | 'fade' | 'bounce' | 'slide' | 'zoom' | '3d';

export type KeyframeProperty =
  | 'x'
  | 'y'
  | 'scaleX'
  | 'scaleY'
  | 'rotation'
  | 'opacity'
  | 'volume';

export interface Keyframe {
  id: string;
  property: KeyframeProperty;
  time: number; // relative seconds from clip start
  value: number;
  easing?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut';
}

export interface TextConfig {
  content: string;
  fontFamily: string;
  fontSize: number;
  fillColor: string;
  gradientColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  glowColor?: string;
  glowRadius?: number;
  isCurved?: boolean;
  curveRadius?: number;
  animation?: TextAnimation;
  animationSpeed?: number;
}

export interface AudioConfig {
  volume: number; // 0 to 2
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  pitch: number; // -12 to +12 semitones
  speed: number; // 0.25 to 4
  equalizer?: { low: number; mid: number; high: number };
  noiseReduction?: boolean;
  reverb?: boolean;
  echo?: boolean;
}

export interface FilterConfig {
  blur: number; // 0 to 20px
  brightness: number; // 0 to 2 (1 normal)
  contrast: number; // 0 to 2 (1 normal)
  saturate: number; // 0 to 2 (1 normal)
  sharpen: number; // 0 to 10
  vignette: number; // 0 to 1
  greenScreen?: { active: boolean; color: string; tolerance: number };
  chromaticAberration?: number;
  filmGrain?: number;
  rgbSplit?: number;
  lut?: string;
}

export interface ClipTransform {
  x: number; // canvas center offset X
  y: number; // canvas center offset Y
  scaleX: number; // 1 = 100%
  scaleY: number;
  rotation: number; // degrees
  cropLeft: number; // percentage 0-100
  cropRight: number;
  cropTop: number;
  cropBottom: number;
}

export interface Clip {
  id: string;
  trackId: string;
  name: string;
  src: string; // URL, data URL, or Blob URL
  mediaType: MediaType;
  startTime: number; // absolute seconds on timeline
  duration: number; // played duration in seconds
  offset: number; // trim offset from start of original source file
  sourceDuration?: number; // original source file total duration
  speed: number;
  volume: number;
  opacity: number;
  transform: ClipTransform;
  blendMode: BlendMode;
  filters: FilterConfig;
  keyframes: Keyframe[];
  textConfig?: TextConfig;
  audioConfig?: AudioConfig;
  transitionIn?: { type: TransitionType; duration: number };
  transitionOut?: { type: TransitionType; duration: number };
  thumbnail?: string;
  isReversed?: boolean;
  isFrozen?: boolean;
}

export interface Track {
  id: string;
  name: string;
  type: TrackType;
  isMuted: boolean;
  isLocked: boolean;
  isHidden: boolean;
  volume: number;
  clips: Clip[];
  color: string;
}

export interface TimelineMarker {
  id: string;
  time: number;
  label: string;
  color: string;
}

export interface Project {
  id: string;
  title: string;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  fps: FrameRate;
  duration: number; // calculated total duration
  tracks: Track[];
  markers: TimelineMarker[];
  version: number;
  createdAt: number;
  updatedAt: number;
  thumbnail?: string;
}

export interface StockAsset {
  id: string;
  title: string;
  category: string;
  type: MediaType;
  url: string;
  duration?: number;
  thumbnail: string;
  tags: string[];
}

export interface TemplatePreset {
  id: string;
  title: string;
  description: string;
  platform: 'YouTube' | 'TikTok' | 'Instagram' | 'Shorts' | 'Podcast' | 'Presentation' | 'Gaming' | 'Vlog';
  aspectRatio: AspectRatio;
  duration: number;
  thumbnailBg: string;
  tracks: Track[];
}

export interface ExportSettings {
  format: 'mp4' | 'webm' | 'gif' | 'wav';
  resolution: Resolution;
  fps: FrameRate;
  quality: 'low' | 'medium' | 'high' | 'lossless';
  filename: string;
}

export interface ExportProgress {
  isExporting: boolean;
  progress: number; // 0 to 100
  currentFrame: number;
  totalFrames: number;
  fps: number;
  estimatedTimeLeft: number;
  statusMessage: string;
  outputUrl?: string;
}
