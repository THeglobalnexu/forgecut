import React, { useEffect, useState } from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { DashboardView } from './components/dashboard/DashboardView';
import { HeaderBar } from './components/editor/HeaderBar';
import { LeftSidebar } from './components/editor/LeftSidebar';
import { CenterPreview } from './components/editor/CenterPreview';
import { RightInspector } from './components/editor/RightInspector';
import { Timeline } from './components/editor/Timeline';
import { ExportModal } from './components/editor/ExportModal';
import { VoiceRecorderModal } from './components/editor/VoiceRecorderModal';
import { ShortcutsModal } from './components/editor/ShortcutsModal';
import { LoadingOverlay } from './components/common/LoadingOverlay';

function MainEditorContent() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'editor'>('dashboard');
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Initializing ForgeCut Studio...');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isVoiceRecorderOpen, setIsVoiceRecorderOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // Initial app boot sequence
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAppLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleSwitchView = (view: 'dashboard' | 'editor', customMsg?: string) => {
    setLoadingMessage(customMsg || (view === 'editor' ? 'Loading Studio Canvas...' : 'Returning to Dashboard...'));
    setIsAppLoading(true);
    setTimeout(() => {
      setCurrentView(view);
      setIsAppLoading(false);
    }, 600);
  };

  const {
    togglePlay,
    splitClipAtPlayhead,
    addMarker,
    deleteClip,
    selectedClipId,
    undo,
    redo,
    setCurrentTime,
    currentTime,
    project,
  } = useProject();

  // Global Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing inside input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'KeyS' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        splitClipAtPlayhead();
      } else if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        addMarker();
      } else if (e.code === 'Delete' || e.code === 'Backspace') {
        if (selectedClipId) {
          e.preventDefault();
          deleteClip(selectedClipId);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentTime((prev) => Math.max(0, prev - (e.shiftKey ? 1 : 1 / project.fps)));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentTime((prev) => Math.min(project.duration, prev + (e.shiftKey ? 1 : 1 / project.fps)));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay, splitClipAtPlayhead, addMarker, deleteClip, selectedClipId, undo, redo, setCurrentTime, project]);

  return (
    <>
      <LoadingOverlay isLoading={isAppLoading} message={loadingMessage} />

      {currentView === 'dashboard' ? (
        <DashboardView onOpenEditor={() => handleSwitchView('editor')} />
      ) : (
        <div className="h-screen w-screen bg-[#090B0E] text-white flex flex-col overflow-hidden font-sans select-none">
          {/* Header Bar */}
          <HeaderBar
            onBackToDashboard={() => handleSwitchView('dashboard')}
            onOpenExport={() => setIsExportOpen(true)}
            onOpenShortcuts={() => setIsShortcutsOpen(true)}
          />

          {/* Main Studio Middle Row */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Sidebar */}
            <LeftSidebar onOpenVoiceRecorder={() => setIsVoiceRecorderOpen(true)} />

            {/* Center Preview Stage */}
            <CenterPreview />

            {/* Right Inspector */}
            <RightInspector />
          </div>

          {/* Bottom Timeline */}
          <Timeline />

          {/* Modals */}
          <ExportModal isOpen={isExportOpen} onClose={() => setIsExportOpen(false)} />
          <VoiceRecorderModal
            isOpen={isVoiceRecorderOpen}
            onClose={() => setIsVoiceRecorderOpen(false)}
          />
          <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ProjectProvider>
      <MainEditorContent />
    </ProjectProvider>
  );
}
