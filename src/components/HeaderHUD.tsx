import React from 'react';
import {
  Trophy,
  Coins,
  Volume2,
  VolumeX,
  Settings,
  Flame,
  Code2,
  Palette,
  Wifi,
  WifiOff,
  RefreshCw,
  Pause,
  Play,
  Zap
} from 'lucide-react';

interface HeaderHUDProps {
  score: number;
  highScore: number;
  length: number;
  coins: number;
  combo: number;
  isOnline: boolean;
  offlineCount: number;
  gameState: 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';
  isMuted: boolean;
  onToggleMute: () => void;
  onPauseToggle: () => void;
  onOpenSettings: () => void;
  onOpenShop: () => void;
  onOpenLeaderboard: () => void;
  onOpenPythonCode: () => void;
  onSyncOffline: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  score,
  highScore,
  length,
  coins,
  combo,
  isOnline,
  offlineCount,
  gameState,
  isMuted,
  onToggleMute,
  onPauseToggle,
  onOpenSettings,
  onOpenShop,
  onOpenLeaderboard,
  onOpenPythonCode,
  onSyncOffline,
}) => {
  return (
    <header className="relative z-30 w-full px-4 md:px-8 py-3 border-b border-white/10 bg-black/50 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 select-none pointer-events-auto">
      {/* Brand Title and Active Session */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 md:w-11 md:h-11 bg-emerald-500 rounded-lg shadow-[0_0_20px_rgba(16,185,129,0.5)] flex items-center justify-center text-black">
          <Zap className="w-6 h-6 fill-current" />
        </div>
        <div>
          <h1 className="text-base md:text-xl font-black tracking-tighter uppercase italic text-white flex items-center gap-2">
            VIPER 3D: <span className="text-emerald-400">NEON RIFT</span>
          </h1>
          <p className="text-[9px] md:text-[10px] text-emerald-400 font-mono tracking-widest uppercase">
            Active Session: Region-Alpha-7
          </p>
        </div>
      </div>

      {/* Main Stats (Score, Best, Length, Coins) */}
      <div className="flex items-center gap-4 md:gap-8 flex-wrap">
        <div className="text-right">
          <p className="text-[9px] md:text-[10px] text-gray-400 uppercase tracking-widest">Current Score</p>
          <p className="text-xl md:text-2xl font-mono font-bold text-emerald-400 leading-none">
            {score.toLocaleString().padStart(6, '0')}
          </p>
        </div>

        <div className="text-right">
          <p className="text-[9px] md:text-[10px] text-gray-400 uppercase tracking-widest">Personal Best</p>
          <p className="text-xl md:text-2xl font-mono font-bold text-cyan-400 leading-none">
            {highScore.toLocaleString().padStart(6, '0')}
          </p>
        </div>

        <div className="hidden sm:block text-right">
          <p className="text-[9px] md:text-[10px] text-gray-400 uppercase tracking-widest">Snake Length</p>
          <p className="text-lg md:text-xl font-mono font-bold text-emerald-300 leading-none">
            {length} SEG
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 rounded-xl px-2.5 py-1 text-amber-300">
          <Coins className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="text-sm font-mono font-bold">{coins}</span>
        </div>

        {combo > 1 && (
          <div className="bg-gradient-to-r from-rose-500 to-amber-500 text-black px-2.5 py-1 rounded-lg font-black font-mono text-xs uppercase shadow-[0_0_15px_rgba(244,63,94,0.5)] animate-bounce">
            <Flame className="w-3.5 h-3.5 inline mr-1 fill-current" />
            {combo}x COMBO
          </div>
        )}

        <div className="hidden lg:block w-px h-8 bg-white/20"></div>

        {/* HUD Action Controls */}
        <div className="flex items-center gap-2">
          {/* Online Sync Indicator */}
          <button
            onClick={onSyncOffline}
            title={isOnline ? 'Connected to Global Network' : 'Offline Mode (Click to retry sync)'}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all ${
              isOnline
                ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'border-amber-500/60 bg-amber-950/40 text-amber-400'
            }`}
          >
            {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4 animate-pulse" />}
            {offlineCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-black text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {offlineCount}
              </span>
            )}
          </button>

          {/* Python Code Export */}
          <button
            onClick={onOpenPythonCode}
            className="w-9 h-9 rounded-full border border-white/20 bg-black/40 hover:bg-white/10 text-cyan-300 flex items-center justify-center transition-all"
            title="Export Python Pygame Code"
          >
            <Code2 className="w-4 h-4" />
          </button>

          {/* Skins & Shop */}
          <button
            onClick={onOpenShop}
            className="w-9 h-9 rounded-full border border-white/20 bg-black/40 hover:bg-white/10 text-fuchsia-300 flex items-center justify-center transition-all"
            title="Custom Skins & Themes"
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Leaderboard */}
          <button
            onClick={onOpenLeaderboard}
            className="w-9 h-9 rounded-full border border-white/20 bg-black/40 hover:bg-white/10 text-amber-300 flex items-center justify-center transition-all"
            title="Leaderboard & Backups"
          >
            <Trophy className="w-4 h-4" />
          </button>

          {/* Pause Toggle */}
          {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
            <button
              onClick={onPauseToggle}
              className="w-9 h-9 rounded-full bg-emerald-500 text-black flex items-center justify-center font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.5)] hover:scale-105"
              title="Pause / Resume"
            >
              {gameState === 'PLAYING' ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
          )}

          {/* Mute SFX */}
          <button
            onClick={onToggleMute}
            className="w-9 h-9 rounded-full border border-white/20 bg-black/40 hover:bg-white/10 text-gray-300 flex items-center justify-center transition-all"
            title="Audio Volume"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="w-9 h-9 rounded-full border border-white/20 bg-black/40 hover:bg-white/10 text-gray-300 flex items-center justify-center transition-all"
            title="System Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

