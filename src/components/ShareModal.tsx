import React, { useState, useEffect } from 'react';
import { Share2, X, Copy, Check, Twitter, MessageSquare, Trophy, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ShareModalProps {
  isOpen: boolean;
  score: number;
  length: number;
  playerName: string;
  skinName: string;
  themeName: string;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  score,
  length,
  playerName,
  skinName,
  themeName,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const shareText = `🐍 I just scored ${score} pts with a length of ${length} in 3D Snake Game! Skin: ${skinName} | Theme: ${themeName}. Can you beat me?`;

  const handleCopyText = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleWhatsAppShare = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '3D Snake High Score',
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Share canceled:', err);
      }
    } else {
      handleCopyText();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white text-base font-mono">SHARE HIGH SCORE</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Victory Card Preview */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-5 rounded-2xl border border-cyan-500/40 shadow-xl space-y-4 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="inline-flex p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 mb-1">
            <Trophy className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Game Over Victory</span>
            <h4 className="text-3xl font-black font-mono text-white mt-1">{score} PTS</h4>
            <p className="text-xs text-slate-400 mt-0.5">Player: {playerName || '3D Snake Master'}</p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-semibold pt-2 border-t border-slate-800/80">
            <div className="bg-slate-900/80 p-2 rounded-xl text-slate-300">
              <span className="text-[10px] text-slate-500 block uppercase">Length</span>
              <span className="font-mono font-bold text-emerald-400">{length} Segments</span>
            </div>

            <div className="bg-slate-900/80 p-2 rounded-xl text-slate-300">
              <span className="text-[10px] text-slate-500 block uppercase">Skin</span>
              <span className="font-bold text-fuchsia-300 truncate block">{skinName}</span>
            </div>
          </div>
        </div>

        {/* Copy Share Text Bar */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-xs text-slate-300 font-mono">
            <p className="truncate flex-1">{shareText}</p>
            <button
              onClick={handleCopyText}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 transition-all shrink-0"
              title="Copy text"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Social Share Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleTwitterShare}
            className="py-2.5 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Twitter className="w-4 h-4 text-cyan-400" />
            <span>X / Tweet</span>
          </button>

          <button
            onClick={handleWhatsAppShare}
            className="py-2.5 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={handleNativeShare}
            className="py-2.5 px-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
};
