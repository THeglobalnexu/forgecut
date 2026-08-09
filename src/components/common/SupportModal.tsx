import React, { useState } from 'react';
import { Check, Copy, ExternalLink, HelpCircle, Mail, MessageSquare, ShieldCheck, X } from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const supportEmail = 'teamTGNindia@gmail.com';
  const ownerWebsite = 'https://theglobalnexus.netlify.app';

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(supportEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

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
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Help & Support Center</h3>
            <p className="text-xs text-gray-400">
              Official customer assistance by <span className="text-indigo-400 font-semibold">The Global Nexus</span>
            </p>
          </div>
        </div>

        {/* Primary Email Card */}
        <div className="bg-gradient-to-r from-indigo-900/30 via-purple-900/20 to-black p-4 rounded-2xl border border-indigo-500/30 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-300">
            <span className="flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-indigo-400" /> Direct Email Support
            </span>
            <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30">
              Active Support
            </span>
          </div>

          <div className="flex items-center justify-between bg-black/60 p-3 rounded-xl border border-white/10">
            <span className="font-mono text-xs text-gray-200 select-all">{supportEmail}</span>
            <button
              onClick={handleCopyEmail}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs flex items-center gap-1.5 transition-all active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Email
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1">
            <span>Response time: Within 24 hours</span>
            <a
              href={`mailto:${supportEmail}?subject=ForgeCut%20Support%20Inquiry`}
              className="text-indigo-400 hover:underline flex items-center gap-1 font-semibold"
            >
              Open Email App <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Ownership Badge */}
        <div className="bg-white/5 p-3 rounded-xl border border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-gray-300 font-medium">Owned & Operated by The Global Nexus</span>
          </div>
          <a
            href={ownerWebsite}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 hover:text-indigo-300 font-semibold text-[11px] flex items-center gap-1"
          >
            Visit Main Site <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Quick FAQs */}
        <div className="space-y-2 text-xs">
          <div className="font-semibold text-gray-300">Frequently Asked Questions</div>
          
          <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
            <div className="bg-black/40 p-3 rounded-xl border border-white/5 space-y-1">
              <div className="font-medium text-gray-200">How do I add my own videos or audio files?</div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Go to the Left Sidebar "Media" tab and drag & drop your video, audio, or image files. You can then click any uploaded clip to add it directly to your timeline.
              </p>
            </div>

            <div className="bg-black/40 p-3 rounded-xl border border-white/5 space-y-1">
              <div className="font-medium text-gray-200">Where are exported videos saved?</div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Rendered videos download instantly to your computer's local Downloads folder as WebM/MP4 format with high-bitrate WebCodecs encoding.
              </p>
            </div>

            <div className="bg-black/40 p-3 rounded-xl border border-white/5 space-y-1">
              <div className="font-medium text-gray-200">Is my video data private?</div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Yes! All editing, canvas compositing, and rendering are processed 100% locally on your browser GPU. Your files never leave your device.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
