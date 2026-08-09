import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  UploadCloud,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { videoEngine } from '../../engine/VideoEngine';
import { audioEngine } from '../../engine/AudioEngine';

export const CenterPreview: React.FC = () => {
  const {
    project,
    currentTime,
    isPlaying,
    togglePlay,
    setCurrentTime,
    showSafeArea,
    showGrid,
    selectedClipId,
  } = useProject();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Format timecode (e.g. 00:01:23:14)
  const formatTimecode = (seconds: number, fps: number = 30) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * fps);
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(mins)}:${pad(secs)}:${pad(frames)}`;
  };

  // Continuous frame render on currentTime change
  useEffect(() => {
    if (canvasRef.current) {
      videoEngine.renderFrame(canvasRef.current, project, currentTime, {
        showSafeArea,
        showGrid,
        selectedClipId,
      });
    }
  }, [currentTime, project, showSafeArea, showGrid, selectedClipId]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch((err) => console.error(err));
      setIsFullscreen(false);
    }
  };

  const handleMuteToggle = () => {
    const newMute = !isMuted;
    setIsMuted(newMute);
    audioEngine.setMute(newMute);
  };

  return (
    <main className="flex-1 bg-[#090B0E] flex flex-col justify-between items-center p-4 relative overflow-hidden select-none">
      {/* Top Bar Indicators */}
      <div className="w-full flex items-center justify-between text-xs text-gray-400 px-2 z-10">
        <div className="flex items-center gap-3">
          <span className="font-mono bg-black/60 px-2.5 py-1 rounded-md border border-white/10 text-white font-semibold">
            {formatTimecode(currentTime, project.fps)} / {formatTimecode(project.duration, project.fps)}
          </span>
          <span className="text-[11px] text-gray-500 uppercase font-mono">
            {project.aspectRatio} • {project.resolution} • {project.fps} FPS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMuteToggle}
            className="p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white transition-colors"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-white/10 rounded text-gray-300 hover:text-white transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport Stage */}
      <div
        ref={containerRef}
        className="flex-1 w-full flex items-center justify-center relative p-2 my-2 min-h-0"
      >
        <div className="relative shadow-2xl rounded-lg overflow-hidden border border-white/10 bg-black max-h-full max-w-full flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className="object-contain max-h-[calc(100vh-16rem)] max-w-full block shadow-2xl"
          />

          {project.tracks.reduce((acc, t) => acc + t.clips.length, 0) === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-black/80 backdrop-blur-sm z-10">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3 border border-indigo-500/30">
                <UploadCloud className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-gray-200">Stage is Empty</div>
              <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">
                Drag & drop your video, image, or audio files into the Left Media panel to start editing.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Playback Controls Bar */}
      <div className="bg-[#12141A]/90 border border-white/10 rounded-2xl px-6 py-2.5 flex items-center gap-6 shadow-2xl backdrop-blur-md z-10">
        {/* Step 1 frame back */}
        <button
          onClick={() => setCurrentTime(Math.max(0, currentTime - 1 / project.fps))}
          className="text-gray-400 hover:text-white p-1.5 transition-colors"
          title="Frame Back (Left Arrow)"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        {/* Play/Pause Main CTA */}
        <button
          onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 transition-all active:scale-90"
          title="Play / Pause (Space)"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
        </button>

        {/* Step 1 frame forward */}
        <button
          onClick={() => setCurrentTime(Math.min(project.duration, currentTime + 1 / project.fps))}
          className="text-gray-400 hover:text-white p-1.5 transition-colors"
          title="Frame Forward (Right Arrow)"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-white/10" />

        {/* Reset Playhead */}
        <button
          onClick={() => setCurrentTime(0)}
          className="text-gray-400 hover:text-white p-1.5 transition-colors"
          title="Reset Playhead"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </main>
  );
};
