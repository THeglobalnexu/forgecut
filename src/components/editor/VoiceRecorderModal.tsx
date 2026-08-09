import React, { useRef, useState } from 'react';
import { Mic, Square, Trash2, Volume2, X } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

interface VoiceRecorderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceRecorderModal: React.FC<VoiceRecorderModalProps> = ({ isOpen, onClose }) => {
  const { addClipToTrack, project, addTrack } = useProject();

  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  if (!isOpen) return null;

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (e) {
      alert('Microphone access denied or not available in current environment.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleAddToTimeline = () => {
    if (!recordedAudioUrl) return;

    let audioTrack = project.tracks.find((t) => t.type === 'audio');
    if (!audioTrack) {
      addTrack('audio');
      audioTrack = project.tracks[0];
    }

    addClipToTrack(audioTrack.id, {
      name: `Voiceover ${new Date().toLocaleTimeString()}`,
      src: recordedAudioUrl,
      mediaType: 'audio',
      duration: Math.max(2, recordingSeconds),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
      <div className="bg-[#12141A] border border-white/15 rounded-3xl max-w-sm w-full p-6 space-y-6 shadow-2xl relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-base font-bold text-white">Voice Recording</h3>

        {/* Recording Animation Indicator */}
        <div className="py-4">
          <div
            className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center transition-all ${
              isRecording
                ? 'bg-red-500/20 text-red-500 animate-pulse border-2 border-red-500'
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            <Mic className="w-10 h-10" />
          </div>

          <div className="text-2xl font-mono font-bold text-white mt-4">
            00:{recordingSeconds.toString().padStart(2, '0')}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-3">
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all"
            >
              Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all flex items-center gap-2"
            >
              <Square className="w-4 h-4 fill-current" /> Stop
            </button>
          )}
        </div>

        {recordedAudioUrl && !isRecording && (
          <div className="space-y-3 pt-4 border-t border-white/10">
            <audio src={recordedAudioUrl} controls className="w-full h-8" />
            <button
              onClick={handleAddToTimeline}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2.5 rounded-xl transition-all"
            >
              Add Voiceover to Timeline
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
