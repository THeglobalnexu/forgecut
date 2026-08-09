import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Clip, Keyframe, Project, Track } from '../types';
import { TEMPLATE_PRESETS } from '../data/mockAssets';
import { audioEngine } from '../engine/AudioEngine';

interface ProjectContextType {
  project: Project;
  currentTime: number;
  isPlaying: boolean;
  selectedClipId: string | null;
  selectedTrackId: string | null;
  zoomLevel: number;
  isSnapEnabled: boolean;
  showSafeArea: boolean;
  showGrid: boolean;
  activeLeftTab: string;
  activeRightTab: string;
  canUndo: boolean;
  canRedo: boolean;
  
  // Actions
  setCurrentTime: (time: number) => void;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  setSelectedClipId: (id: string | null) => void;
  setSelectedTrackId: (id: string | null) => void;
  setZoomLevel: React.Dispatch<React.SetStateAction<number>>;
  setIsSnapEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  setShowSafeArea: React.Dispatch<React.SetStateAction<boolean>>;
  setShowGrid: React.Dispatch<React.SetStateAction<boolean>>;
  setActiveLeftTab: (tab: string) => void;
  setActiveRightTab: (tab: string) => void;

  // Project Editing Operations
  updateProjectTitle: (title: string) => void;
  updateProjectAspect: (aspect: any) => void;
  updateProjectResolution: (res: any) => void;
  addTrack: (type: Track['type']) => void;
  deleteTrack: (trackId: string) => void;
  toggleTrackMute: (trackId: string) => void;
  toggleTrackLock: (trackId: string) => void;
  toggleTrackHide: (trackId: string) => void;
  addClipToTrack: (trackId: string, clipData: Partial<Clip>) => void;
  updateClip: (clipId: string, updates: Partial<Clip>) => void;
  deleteClip: (clipId: string) => void;
  splitClipAtPlayhead: () => void;
  duplicateSelectedClip: () => void;
  addMarker: (label?: string) => void;
  addKeyframeToClip: (clipId: string, property: Keyframe['property'], value: number) => void;
  undo: () => void;
  redo: () => void;
  loadProject: (p: Project) => void;
  createNewProject: (title: string, aspectRatio: any) => void;
  loadTemplate: (templateId: string) => void;
  selectedClip: Clip | null;
}

const ProjectContext = createContext<ProjectContextType | null>(null);

function createEmptyTracks(): Track[] {
  return [
    {
      id: 't-vid-1',
      name: 'Main Video Track',
      type: 'video',
      isMuted: false,
      isLocked: false,
      isHidden: false,
      volume: 1,
      color: '#3B82F6',
      clips: [],
    },
    {
      id: 't-text-1',
      name: 'Text Track',
      type: 'text',
      isMuted: false,
      isLocked: false,
      isHidden: false,
      volume: 1,
      color: '#8B5CF6',
      clips: [],
    },
    {
      id: 't-aud-1',
      name: 'Background Audio',
      type: 'audio',
      isMuted: false,
      isLocked: false,
      isHidden: false,
      volume: 0.8,
      color: '#10B981',
      clips: [],
    },
  ];
}

