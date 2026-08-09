import React from 'react';
import { Cloud, Cpu, HardDrive, Layers, Server, Sparkles, X } from 'lucide-react';

interface ServerSideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ServerSideModal: React.FC<ServerSideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-[#12141A] border border-white/15 rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">Server-Side Cloud Processing</h3>
              <span className="bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                COMING SOON (v2.0)
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Distributed Cloud Render Farm & Real-Time Collaboration Engine
            </p>
          </div>
        </div>

        {/* Current vs Future Comparison */}
        <div className="space-y-3 text-xs">
          <div className="bg-black/50 p-4 rounded-2xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-indigo-400 font-semibold">
              <span className="flex items-center gap-1.5">
                <Cpu className="w-4 h-4" /> Current Active Engine: Local Browser GPU
              </span>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
                ACTIVE
              </span>
            </div>
            <p className="text-gray-300 text-[11px] leading-relaxed">
              ForgeCut currently executes 100% of video rendering, audio mixing, filter shaders, and timeline export locally inside your browser GPU using WebAssembly and WebCodecs. This guarantees zero server upload delay and complete privacy.
            </p>
          </div>

          <div className="bg-gradient-to-r from-purple-900/20 to-indigo-900/20 p-4 rounded-2xl border border-purple-500/30 space-y-3">
            <div className="font-semibold text-purple-300 flex items-center gap-1.5">
              <Cloud className="w-4 h-4 text-purple-400" /> Planned Server-Side Features (v2.0)
            </div>

            <ul className="space-y-2 text-[11px] text-gray-300">
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Cloud Render Farm:</strong> Offload heavy 8K 120fps video rendering to cloud high-density GPU clusters.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Multi-User Realtime Collaboration:</strong> Edit timelines simultaneously with remote team members.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Cloud Project Sync:</strong> Access your video projects seamlessly across any device without transferring raw media files.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-1 flex justify-end">
          <button
            onClick={onClose}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-xl shadow-lg transition-all"
          >
            Got It, Back to Local Studio
          </button>
        </div>
      </div>
    </div>
  );
};
