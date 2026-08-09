import React, { useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  Film,
  Lock,
  LockKeyhole,
  MapPin,
  Mic,
  Music,
  Plus,
  Scissors,
  Trash2,
  Type,
  Unlock,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { Clip, Track } from '../../types';
import { audioEngine } from '../../engine/AudioEngine';

export const Timeline: React.FC = () => {
  const {
    project,
    currentTime,
    setCurrentTime,
    selectedClipId,
    setSelectedClipId,
    zoomLevel,
    setZoomLevel,
    addTrack,
    deleteTrack,
    toggleTrackMute,
    toggleTrackLock,
    toggleTrackHide,
    updateClip,
    splitClipAtPlayhead,
    deleteClip,
    addMarker,
  } = useProject();

  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [draggingClipId, setDraggingClipId] = useState<string | null>(null);

  // Convert timeline seconds to pixels
  const secToPx = (sec: number) => sec * zoomLevel;
  const pxToSec = (px: number) => Math.max(0, px / zoomLevel);

  // Handle scrubber click / drag
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left + timelineRef.current.scrollLeft;
    const clickedSec = pxToSec(offsetX);
    setCurrentTime(Math.min(project.duration, clickedSec));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isScrubbing && timelineRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const offsetX = e.clientX - rect.left + timelineRef.current.scrollLeft;
      const clickedSec = pxToSec(offsetX);
      setCurrentTime(Math.min(project.duration, clickedSec));
    }
  };

  return (
    <section className="h-72 bg-[#0D0F12] border-t border-white/10 flex flex-col select-none">
      {/* Timeline Toolbar Header */}
      <div className="h-10 bg-[#12141A] border-b border-white/10 px-4 flex items-center justify-between text-xs">
        {/* Left Editing Tools */}
        <div className="flex items-center gap-2">
          {/* Split Tool */}
          <button
            onClick={splitClipAtPlayhead}
            disabled={!selectedClipId}
            className={`px-3 py-1 rounded-lg border font-medium flex items-center gap-1.5 transition-all ${
              selectedClipId
                ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/40 hover:bg-indigo-600/50'
                : 'bg-white/5 text-gray-600 border-white/5 cursor-not-allowed'
            }`}
            title="Split Clip at Playhead (S)"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>Split (S)</span>
          </button>

          {/* Delete Clip Tool */}
          <button
            onClick={() => selectedClipId && deleteClip(selectedClipId)}
            disabled={!selectedClipId}
            className={`px-3 py-1 rounded-lg border font-medium flex items-center gap-1.5 transition-all ${
              selectedClipId
                ? 'bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30'
                : 'bg-white/5 text-gray-600 border-white/5 cursor-not-allowed'
            }`}
            title="Delete Selected Clip (Delete)"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          {/* Add Timeline Marker */}
          <button
            onClick={() => addMarker()}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 flex items-center gap-1 transition-colors"
            title="Add Timeline Marker (M)"
          >
            <MapPin className="w-3.5 h-3.5 text-pink-400" />
            <span>Marker (M)</span>
          </button>

          <div className="h-4 w-[1px] bg-white/10 mx-1" />

          {/* Add Track Dropdown */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => addTrack('video')}
              className="px-2 py-1 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-medium flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Video Track
            </button>
            <button
              onClick={() => addTrack('audio')}
              className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-medium flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Audio Track
            </button>
            <button
              onClick={() => addTrack('text')}
              className="px-2 py-1 rounded bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 font-medium flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Text Track
            </button>
          </div>
        </div>

        {/* Right Zoom Slider */}
        <div className="flex items-center gap-2 text-gray-400">
          <ZoomOut className="w-3.5 h-3.5" />
          <input
            type="range"
            min="5"
            max="100"
            value={zoomLevel}
            onChange={(e) => setZoomLevel(parseInt(e.target.value))}
            className="w-24 accent-indigo-500 cursor-pointer"
          />
          <ZoomIn className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Main Multi-Track Canvas & Track Headers */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Fixed Track Headers */}
        <div className="w-52 bg-[#111318] border-r border-white/10 flex flex-col z-20 shadow-xl">
          {/* Header Spacer for Ruler */}
          <div className="h-7 border-b border-white/10 bg-[#0D0F12] px-3 flex items-center text-[10px] text-gray-500 uppercase font-mono font-bold">
            Tracks ({project.tracks.length})
          </div>

          {/* Track List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {project.tracks.map((track) => (
              <div
                key={track.id}
                className="h-14 border-b border-white/10 px-2.5 flex items-center justify-between bg-[#151820] hover:bg-[#1A1D27] transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: track.color }}
                  />
                  <span className="text-xs font-semibold text-gray-200 truncate">{track.name}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleTrackMute(track.id)}
                    className={`p-1 rounded ${track.isMuted ? 'text-red-400 bg-red-500/10' : 'text-gray-500 hover:text-white'}`}
                  >
                    {track.isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => toggleTrackHide(track.id)}
                    className={`p-1 rounded ${track.isHidden ? 'text-amber-400 bg-amber-500/10' : 'text-gray-500 hover:text-white'}`}
                  >
                    {track.isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => toggleTrackLock(track.id)}
                    className={`p-1 rounded ${track.isLocked ? 'text-indigo-400 bg-indigo-500/10' : 'text-gray-500 hover:text-white'}`}
                  >
                    {track.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Scrollable Timeline Canvas */}
        <div
          ref={timelineRef}
          onMouseDown={(e) => {
            setIsScrubbing(true);
            handleTimelineClick(e);
          }}
          onMouseUp={() => setIsScrubbing(false)}
          onMouseMove={handleMouseMove}
          className="flex-1 overflow-x-auto overflow-y-auto relative custom-scrollbar bg-[#090B0E]"
        >
          {/* Time Ruler Top Track */}
          <div
            className="h-7 border-b border-white/10 bg-[#0E1015] sticky top-0 z-10 flex items-center font-mono text-[10px] text-gray-400 cursor-pointer"
            style={{ width: `${secToPx(project.duration + 5)}px` }}
          >
            {Array.from({ length: Math.ceil(project.duration + 5) }).map((_, sec) => (
              <div
                key={sec}
                className="absolute border-l border-white/15 h-full pt-1 pl-1"
                style={{ left: `${secToPx(sec)}px` }}
              >
                {sec % 5 === 0 ? `${sec}s` : ''}
              </div>
            ))}

            {/* Markers */}
            {project.markers.map((m) => (
              <div
                key={m.id}
                className="absolute top-0 bottom-0 flex flex-col items-center pointer-events-none z-30"
                style={{ left: `${secToPx(m.time)}px` }}
              >
                <div className="bg-pink-500 text-white font-mono text-[9px] px-1 rounded-sm shadow">
                  {m.label}
                </div>
                <div className="w-[1px] h-full bg-pink-500" />
              </div>
            ))}
          </div>

          {/* Tracks Area */}
          <div className="relative" style={{ width: `${secToPx(project.duration + 5)}px` }}>
            {project.tracks.map((track) => (
              <div
                key={track.id}
                className="h-14 border-b border-white/5 relative bg-[#0D0F13]/50 flex items-center"
              >
                {/* Clips in this track */}
                {track.clips.map((clip) => {
                  const isSelected = selectedClipId === clip.id;
                  const leftPx = secToPx(clip.startTime);
                  const widthPx = secToPx(clip.duration);

                  return (
                    <div
                      key={clip.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClipId(clip.id);
                      }}
                      className={`absolute h-10 rounded-lg border cursor-pointer flex items-center px-2 overflow-hidden shadow-lg transition-all group ${
                        isSelected
                          ? 'ring-2 ring-indigo-500 border-indigo-400 bg-indigo-900/60 z-20'
                          : 'border-white/15 bg-[#1B1F2A] hover:bg-[#232836]'
                      }`}
                      style={{
                        left: `${leftPx}px`,
                        width: `${Math.max(20, widthPx)}px`,
                        borderColor: isSelected ? '#6366F1' : track.color,
                      }}
                    >
                      {/* Left Trim Handle */}
                      <div
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          // Handle clip left trim
                        }}
                        className="absolute left-0 top-0 bottom-0 w-2 bg-white/20 hover:bg-indigo-400 cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity"
                      />

                      {/* Clip Label */}
                      <div className="flex items-center gap-1.5 truncate text-[11px] font-semibold text-gray-200">
                        {clip.mediaType === 'video' && <Film className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                        {clip.mediaType === 'audio' && <Music className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        {clip.mediaType === 'text' && <Type className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                        <span className="truncate">{clip.name}</span>
                      </div>

                      {/* Right Trim Handle */}
                      <div
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          // Handle clip right trim
                        }}
                        className="absolute right-0 top-0 bottom-0 w-2 bg-white/20 hover:bg-indigo-400 cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Red Playhead Scrubber */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-30 pointer-events-none flex flex-col items-center"
              style={{ left: `${secToPx(currentTime)}px` }}
            >
              <div className="w-3 h-3 bg-red-500 rotate-45 -mt-1.5 rounded-xs shadow-md" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
