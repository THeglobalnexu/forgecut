import React from 'react';
import {
  Activity,
  AudioWaveform,
  Check,
  Crop,
  Diamond as KeyframeIcon,
  Layers,
  Maximize,
  Move,
  Palette,
  RotateCw,
  Sliders,
  SlidersHorizontal,
  Sparkles,
  Type,
  Volume2,
  Zap,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { BlendMode, KeyframeProperty } from '../../types';

export const RightInspector: React.FC = () => {
  const {
    selectedClip,
    updateClip,
    deleteClip,
    duplicateSelectedClip,
    activeRightTab,
    setActiveRightTab,
    addKeyframeToClip,
  } = useProject();

  if (!selectedClip) {
    return (
      <aside className="w-80 bg-[#111318] border-l border-white/10 p-6 flex flex-col items-center justify-center text-center text-gray-500 select-none">
        <Layers className="w-10 h-10 mb-3 text-gray-600" />
        <div className="text-sm font-semibold text-gray-300">No Clip Selected</div>
        <p className="text-xs text-gray-500 mt-1 max-w-[200px]">
          Click any clip in the timeline or preview stage to edit properties, filters, and animations.
        </p>
      </aside>
    );
  }

  const handleTransformChange = (key: string, val: number) => {
    updateClip(selectedClip.id, {
      transform: {
        ...selectedClip.transform,
        [key]: val,
      },
    });
  };

  const handleFilterChange = (key: string, val: number) => {
    updateClip(selectedClip.id, {
      filters: {
        ...selectedClip.filters,
        [key]: val,
      },
    });
  };

  const handleTextConfigChange = (key: string, val: any) => {
    if (!selectedClip.textConfig) return;
    updateClip(selectedClip.id, {
      textConfig: {
        ...selectedClip.textConfig,
        [key]: val,
      },
    });
  };

  const rightTabs = [
    { id: 'transform', label: 'Transform', icon: Move },
    { id: 'filters', label: 'Filters', icon: Palette },
    { id: 'speed', label: 'Speed', icon: Zap },
    { id: 'audio', label: 'Audio', icon: Volume2 },
    { id: 'keyframes', label: 'Keyframes', icon: KeyframeIcon },
  ];

  return (
    <aside className="w-80 bg-[#111318] border-l border-white/10 flex flex-col h-[calc(100vh-3.5rem)] select-none">
      {/* Header Info */}
      <div className="p-3.5 border-b border-white/10 bg-[#0D0F12] flex items-center justify-between">
        <div className="truncate pr-2">
          <div className="text-xs font-bold text-gray-100 truncate">{selectedClip.name}</div>
          <div className="text-[10px] text-gray-500 uppercase font-mono mt-0.5">
            Type: {selectedClip.mediaType} • {selectedClip.duration.toFixed(1)}s
          </div>
        </div>
        <button
          onClick={duplicateSelectedClip}
          className="bg-white/5 hover:bg-white/10 text-xs px-2.5 py-1 rounded text-gray-300 hover:text-white transition-colors"
        >
          Duplicate
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center overflow-x-auto no-scrollbar border-b border-white/10 p-1.5 bg-[#0D0F12]">
        {rightTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRightTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-5 text-xs">
        {/* TRANSFORM TAB */}
        {activeRightTab === 'transform' && (
          <div className="space-y-4">
            {/* Position X / Y */}
            <div className="space-y-2">
              <div className="font-semibold text-gray-300 flex items-center justify-between">
                <span>Position Offset</span>
                <span className="text-[10px] text-gray-500 font-mono">
                  X: {Math.round(selectedClip.transform.x)}px | Y: {Math.round(selectedClip.transform.y)}px
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Position X</label>
                  <input
                    type="range"
                    min="-500"
                    max="500"
                    value={selectedClip.transform.x}
                    onChange={(e) => handleTransformChange('x', parseFloat(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Position Y</label>
                  <input
                    type="range"
                    min="-500"
                    max="500"
                    value={selectedClip.transform.y}
                    onChange={(e) => handleTransformChange('y', parseFloat(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Scale & Rotation */}
            <div className="space-y-2">
              <div className="font-semibold text-gray-300 flex items-center justify-between">
                <span>Scale & Rotation</span>
                <span className="text-[10px] text-gray-500 font-mono">
                  {Math.round(selectedClip.transform.scaleX * 100)}% | {Math.round(selectedClip.transform.rotation)}°
                </span>
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Scale Multiplier</label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.05"
                    value={selectedClip.transform.scaleX}
                    onChange={(e) => {
                      const s = parseFloat(e.target.value);
                      updateClip(selectedClip.id, {
                        transform: { ...selectedClip.transform, scaleX: s, scaleY: s },
                      });
                    }}
                    className="w-full accent-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Rotation Angle</label>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    value={selectedClip.transform.rotation}
                    onChange={(e) => handleTransformChange('rotation', parseFloat(e.target.value))}
                    className="w-full accent-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Opacity & Blend Mode */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="font-semibold text-gray-300 flex items-center justify-between">
                <span>Opacity & Blend Mode</span>
                <span className="text-[10px] text-gray-500 font-mono">
                  {Math.round(selectedClip.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={selectedClip.opacity}
                onChange={(e) => updateClip(selectedClip.id, { opacity: parseFloat(e.target.value) })}
                className="w-full accent-indigo-500"
              />

              <div className="mt-2">
                <label className="text-[10px] text-gray-400 block mb-1">Blend Mode</label>
                <select
                  value={selectedClip.blendMode}
                  onChange={(e) => updateClip(selectedClip.id, { blendMode: e.target.value as BlendMode })}
                  className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white outline-none"
                >
                  <option value="normal">Normal</option>
                  <option value="multiply">Multiply</option>
                  <option value="screen">Screen</option>
                  <option value="overlay">Overlay</option>
                  <option value="darken">Darken</option>
                  <option value="lighten">Lighten</option>
                  <option value="color-dodge">Color Dodge</option>
                </select>
              </div>
            </div>

            {/* Text Typography Editor if Text Clip */}
            {selectedClip.textConfig && (
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="font-semibold text-gray-300 flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-indigo-400" /> Text Formatting
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Text Content</label>
                  <input
                    type="text"
                    value={selectedClip.textConfig.content}
                    onChange={(e) => handleTextConfigChange('content', e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1">Fill Color</label>
                    <input
                      type="color"
                      value={selectedClip.textConfig.fillColor}
                      onChange={(e) => handleTextConfigChange('fillColor', e.target.value)}
                      className="w-full h-8 bg-transparent rounded cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1">Stroke Color</label>
                    <input
                      type="color"
                      value={selectedClip.textConfig.strokeColor || '#000000'}
                      onChange={(e) => handleTextConfigChange('strokeColor', e.target.value)}
                      className="w-full h-8 bg-transparent rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* FILTERS TAB */}
        {activeRightTab === 'filters' && (
          <div className="space-y-4">
            <div className="font-semibold text-gray-300">Color Correction</div>

            {/* Brightness */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Brightness</span>
                <span className="text-gray-500 font-mono">
                  {Math.round(selectedClip.filters.brightness * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2"
                step="0.05"
                value={selectedClip.filters.brightness}
                onChange={(e) => handleFilterChange('brightness', parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Contrast */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Contrast</span>
                <span className="text-gray-500 font-mono">
                  {Math.round(selectedClip.filters.contrast * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2"
                step="0.05"
                value={selectedClip.filters.contrast}
                onChange={(e) => handleFilterChange('contrast', parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Saturation */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Saturation</span>
                <span className="text-gray-500 font-mono">
                  {Math.round(selectedClip.filters.saturate * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="2.5"
                step="0.05"
                value={selectedClip.filters.saturate}
                onChange={(e) => handleFilterChange('saturate', parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Blur */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Blur Radius</span>
                <span className="text-gray-500 font-mono">{selectedClip.filters.blur}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                value={selectedClip.filters.blur}
                onChange={(e) => handleFilterChange('blur', parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>

            {/* Vignette */}
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-gray-400">Vignette Darkness</span>
                <span className="text-gray-500 font-mono">
                  {Math.round((selectedClip.filters.vignette || 0) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={selectedClip.filters.vignette || 0}
                onChange={(e) => handleFilterChange('vignette', parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>
        )}

        {/* SPEED TAB */}
        {activeRightTab === 'speed' && (
          <div className="space-y-4">
            <div className="font-semibold text-gray-300 flex items-center justify-between">
              <span>Playback Speed</span>
              <span className="text-indigo-400 font-mono font-bold">{selectedClip.speed}x</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {[0.25, 0.5, 1, 1.5, 2, 3, 4].map((spd) => (
                <button
                  key={spd}
                  onClick={() => updateClip(selectedClip.id, { speed: spd })}
                  className={`p-2 rounded-lg border text-xs font-semibold transition-all ${
                    selectedClip.speed === spd
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-black/40 text-gray-400 border-white/10 hover:bg-white/5'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <button
                onClick={() => updateClip(selectedClip.id, { isReversed: !selectedClip.isReversed })}
                className={`w-full p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                  selectedClip.isReversed
                    ? 'bg-purple-600/30 text-purple-300 border-purple-500/50'
                    : 'bg-black/40 text-gray-300 border-white/10 hover:bg-white/5'
                }`}
              >
                <span>Reverse Video Playback</span>
                {selectedClip.isReversed && <Check className="w-4 h-4 text-purple-400" />}
              </button>
            </div>
          </div>
        )}

        {/* AUDIO TAB */}
        {activeRightTab === 'audio' && (
          <div className="space-y-4">
            <div className="font-semibold text-gray-300 flex items-center justify-between">
              <span>Clip Volume</span>
              <span className="text-gray-500 font-mono">
                {Math.round(selectedClip.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.05"
              value={selectedClip.volume}
              onChange={(e) => updateClip(selectedClip.id, { volume: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500"
            />
          </div>
        )}

        {/* KEYFRAMES TAB */}
        {activeRightTab === 'keyframes' && (
          <div className="space-y-4">
            <div className="font-semibold text-gray-300">Add Keyframe Animation</div>
            <div className="grid grid-cols-2 gap-2">
              {(['x', 'y', 'scaleX', 'rotation', 'opacity', 'volume'] as KeyframeProperty[]).map((prop) => (
                <button
                  key={prop}
                  onClick={() => {
                    const val =
                      prop === 'x'
                        ? selectedClip.transform.x
                        : prop === 'y'
                        ? selectedClip.transform.y
                        : prop === 'scaleX'
                        ? selectedClip.transform.scaleX
                        : prop === 'rotation'
                        ? selectedClip.transform.rotation
                        : prop === 'opacity'
                        ? selectedClip.opacity
                        : selectedClip.volume;
                    addKeyframeToClip(selectedClip.id, prop, val);
                  }}
                  className="bg-[#181B22] border border-white/10 hover:border-indigo-500/50 p-2.5 rounded-xl text-left transition-all hover:bg-indigo-500/10 flex items-center justify-between"
                >
                  <span className="capitalize font-medium text-gray-200">{prop}</span>
                  <KeyframeIcon className="w-3.5 h-3.5 text-indigo-400" />
                </button>
              ))}
            </div>

            {/* List active keyframes */}
            <div className="pt-2 border-t border-white/10">
              <div className="text-[11px] font-semibold text-gray-400 mb-2">
                Active Keyframes ({selectedClip.keyframes?.length || 0})
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {selectedClip.keyframes?.map((kf) => (
                  <div
                    key={kf.id}
                    className="bg-black/50 p-2 rounded border border-white/5 flex items-center justify-between text-[10px]"
                  >
                    <span className="text-indigo-300 font-mono capitalize">{kf.property}</span>
                    <span className="text-gray-400 font-mono">@{kf.time.toFixed(1)}s</span>
                    <span className="text-gray-200 font-bold">{kf.value.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Delete CTA */}
        <div className="pt-4 border-t border-white/10">
          <button
            onClick={() => deleteClip(selectedClip.id)}
            className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold py-2 rounded-xl transition-colors text-xs"
          >
            Delete Selected Clip
          </button>
        </div>
      </div>
    </aside>
  );
};