const DEFAULT_PROJECT: Project = {
  id: 'proj-1',
  title: 'Untitled Video Project',
  aspectRatio: '16:9',
  resolution: '1080p',
  fps: 30,
  duration: 15,
  tracks: createEmptyTracks(),
  markers: [],
  version: 1,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [project, setProject] = useState<Project>(() => {
    const saved = localStorage.getItem('forgecut_current_project');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return DEFAULT_PROJECT;
  });

  const [history, setHistory] = useState<Project[]>([]);
  const [redoStack, setRedoStack] = useState<Project[]>([]);

  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [selectedClipId, setSelectedClipId] = useState<string | null>('c-vid-1');
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>('t-vid-1');
  const [zoomLevel, setZoomLevel] = useState<number>(20); // 20px per second
  const [isSnapEnabled, setIsSnapEnabled] = useState<boolean>(true);
  const [showSafeArea, setShowSafeArea] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [activeLeftTab, setActiveLeftTab] = useState<string>('media');
  const [activeRightTab, setActiveRightTab] = useState<string>('transform');

  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  // Auto calculate total project duration
  useEffect(() => {
    let maxTime = 10;
    project.tracks.forEach((track) => {
      track.clips.forEach((clip) => {
        const clipEnd = clip.startTime + clip.duration;
        if (clipEnd > maxTime) maxTime = clipEnd;
      });
    });
    const targetDuration = Math.max(10, maxTime + 2);
    if (project.duration !== targetDuration) {
      setProject((prev) => ({ ...prev, duration: targetDuration }));
    }
    localStorage.setItem('forgecut_current_project', JSON.stringify(project));
  }, [project]);

  // 60 FPS Playback Loop
  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = Date.now();
      const loop = () => {
        const now = Date.now();
        const delta = (now - lastTimeRef.current) / 1000;
        lastTimeRef.current = now;

        setCurrentTime((prev) => {
          const next = prev + delta;
          if (next >= project.duration) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
        animationFrameRef.current = requestAnimationFrame(loop);
      };
      animationFrameRef.current = requestAnimationFrame(loop);
    } else {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isPlaying, project.duration]);

  const saveHistoryState = (newProj: Project) => {
    setHistory((prev) => [...prev.slice(-20), project]);
    setRedoStack([]);
    setProject(newProj);
  };

  const play = () => setIsPlaying(true);
  const pause = () => setIsPlaying(false);
  const togglePlay = () => setIsPlaying((p) => !p);

  const undo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack((prev) => [project, ...prev]);
    setHistory((prev) => prev.slice(0, -1));
    setProject(previous);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setHistory((prev) => [...prev, project]);
    setRedoStack((prev) => prev.slice(1));
    setProject(next);
  };

  const updateProjectTitle = (title: string) => {
    saveHistoryState({ ...project, title, updatedAt: Date.now() });
  };

  const updateProjectAspect = (aspectRatio: any) => {
    saveHistoryState({ ...project, aspectRatio, updatedAt: Date.now() });
  };

  const updateProjectResolution = (resolution: any) => {
    saveHistoryState({ ...project, resolution, updatedAt: Date.now() });
  };

  const addTrack = (type: Track['type']) => {
    const newTrack: Track = {
      id: `t-${type}-${Date.now()}`,
      name: `${type.toUpperCase()} Track ${project.tracks.length + 1}`,
      type,
      isMuted: false,
      isLocked: false,
      isHidden: false,
      volume: 1,
      color: type === 'video' ? '#3B82F6' : type === 'audio' ? '#10B981' : type === 'text' ? '#8B5CF6' : '#EC4899',
      clips: [],
    };
    saveHistoryState({ ...project, tracks: [newTrack, ...project.tracks], updatedAt: Date.now() });
  };

  const deleteTrack = (trackId: string) => {
    const filtered = project.tracks.filter((t) => t.id !== trackId);
    saveHistoryState({ ...project, tracks: filtered, updatedAt: Date.now() });
  };

  const toggleTrackMute = (trackId: string) => {
    const updated = project.tracks.map((t) => (t.id === trackId ? { ...t, isMuted: !t.isMuted } : t));
    setProject({ ...project, tracks: updated });
  };

  const toggleTrackLock = (trackId: string) => {
    const updated = project.tracks.map((t) => (t.id === trackId ? { ...t, isLocked: !t.isLocked } : t));
    setProject({ ...project, tracks: updated });
  };

  const toggleTrackHide = (trackId: string) => {
    const updated = project.tracks.map((t) => (t.id === trackId ? { ...t, isHidden: !t.isHidden } : t));
    setProject({ ...project, tracks: updated });
  };

  const addClipToTrack = (trackId: string, clipData: Partial<Clip>) => {
    const targetTrack = project.tracks.find((t) => t.id === trackId) || project.tracks[0];
    if (!targetTrack) return;

    const newClip: Clip = {
      id: `clip-${Date.now()}`,
      trackId: targetTrack.id,
      name: clipData.name || 'New Clip',
      src: clipData.src || '',
      mediaType: clipData.mediaType || (targetTrack.type === 'audio' ? 'audio' : targetTrack.type === 'text' ? 'text' : 'video'),
      startTime: clipData.startTime !== undefined ? clipData.startTime : currentTime,
      duration: clipData.duration || 5,
      offset: 0,
      speed: 1,
      volume: 1,
      opacity: 1,
      transform: clipData.transform || {
        x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, cropLeft: 0, cropRight: 0, cropTop: 0, cropBottom: 0,
      },
      blendMode: 'normal',
      filters: { blur: 0, brightness: 1, contrast: 1, saturate: 1, sharpen: 0, vignette: 0 },
      keyframes: [],
      textConfig: clipData.textConfig,
      audioConfig: clipData.audioConfig,
    };

    const updatedTracks = project.tracks.map((t) =>
      t.id === targetTrack.id ? { ...t, clips: [...t.clips, newClip] } : t
    );

    saveHistoryState({ ...project, tracks: updatedTracks, updatedAt: Date.now() });
    setSelectedClipId(newClip.id);
  };

  const updateClip = (clipId: string, updates: Partial<Clip>) => {
    const updatedTracks = project.tracks.map((track) => ({
      ...track,
      clips: track.clips.map((c) => (c.id === clipId ? { ...c, ...updates } : c)),
    }));
    setProject({ ...project, tracks: updatedTracks });
  };

  const deleteClip = (clipId: string) => {
    const updatedTracks = project.tracks.map((track) => ({
      ...track,
      clips: track.clips.filter((c) => c.id !== clipId),
    }));
    saveHistoryState({ ...project, tracks: updatedTracks, updatedAt: Date.now() });
    if (selectedClipId === clipId) setSelectedClipId(null);
  };

  const splitClipAtPlayhead = () => {
    if (!selectedClipId) return;

    let foundClip: Clip | null = null;
    let targetTrack: Track | null = null;

    for (const t of project.tracks) {
      const c = t.clips.find((clip) => clip.id === selectedClipId);
      if (c) {
        foundClip = c;
        targetTrack = t;
        break;
      }
    }

    if (!foundClip || !targetTrack) return;

    // Verify playhead is inside clip bounds
    if (currentTime <= foundClip.startTime || currentTime >= foundClip.startTime + foundClip.duration) {
      return;
    }

    const firstDuration = currentTime - foundClip.startTime;
    const secondDuration = foundClip.duration - firstDuration;

    const clip1: Clip = {
      ...foundClip,
      duration: firstDuration,
    };

    const clip2: Clip = {
      ...foundClip,
      id: `clip-${Date.now()}`,
      startTime: currentTime,
      duration: secondDuration,
      offset: foundClip.offset + firstDuration,
    };

    const updatedClips = targetTrack.clips.flatMap((c) => (c.id === selectedClipId ? [clip1, clip2] : [c]));
    const updatedTracks = project.tracks.map((t) => (t.id === targetTrack!.id ? { ...t, clips: updatedClips } : t));

    saveHistoryState({ ...project, tracks: updatedTracks, updatedAt: Date.now() });
    setSelectedClipId(clip2.id);
    audioEngine.playClip('https://actions.google.com/sounds/v1/foley/whoosh_heavy.ogg', 0.4);
  };

  const duplicateSelectedClip = () => {
    if (!selectedClipId) return;
    let foundClip: Clip | null = null;
    let targetTrack: Track | null = null;

    for (const t of project.tracks) {
      const c = t.clips.find((clip) => clip.id === selectedClipId);
      if (c) {
        foundClip = c;
        targetTrack = t;
        break;
      }
    }

    if (!foundClip || !targetTrack) return;

    const duplicated: Clip = {
      ...foundClip,
      id: `clip-${Date.now()}`,
      startTime: foundClip.startTime + foundClip.duration + 0.2,
    };

    const updatedTracks = project.tracks.map((t) =>
      t.id === targetTrack!.id ? { ...t, clips: [...t.clips, duplicated] } : t
    );

    saveHistoryState({ ...project, tracks: updatedTracks, updatedAt: Date.now() });
    setSelectedClipId(duplicated.id);
  };

  const addMarker = (label?: string) => {
    const newMarker = {
      id: `m-${Date.now()}`,
      time: currentTime,
      label: label || `Marker ${project.markers.length + 1}`,
      color: '#EC4899',
    };
    setProject({ ...project, markers: [...project.markers, newMarker] });
  };

  const addKeyframeToClip = (clipId: string, property: Keyframe['property'], value: number) => {
    let targetClip: Clip | null = null;
    for (const t of project.tracks) {
      const c = t.clips.find((clip) => clip.id === clipId);
      if (c) { targetClip = c; break; }
    }
    if (!targetClip) return;

    const relTime = Math.max(0, currentTime - targetClip.startTime);
    const newKeyframe: Keyframe = {
      id: `kf-${Date.now()}`,
      property,
      time: relTime,
      value,
      easing: 'easeInOut',
    };

    const existingKfs = targetClip.keyframes.filter(
      (k) => !(k.property === property && Math.abs(k.time - relTime) < 0.1)
    );

    updateClip(clipId, { keyframes: [...existingKfs, newKeyframe] });
  };

  const loadProject = (p: Project) => {
    setHistory([]);
    setRedoStack([]);
    setProject(p);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const createNewProject = (title: string, aspectRatio: any) => {
    const newP: Project = {
      id: `proj-${Date.now()}`,
      title: title || 'Untitled ForgeCut Project',
      aspectRatio,
      resolution: '1080p',
      fps: 30,
      duration: 15,
      tracks: createEmptyTracks(),
      markers: [],
      version: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    loadProject(newP);
  };

  const loadTemplate = (templateId: string) => {
    const tmpl = TEMPLATE_PRESETS.find((t) => t.id === templateId) || TEMPLATE_PRESETS[0];
    const newP: Project = {
      id: `proj-${Date.now()}`,
      title: `${tmpl.title} Copy`,
      aspectRatio: tmpl.aspectRatio,
      resolution: '1080p',
      fps: 30,
      duration: tmpl.duration,
      tracks: JSON.parse(JSON.stringify(tmpl.tracks)),
      markers: [],
      version: 1,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    loadProject(newP);
  };

  // Find currently selected clip object
  let selectedClip: Clip | null = null;
  for (const t of project.tracks) {
    const c = t.clips.find((clip) => clip.id === selectedClipId);
    if (c) { selectedClip = c; break; }
  }

  return (
    <ProjectContext.Provider
      value={{
        project,
        currentTime,
        isPlaying,
        selectedClipId,
        selectedTrackId,
        zoomLevel,
        isSnapEnabled,
        showSafeArea,
        showGrid,
        activeLeftTab,
        activeRightTab,
        canUndo: history.length > 0,
        canRedo: redoStack.length > 0,
        setCurrentTime,
        togglePlay,
        play,
        pause,
        setSelectedClipId,
        setSelectedTrackId,
        setZoomLevel,
        setIsSnapEnabled,
        setShowSafeArea,
        setShowGrid,
        setActiveLeftTab,
        setActiveRightTab,
        updateProjectTitle,
        updateProjectAspect,
        updateProjectResolution,
        addTrack,
        deleteTrack,
        toggleTrackMute,
        toggleTrackLock,
        toggleTrackHide,
        addClipToTrack,
        updateClip,
        deleteClip,
        splitClipAtPlayhead,
        duplicateSelectedClip,
        addMarker,
        addKeyframeToClip,
        undo,
        redo,
        loadProject,
        createNewProject,
        loadTemplate,
        selectedClip,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('useProject must be used within ProjectProvider');
  return context;
};
