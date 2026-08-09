import React, { useState } from 'react';
import {
  Clock,
  Cloud,
  Download,
  Film,
  HardDrive,
  HelpCircle,
  Layout,
  Mail,
  Plus,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { TEMPLATE_PRESETS } from '../../data/mockAssets';
import { AspectRatio } from '../../types';
import { SupportModal } from '../common/SupportModal';
import { ServerSideModal } from '../common/ServerSideModal';

interface DashboardViewProps {
  onOpenEditor: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenEditor }) => {
  const { createNewProject, loadTemplate, project } = useProject();

  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isServerModalOpen, setIsServerModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAspect, setNewAspect] = useState<AspectRatio>('16:9');

  const handleCreateProject = () => {
    createNewProject(newTitle || 'Untitled ForgeCut Project', newAspect);
    setIsNewProjectModalOpen(false);
    onOpenEditor();
  };

  return (
    <div className="min-h-screen bg-[#090B0E] text-white flex flex-col font-sans select-none">
      {/* Top Navbar */}
      <nav className="h-16 border-b border-white/10 px-6 sm:px-8 flex items-center justify-between bg-[#0D0F12]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Video className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-gray-200 to-indigo-300 bg-clip-text text-transparent">
              ForgeCut
            </span>
            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-mono px-2 py-0.5 rounded-full border border-indigo-500/30 w-fit">
              PRO STUDIO
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsServerModalOpen(true)}
            className="hidden md:flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs px-3 py-1.5 rounded-xl transition-all"
            title="Server-Side Cloud Features (Coming Soon)"
          >
            <Server className="w-3.5 h-3.5" />
            <span>Server Sync (Coming Soon)</span>
          </button>

          <button
            onClick={() => setIsSupportOpen(true)}
            className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs px-3 py-1.5 rounded-xl transition-all"
            title="Customer Support & Contact"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            <span>Support</span>
          </button>

          <button
            onClick={() => setIsNewProjectModalOpen(true)}
            className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </nav>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-8 space-y-10">
        {/* Hero Quick Create Banner */}
        <div className="relative rounded-3xl p-8 bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-pink-900/20 border border-white/10 overflow-hidden shadow-2xl flex items-center justify-between">
          <div className="space-y-3 max-w-xl z-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> High Speed GPU Video Engine
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Create Stunning Videos in Seconds
            </h1>
            <p className="text-sm text-gray-400 leading-relaxed">
              Multi-track timeline, WebCodecs rendering, AI auto-captions, 4K export, and zero render lag.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsNewProjectModalOpen(true)}
                className="bg-white text-black font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg hover:bg-gray-200 transition-all"
              >
                Start Blank Project
              </button>
              <button
                onClick={onOpenEditor}
                className="bg-white/10 hover:bg-white/15 text-white font-semibold text-xs px-5 py-2.5 rounded-xl border border-white/10 transition-all"
              >
                Open Current Project
              </button>
            </div>
          </div>

          <div className="hidden md:block relative z-10">
            <div className="w-64 h-40 rounded-2xl bg-black/60 border border-white/20 p-4 shadow-2xl backdrop-blur-xl flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-mono text-indigo-400">
                <span>PROJECT #1</span>
                <span>1080p 60FPS</span>
              </div>
              <div className="text-sm font-bold text-gray-100 truncate">{project.title}</div>
              <div className="text-[10px] text-gray-500 font-mono">
                Updated: {new Date(project.updatedAt).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>

        {/* Templates Gallery */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-100">Starter Templates</h2>
            <span className="text-xs text-indigo-400 cursor-pointer hover:underline">View All Presets</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TEMPLATE_PRESETS.map((tmpl) => (
              <div
                key={tmpl.id}
                onClick={() => {
                  loadTemplate(tmpl.id);
                  onOpenEditor();
                }}
                style={{ background: tmpl.thumbnailBg }}
                className="group relative p-5 rounded-2xl border border-white/20 cursor-pointer shadow-xl hover:scale-[1.02] transition-all overflow-hidden flex flex-col justify-between h-48"
              >
                <div>
                  <span className="text-[10px] font-bold text-white uppercase bg-black/40 px-2 py-0.5 rounded">
                    {tmpl.platform} • {tmpl.aspectRatio}
                  </span>
                  <div className="text-base font-bold text-white mt-2">{tmpl.title}</div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/20">
                  <span className="text-[10px] text-white/80 font-mono">{tmpl.duration}s Preset</span>
                  <span className="bg-white text-black font-bold text-[10px] px-3 py-1 rounded-lg">
                    Open Template
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-100">Recent Projects</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              onClick={onOpenEditor}
              className="bg-[#111318] hover:bg-[#161922] border border-white/10 hover:border-indigo-500/50 rounded-2xl p-4 cursor-pointer transition-all flex items-center gap-4 group"
            >
              <div className="w-20 aspect-video rounded-lg bg-black/60 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                <Film className="w-6 h-6" />
              </div>
              <div className="flex-1 truncate">
                <div className="text-sm font-semibold text-gray-200 truncate">{project.title}</div>
                <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                  {project.aspectRatio} • {project.resolution} • {project.duration.toFixed(0)}s
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-6 px-8 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0B0D11]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>ForgeCut Pro Studio • Owned & Operated by <a href="https://theglobalnexus.netlify.app" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline font-semibold">The Global Nexus</a></span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <button onClick={() => setIsServerModalOpen(true)} className="hover:text-gray-300 transition-colors">
            Server Sync (v2.0)
          </button>
          <span>•</span>
          <button onClick={() => setIsSupportOpen(true)} className="hover:text-gray-300 transition-colors">
            Contact Support (teamTGNindia@gmail.com)
          </button>
        </div>
      </footer>

      {/* Support & Help Modal */}
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} />

      {/* Server Side Coming Soon Modal */}
      <ServerSideModal isOpen={isServerModalOpen} onClose={() => setIsServerModalOpen(false)} />

      {/* New Project Modal */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-[#12141A] border border-white/15 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Create New Video Project</h3>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300">Project Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Summer Vlog Edit 2026..."
                className="w-full bg-black/50 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-gray-500 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300">Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { ratio: '16:9', label: '16:9 Widescreen (YouTube)' },
                  { ratio: '9:16', label: '9:16 Vertical (TikTok/Shorts)' },
                  { ratio: '1:1', label: '1:1 Square (Instagram)' },
                  { ratio: '4:5', label: '4:5 Portrait' },
                ].map((item) => (
                  <button
                    key={item.ratio}
                    type="button"
                    onClick={() => setNewAspect(item.ratio as AspectRatio)}
                    className={`p-3 rounded-xl border text-xs text-left transition-all ${
                      newAspect === item.ratio
                        ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500'
                        : 'bg-black/40 text-gray-400 border-white/10 hover:bg-white/5'
                    }`}
                  >
                    <div className="font-bold">{item.ratio}</div>
                    <div className="text-[10px] text-gray-500 mt-0.5">{item.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsNewProjectModalOpen(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-semibold text-xs py-3 rounded-xl border border-white/10 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProject}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold text-xs py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition-all"
              >
                Create & Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
