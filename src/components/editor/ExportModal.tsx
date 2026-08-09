import React, { useState } from 'react';
import { Download, Film, Loader2, Sparkles, X } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { exporter } from '../../engine/Exporter';
import { ExportProgress, ExportSettings, FrameRate, Resolution } from '../../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const { project } = useProject();

  const [settings, setSettings] = useState<ExportSettings>({
    format: 'webm',
    resolution: project.resolution,
    fps: project.fps,
    quality: 'high',
    filename: `${project.title.toLowerCase().replace(/\s+/g, '_')}_export`,
  });

  const [progress, setProgress] = useState<ExportProgress>({
    isExporting: false,
    progress: 0,
    currentFrame: 0,
    totalFrames: 0,
    fps: 0,
    estimatedTimeLeft: 0,
    statusMessage: '',
  });

  if (!isOpen) return null;

  const handleStartExport = async () => {
    try {
      await exporter.exportProject(project, settings, (p) => setProgress(p));
    } catch (e: any) {
      console.error(e);
      setProgress((prev) => ({
        ...prev,
        isExporting: false,
        statusMessage: `Export failed: ${e.message || 'Unknown error'}`,
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-[#12141A] border border-white/15 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Film className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Export Video Project</h3>
            <p className="text-xs text-gray-400">
              High-performance browser GPU rendering. Instant local download.
            </p>
          </div>
        </div>

        {/* Settings Form */}
        {!progress.isExporting && !progress.outputUrl && (
          <div className="space-y-4 text-xs">
            {/* Format Selection */}
            <div className="space-y-1.5">
              <label className="font-semibold text-gray-300">Container Format</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { fmt: 'webm', label: 'WebM Video' },
                  { fmt: 'mp4', label: 'MP4 Video' },
                  { fmt: 'gif', label: 'Animated GIF' },
                ].map((item) => (
                  <button
                    key={item.fmt}
                    onClick={() => setSettings({ ...settings, format: item.fmt as any })}
                    className={`p-2.5 rounded-xl border font-medium text-center transition-all ${
                      settings.format === item.fmt
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-black/40 text-gray-400 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution */}
            <div className="space-y-1.5">
              <label className="font-semibold text-gray-300">Resolution</label>
              <div className="grid grid-cols-4 gap-2">
                {(['720p', '1080p', '1440p', '4K'] as Resolution[]).map((res) => (
                  <button
                    key={res}
                    onClick={() => setSettings({ ...settings, resolution: res })}
                    className={`p-2 rounded-xl border text-center font-medium transition-all ${
                      settings.resolution === res
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-black/40 text-gray-400 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>

            {/* Frame Rate */}
            <div className="space-y-1.5">
              <label className="font-semibold text-gray-300">Frame Rate</label>
              <div className="grid grid-cols-3 gap-2">
                {([24, 30, 60] as FrameRate[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setSettings({ ...settings, fps: f })}
                    className={`p-2 rounded-xl border text-center font-medium transition-all ${
                      settings.fps === f
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-black/40 text-gray-400 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {f} FPS
                  </button>
                ))}
              </div>
            </div>

            {/* Quality */}
            <div className="space-y-1.5">
              <label className="font-semibold text-gray-300">Bitrate Quality</label>
              <div className="grid grid-cols-4 gap-2">
                {['low', 'medium', 'high', 'lossless'].map((q) => (
                  <button
                    key={q}
                    onClick={() => setSettings({ ...settings, quality: q as any })}
                    className={`p-2 rounded-xl border text-center capitalize font-medium transition-all ${
                      settings.quality === q
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-black/40 text-gray-400 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartExport}
              className="w-full mt-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-semibold py-3 rounded-2xl shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" /> Start Rendering Video
            </button>
          </div>
        )}

        {/* Rendering Progress View */}
        {progress.isExporting && (
          <div className="space-y-5 text-center py-4">
            <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mx-auto" />
            <div>
              <div className="text-lg font-bold text-white mb-1">{progress.progress}% Rendered</div>
              <p className="text-xs text-gray-400">{progress.statusMessage}</p>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-black/60 rounded-full h-3 overflow-hidden border border-white/10">
              <div
                className="bg-gradient-to-r from-indigo-500 to-pink-500 h-full transition-all duration-150"
                style={{ width: `${progress.progress}%` }}
              />
            </div>

            <div className="flex justify-between text-xs text-gray-500 font-mono">
              <span>
                Frame: {progress.currentFrame} / {progress.totalFrames}
              </span>
              <span>EST: {progress.estimatedTimeLeft}s remaining</span>
            </div>
          </div>
        )}

        {/* Finished Render View */}
        {progress.outputUrl && !progress.isExporting && (
          <div className="space-y-5 text-center py-2">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <Download className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-lg font-bold text-white">Render Successful!</h4>
              <p className="text-xs text-gray-400 mt-1">Your video file is generated and ready.</p>
            </div>

            <a
              href={progress.outputUrl}
              download={`${settings.filename}.${settings.format}`}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-2xl shadow-xl shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all block"
            >
              <Download className="w-4 h-4" /> Download Rendered Video
            </a>
          </div>
        )}
      </div>
    </div>
  );
};
