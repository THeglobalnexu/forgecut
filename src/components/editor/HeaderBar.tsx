import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Download,
  Grid,
  HelpCircle,
  Layout,
  Play,
  Redo2,
  Save,
  Server,
  ShieldAlert,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { AspectRatio, Resolution } from '../../types';
import { SupportModal } from '../common/SupportModal';
import { ServerSideModal } from '../common/ServerSideModal';

interface HeaderBarProps {
  onBackToDashboard: () => void;
  onOpenExport: () => void;
  onOpenShortcuts: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  onBackToDashboard,
  onOpenExport,
  onOpenShortcuts,
}) => {
  const {
    project,
    updateProjectTitle,
    updateProjectAspect,
    updateProjectResolution,
    undo,
    redo,
    canUndo,
    canRedo,
    showSafeArea,
    setShowSafeArea,
    showGrid,
    setShowGrid,
  } = useProject();

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(project.title);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isServerModalOpen, setIsServerModalOpen] = useState(false);

  const handleTitleSubmit = () => {
    setIsEditingTitle(false);
    if (titleInput.trim()) {
      updateProjectTitle(titleInput.trim());
    } else {
      setTitleInput(project.title);
    }
  };

  return (
    <header className="h-14 bg-[#0D0F12]/90 border-b border-white/10 px-4 flex items-center justify-between backdrop-blur-md z-30">
      {/* Left: Back & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBackToDashboard}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all flex items-center gap-2 text-xs font-medium border border-white/5"
          title="Return to Dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Dashboard</span>
        </button>

        <div className="h-4 w-[1px] bg-white/10 mx-1" />

        {/* Project Title Editor */}
        {isEditingTitle ? (
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
            autoFocus
            className="bg-black/50 text-white font-semibold text-sm px-2 py-1 rounded border border-indigo-500/50 outline-none w-48 sm:w-64"
          />
        ) : (
          <button
            onClick={() => {
              setTitleInput(project.title);
              setIsEditingTitle(true);
            }}
            className="text-white font-semibold text-sm hover:bg-white/5 px-2 py-1 rounded transition-colors flex items-center gap-2 group"
          >
            <span>{project.title}</span>
            <span className="text-[10px] text-gray-500 group-hover:text-indigo-400 font-mono">
              (Edit)
            </span>
          </button>
        )}

        <div className="hidden lg:flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono">
          <Save className="w-3 h-3" /> Auto-saved
        </div>
      </div>

      {/* Center: Aspect Ratio & Resolution Controls */}
      <div className="flex items-center gap-2 bg-black/40 p-1 rounded-lg border border-white/10">
        {/* Aspect Ratio */}
        <div className="relative group">
          <select
            value={project.aspectRatio}
            onChange={(e) => updateProjectAspect(e.target.value as AspectRatio)}
            className="bg-transparent text-xs text-gray-200 font-medium px-2 py-1 outline-none cursor-pointer appearance-none pr-6 hover:text-white"
          >
            <option value="16:9" className="bg-[#12141A]">16:9 Landscape</option>
            <option value="9:16" className="bg-[#12141A]">9:16 Shorts/TikTok</option>
            <option value="1:1" className="bg-[#12141A]">1:1 Square</option>
            <option value="4:5" className="bg-[#12141A]">4:5 Instagram</option>
            <option value="21:9" className="bg-[#12141A]">21:9 Ultrawide</option>
          </select>
          <ChevronDown className="w-3 h-3 text-gray-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="h-3 w-[1px] bg-white/10" />

        {/* Resolution */}
        <div className="relative group">
          <select
            value={project.resolution}
            onChange={(e) => updateProjectResolution(e.target.value as Resolution)}
            className="bg-transparent text-xs text-gray-200 font-medium px-2 py-1 outline-none cursor-pointer appearance-none pr-6 hover:text-white"
          >
            <option value="720p" className="bg-[#12141A]">720p HD</option>
            <option value="1080p" className="bg-[#12141A]">1080p Full HD</option>
            <option value="1440p" className="bg-[#12141A]">1440p 2K</option>
            <option value="4K" className="bg-[#12141A]">4K Ultra HD</option>
          </select>
          <ChevronDown className="w-3 h-3 text-gray-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Right: Actions (Undo/Redo, Grid/Safe Area, Shortcuts, Export) */}
      <div className="flex items-center gap-2">
        <div className="flex items-center bg-white/5 rounded-lg border border-white/5 p-0.5">
          <button
            onClick={undo}
            disabled={!canUndo}
            className={`p-1.5 rounded transition-all ${
              canUndo ? 'text-gray-300 hover:text-white hover:bg-white/10' : 'text-gray-600 cursor-not-allowed'
            }`}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className={`p-1.5 rounded transition-all ${
              canRedo ? 'text-gray-300 hover:text-white hover:bg-white/10' : 'text-gray-600 cursor-not-allowed'
            }`}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="h-4 w-[1px] bg-white/10 mx-0.5 hidden sm:block" />

        {/* Safe Area & Grid Toggles */}
        <div className="hidden sm:flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/5">
          <button
            onClick={() => setShowSafeArea(!showSafeArea)}
            className={`p-1.5 rounded text-xs transition-all flex items-center gap-1 ${
              showSafeArea ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
            title="Toggle Safe Area Title/Action Guides"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`p-1.5 rounded text-xs transition-all flex items-center gap-1 ${
              showGrid ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
            title="Toggle Grid Guidelines"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => setIsServerModalOpen(true)}
          className="hidden md:flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-medium px-2.5 py-1 rounded-lg transition-all"
          title="Server-Side Cloud Features (Coming Soon)"
        >
          <Server className="w-3 h-3" />
          <span>Server Sync (v2.0)</span>
        </button>

        <button
          onClick={() => setIsSupportOpen(true)}
          className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          title="Customer Support & Contact"
        >
          <HelpCircle className="w-4 h-4 text-indigo-400" />
        </button>

        {/* Render & Export CTA */}
        <button
          onClick={onOpenExport}
          className="ml-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>Export Video</span>
        </button>

        {/* Support Modal */}
        <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />

        {/* Server Side Coming Soon Modal */}
        <ServerSideModal isOpen={isServerModalOpen} onClose={() => setIsServerModalOpen(false)} />
      </div>
    </header>
  );
};
