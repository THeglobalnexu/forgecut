import React from 'react';
import { Loader2, Sparkles, Video } from 'lucide-react';

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  subMessage?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  message = 'Loading Studio Canvas...',
  subMessage = 'Warming up GPU WebCodecs & Canvas Shader Engine',
}) => {
  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 bg-[#090B0E]/95 backdrop-blur-xl z-50 flex flex-col items-center justify-center p-6 text-white select-none animate-fadeIn">
      <div className="relative mb-6">
        {/* Glow pulse background */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur-xl opacity-60 animate-pulse" />
        
        <div className="relative w-20 h-20 bg-[#12141A] border border-white/20 rounded-2xl flex items-center justify-center shadow-2xl">
          <Video className="w-10 h-10 text-indigo-400 animate-bounce" />
        </div>
      </div>

      <div className="text-center space-y-2 max-w-sm">
        <h3 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-purple-300 bg-clip-text text-transparent">
          {message}
        </h3>
        <p className="text-xs text-gray-400 font-mono leading-relaxed">
          {subMessage}
        </p>
      </div>

      <div className="mt-8 flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10 text-xs font-mono text-indigo-300">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
        <span>ForgeCut Pro Studio • The Global Nexus</span>
      </div>
    </div>
  );
};
