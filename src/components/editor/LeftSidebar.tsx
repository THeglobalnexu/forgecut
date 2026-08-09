import React, { useState } from 'react';
import {
  AudioWaveform,
  Bot,
  Film,
  FolderPlus,
  Grid,
  Image as ImageIcon,
  Layers,
  Mic,
  Music,
  Plus,
  Sparkles,
  Type,
  UploadCloud,
  Wand2,
  Zap,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { STOCK_AUDIOS, STOCK_VIDEOS, TEMPLATE_PRESETS } from '../../data/mockAssets';
import { audioEngine } from '../../engine/AudioEngine';

interface LeftSidebarProps {
  onOpenVoiceRecorder: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ onOpenVoiceRecorder }) => {
  const {
    activeLeftTab,
    setActiveLeftTab,
    addClipToTrack,
    addTrack,
    project,
    loadTemplate,
  } = useProject();

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiScriptResult, setAiScriptResult] = useState<any[] | null>(null);
  const [aiCaptionsInput, setAiCaptionsInput] = useState('');
  const [userUploadedAssets, setUserUploadedAssets] = useState<any[]>([]);

  // Tab definitions
  const tabs = [
    { id: 'media', label: 'Media', icon: Film },
    { id: 'templates', label: 'Templates', icon: LayoutGridIcon },
    { id: 'audio', label: 'Audio', icon: Music },
    { id: 'effects', label: 'Effects', icon: Sparkles },
    { id: 'transitions', label: 'Transitions', icon: Zap },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'ai', label: 'AI Tools', icon: Bot },
  ];

  function LayoutGridIcon(props: any) {
    return <Grid {...props} />;
  }

  // Handle local file drag and drop upload
  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const isAudio = file.type.startsWith('audio');
      const isVideo = file.type.startsWith('video');
      const isImage = file.type.startsWith('image');

      const newAsset = {
        id: `user-${Date.now()}-${Math.random()}`,
        name: file.name,
        url,
        type: isAudio ? 'audio' : isImage ? 'image' : 'video',
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
      };

      setUserUploadedAssets((prev) => [newAsset, ...prev]);
    });
  };

  // Trigger Gemini AI Script Generation
  const handleGenerateAiScript = async () => {
    if (!aiPrompt.trim()) return;
    setAiGenerating(true);
    try {
      const res = await fetch('/api/ai/script-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiPrompt,
          platform: project.aspectRatio === '9:16' ? 'TikTok' : 'YouTube',
          duration: '30 seconds',
        }),
      });
      const data = await res.json();
      if (data.success && data.script) {
        setAiScriptResult(data.script);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiGenerating(false);
    }
  };

  // Trigger Gemini AI Auto Captions
  const handleGenerateAutoCaptions = async () => {
    if (!aiCaptionsInput.trim()) return;
    setAiGenerating(true);
    try {
      const res = await fetch('/api/ai/auto-captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: aiCaptionsInput }),
      });
      const data = await res.json();
      if (data.success && data.captions) {
        // Find or create Text Track
        let textTrack = project.tracks.find((t) => t.type === 'text');
        if (!textTrack) {
          addTrack('text');
          textTrack = project.tracks[0];
        }
        data.captions.forEach((cap: any) => {
          addClipToTrack(textTrack!.id, {
            name: `Caption: ${cap.text}`,
            mediaType: 'text',
            startTime: cap.startTime,
            duration: cap.duration,
            textConfig: {
              content: cap.text,
              fontFamily: 'Inter',
              fontSize: 38,
              fillColor: '#FFEB3B',
              strokeColor: '#000000',
              strokeWidth: 4,
              shadowColor: 'rgba(0,0,0,0.8)',
              shadowBlur: 8,
              animation: 'bounce',
            },
          });
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiGenerating(false);
    }
  };

  return (
    <aside className="w-80 bg-[#111318] border-r border-white/10 flex flex-col h-[calc(100vh-3.5rem)] select-none">
      {/* Top Tabs Header */}
      <div className="flex items-center overflow-x-auto no-scrollbar border-b border-white/10 p-1.5 bg-[#0D0F12]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeLeftTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveLeftTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel Content */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-5">
        {/* MEDIA TAB */}
        {activeLeftTab === 'media' && (
          <div className="space-y-4">
            {/* Drag & Drop Upload Zone */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files);
              }}
              className="border-2 border-dashed border-white/15 hover:border-indigo-500/60 bg-white/[0.02] hover:bg-indigo-500/5 rounded-xl p-5 text-center transition-all cursor-pointer group"
            >
              <input
                type="file"
                multiple
                accept="video/*,audio/*,image/*"
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
                id="file-upload-input"
              />
              <label htmlFor="file-upload-input" className="cursor-pointer space-y-2 block">
                <UploadCloud className="w-8 h-8 text-indigo-400 mx-auto group-hover:scale-110 transition-transform" />
                <div className="text-xs font-semibold text-gray-200">
                  Drop video, audio, or images here
                </div>
                <div className="text-[10px] text-gray-500">
                  Supports MP4, MOV, WEBM, MP3, PNG, JPG (4K Ready)
                </div>
              </label>
            </div>

            {/* User Uploaded Assets */}
            {userUploadedAssets.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-gray-300 mb-2 flex items-center justify-between">
                  <span>My Imports ({userUploadedAssets.length})</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {userUploadedAssets.map((asset) => (
                    <div
                      key={asset.id}
                      onClick={() => {
                        const targetTrack = project.tracks.find(
                          (t) => t.type === (asset.type === 'audio' ? 'audio' : 'video')
                        ) || project.tracks[0];
                        addClipToTrack(targetTrack.id, {
                          name: asset.name,
                          src: asset.url,
                          mediaType: asset.type,
                          duration: 8,
                        });
                      }}
                      className="group relative bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-2 cursor-pointer transition-all"
                    >
                      <div className="aspect-video bg-black/60 rounded flex items-center justify-center overflow-hidden mb-1.5">
                        {asset.type === 'image' ? (
                          <img src={asset.url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Film className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform" />
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-gray-200 truncate">{asset.name}</div>
                      <div className="text-[9px] text-gray-400">{asset.size}</div>
                      <div className="absolute top-1 right-1 bg-indigo-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <Plus className="w-3 h-3" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Media Library */}
            <div>
              <div className="text-xs font-semibold text-gray-300 mb-2 flex items-center justify-between">
                <span>4K Stock Footage</span>
                <span className="text-[10px] text-indigo-400">Royalty Free</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STOCK_VIDEOS.map((stock) => (
                  <div
                    key={stock.id}
                    onClick={() => {
                      const videoTrack = project.tracks.find((t) => t.type === 'video') || project.tracks[0];
                      addClipToTrack(videoTrack.id, {
                        name: stock.title,
                        src: stock.url,
                        mediaType: 'video',
                        duration: stock.duration,
                      });
                    }}
                    className="group relative bg-[#181B22] border border-white/10 hover:border-indigo-500/50 rounded-lg overflow-hidden cursor-pointer transition-all hover:scale-[1.02]"
                  >
                    <img src={stock.thumbnail} alt="" className="w-full aspect-video object-cover" />
                    <div className="p-1.5">
                      <div className="text-[10px] font-medium text-gray-200 truncate">{stock.title}</div>
                      <div className="text-[9px] text-gray-500">{stock.duration}s • {stock.category}</div>
                    </div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <div className="bg-indigo-600 text-white font-semibold text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shadow-lg">
                        <Plus className="w-3 h-3" /> Add Clip
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATES TAB */}
        {activeLeftTab === 'templates' && (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-gray-300">Creator Templates</div>
            <div className="space-y-2.5">
              {TEMPLATE_PRESETS.map((tmpl) => (
                <div
                  key={tmpl.id}
                  onClick={() => loadTemplate(tmpl.id)}
                  style={{ background: tmpl.thumbnailBg }}
                  className="group relative p-4 rounded-xl border border-white/20 cursor-pointer shadow-lg hover:brightness-110 transition-all"
                >
                  <div className="text-xs font-bold text-white uppercase tracking-wider mb-1">
                    {tmpl.platform} • {tmpl.aspectRatio}
                  </div>
                  <div className="text-sm font-semibold text-white">{tmpl.title}</div>
                  <div className="text-[11px] text-white/80 line-clamp-2 mt-1">{tmpl.description}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] bg-black/40 text-white px-2 py-0.5 rounded font-mono">
                      {tmpl.duration}s Timeline
                    </span>
                    <button className="bg-white text-black font-semibold text-[10px] px-3 py-1 rounded-md opacity-90 group-hover:opacity-100 transition-all">
                      Use Preset
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AUDIO TAB */}
        {activeLeftTab === 'audio' && (
          <div className="space-y-4">
            <button
              onClick={onOpenVoiceRecorder}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold text-xs py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
            >
              <Mic className="w-4 h-4" /> Record Voiceover
            </button>

            <div className="text-xs font-semibold text-gray-300">Soundtracks & SFX</div>
            <div className="space-y-2">
              {STOCK_AUDIOS.map((audio) => (
                <div
                  key={audio.id}
                  className="bg-[#181B22] border border-white/10 hover:border-emerald-500/40 p-2.5 rounded-xl flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => audioEngine.playClip(audio.url, 0.8)}
                      className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all"
                      title="Preview SFX"
                    >
                      <AudioWaveform className="w-4 h-4" />
                    </button>
                    <div>
                      <div className="text-xs font-medium text-gray-200">{audio.title}</div>
                      <div className="text-[10px] text-gray-500">{audio.category} • {audio.duration}s</div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const audioTrack = project.tracks.find((t) => t.type === 'audio') || project.tracks[0];
                      addClipToTrack(audioTrack.id, {
                        name: audio.title,
                        src: audio.url,
                        mediaType: 'audio',
                        duration: audio.duration,
                      });
                    }}
                    className="p-1.5 bg-white/10 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                    title="Add to timeline"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EFFECTS & FILTERS TAB */}
        {activeLeftTab === 'effects' && (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-gray-300">Color Grading & Filters</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: 'Cyberpunk Neon', filter: { saturate: 1.8, contrast: 1.4, brightness: 1.1 } },
                { name: 'Cinematic Movie', filter: { contrast: 1.3, vignette: 0.4, saturate: 1.1 } },
                { name: 'Vintage 90s', filter: { blur: 0.5, contrast: 0.9, saturate: 0.8 } },
                { name: 'Black & White', filter: { saturate: 0, contrast: 1.5 } },
                { name: 'Vibrant Glow', filter: { brightness: 1.2, saturate: 1.6 } },
                { name: 'Green Screen Key', filter: { greenScreen: { active: true, color: '#00FF00', tolerance: 0.3 } } },
              ].map((preset, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    const videoTrack = project.tracks.find((t) => t.type === 'video');
                    if (videoTrack && videoTrack.clips.length > 0) {
                      const targetClip = videoTrack.clips[0];
                      // apply filter to active clip
                      addClipToTrack(videoTrack.id, {
                        ...targetClip,
                        id: `clip-${Date.now()}`,
                        filters: { ...targetClip.filters, ...preset.filter },
                      });
                    }
                  }}
                  className="bg-[#181B22] border border-white/10 hover:border-purple-500/50 p-3 rounded-xl cursor-pointer hover:bg-purple-500/10 transition-all text-center"
                >
                  <Sparkles className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                  <div className="text-xs font-medium text-gray-200">{preset.name}</div>
                  <div className="text-[9px] text-gray-500 mt-0.5">Click to Apply</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRANSITIONS TAB */}
        {activeLeftTab === 'transitions' && (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-gray-300">3D & Motion Transitions</div>
            <div className="grid grid-cols-2 gap-2">
              {['fade', 'slide', 'zoom', 'glitch', 'flash', 'spin', 'whip', 'ripple'].map((tType) => (
                <div
                  key={tType}
                  onClick={() => {
                    const videoTrack = project.tracks.find((t) => t.type === 'video');
                    if (videoTrack && videoTrack.clips.length > 0) {
                      const firstClip = videoTrack.clips[0];
                      firstClip.transitionOut = { type: tType as any, duration: 0.8 };
                    }
                  }}
                  className="bg-[#181B22] border border-white/10 hover:border-indigo-500/50 p-2.5 rounded-xl cursor-pointer hover:bg-indigo-500/10 transition-all flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-medium text-gray-200 capitalize">{tType}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TEXT TAB */}
        {activeLeftTab === 'text' && (
          <div className="space-y-3">
            <div className="text-xs font-semibold text-gray-300">Typography Presets</div>
            <div className="space-y-2">
              {[
                { title: 'Cyber Glow Heading', size: 56, fill: '#00F2FE', glow: '#00F2FE', anim: 'bounce' },
                { title: 'Lower Third Subtitle', size: 36, fill: '#FFFFFF', stroke: '#000', anim: 'slide' },
                { title: 'Typewriter Quote', size: 40, fill: '#F59E0B', anim: 'typewriter' },
                { title: '3D Punchy Caption', size: 64, fill: '#EC4899', stroke: '#000', anim: '3d' },
              ].map((style, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const textTrack = project.tracks.find((t) => t.type === 'text') || project.tracks[0];
                    addClipToTrack(textTrack.id, {
                      name: style.title,
                      mediaType: 'text',
                      duration: 5,
                      textConfig: {
                        content: style.title.toUpperCase(),
                        fontFamily: 'Inter',
                        fontSize: style.size,
                        fillColor: style.fill,
                        strokeColor: style.stroke,
                        strokeWidth: style.stroke ? 4 : 0,
                        glowColor: style.glow,
                        animation: style.anim as any,
                      },
                    });
                  }}
                  className="w-full bg-[#181B22] border border-white/10 hover:border-indigo-500/50 p-3 rounded-xl text-left transition-all hover:scale-[1.01]"
                >
                  <div className="text-xs font-bold text-gray-200">{style.title}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">Animation: {style.anim}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI TOOLS TAB */}
        {activeLeftTab === 'ai' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 p-3 rounded-xl">
              <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs mb-1">
                <Wand2 className="w-4 h-4 text-indigo-400" /> Powered by Gemini AI
              </div>
              <p className="text-[11px] text-gray-300">
                Generate video scripts, auto captions, AI voiceovers, and highlight cut breakdowns.
              </p>
            </div>

            {/* Script Generator */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300">AI Script Generator</label>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. 5 Tech gadgets that feel like magic in 2026..."
                className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-gray-500 outline-none focus:border-indigo-500 h-20"
              />
              <button
                onClick={handleGenerateAiScript}
                disabled={aiGenerating}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 rounded-lg flex items-center justify-center gap-2"
              >
                {aiGenerating ? 'Generating Script...' : 'Generate Full Video Script'}
              </button>
            </div>

            {/* Generated Script Display */}
            {aiScriptResult && (
              <div className="bg-black/60 p-3 rounded-xl border border-white/10 space-y-2 text-xs">
                <div className="font-semibold text-indigo-400">Scene Breakdown</div>
                {aiScriptResult.map((scene, idx) => (
                  <div key={idx} className="border-b border-white/5 pb-2 text-[11px]">
                    <div className="font-medium text-gray-200">
                      Scene {scene.sceneNumber}: {scene.visual}
                    </div>
                    <div className="text-gray-400 mt-0.5">"{scene.narration}"</div>
                  </div>
                ))}
              </div>
            )}

            {/* Auto Caption Generator */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-xs font-semibold text-gray-300">AI Auto Caption Generator</label>
              <textarea
                value={aiCaptionsInput}
                onChange={(e) => setAiCaptionsInput(e.target.value)}
                placeholder="Paste audio script or speech to generate timed captions..."
                className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-xs text-white placeholder-gray-500 outline-none focus:border-indigo-500 h-20"
              />
              <button
                onClick={handleGenerateAutoCaptions}
                disabled={aiGenerating}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs py-2 rounded-lg flex items-center justify-center gap-2"
              >
                {aiGenerating ? 'Generating Captions...' : 'Generate Auto Captions'}
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
