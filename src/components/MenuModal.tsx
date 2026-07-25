import React, { useState } from 'react';
import {
  Play,
  Palette,
  Settings,
  X,
  Volume2,
  Sliders,
  Coins,
  Check,
  Lock,
  Sparkles,
  Gamepad2,
  HelpCircle
} from 'lucide-react';
import { GameSettings, GameTheme, SnakeSkin, UserProgress } from '../types';
import { soundManager } from '../services/audio';

interface MenuModalProps {
  isOpen: boolean;
  viewMode: 'MAIN' | 'SHOP' | 'SETTINGS' | 'HOWTOPLAY';
  progress: UserProgress;
  skins: SnakeSkin[];
  themes: GameTheme[];
  onClose: () => void;
  onStartGame: () => void;
  onSelectSkin: (skinId: string) => void;
  onUnlockSkin: (skin: SnakeSkin) => void;
  onSelectTheme: (themeId: string) => void;
  onUnlockTheme: (theme: GameTheme) => void;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onOpenView: (view: 'MAIN' | 'SHOP' | 'SETTINGS' | 'HOWTOPLAY') => void;
}

export const MenuModal: React.FC<MenuModalProps> = ({
  isOpen,
  viewMode,
  progress,
  skins,
  themes,
  onClose,
  onStartGame,
  onSelectSkin,
  onUnlockSkin,
  onSelectTheme,
  onUnlockTheme,
  onUpdateSettings,
  onOpenView,
}) => {
  const [shopTab, setShopTab] = useState<'SKINS' | 'THEMES'>('SKINS');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn select-none">
      <div className="relative w-full max-w-2xl bg-black/80 border border-emerald-500/30 rounded-3xl shadow-[0_0_50px_rgba(16,185,129,0.15)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/60">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-white font-mono tracking-tighter uppercase italic">
              {viewMode === 'MAIN' && 'VIPER 3D: NEON RIFT'}
              {viewMode === 'SHOP' && 'SKINS & THEME MATRIX'}
              {viewMode === 'SETTINGS' && 'SYSTEM CONFIGURATION'}
              {viewMode === 'HOWTOPLAY' && 'NAVIGATION MANUAL'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/40 rounded-xl px-3 py-1 text-amber-300 text-xs font-bold font-mono">
              <Coins className="w-3.5 h-3.5" />
              <span>{progress.snakeCoins}</span>
            </div>
            {viewMode !== 'MAIN' && (
              <button
                onClick={() => onOpenView('MAIN')}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Content Views */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* MAIN MENU */}
          {viewMode === 'MAIN' && (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-mono">
                  Active Session: Region-Alpha-7
                </span>
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic text-white font-mono">
                  VIPER 3D <span className="text-emerald-400">NEON RIFT</span>
                </h1>
                <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                  3D camera-following grid action with custom glowing skins, encrypted local save engine, and real-time network sync.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="w-full max-w-sm space-y-3">
                <button
                  onClick={onStartGame}
                  className="w-full py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-lg shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 active:scale-98 transition-all uppercase tracking-wider"
                >
                  <Play className="w-6 h-6 fill-current" />
                  <span>INITIALIZE GAME</span>
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onOpenView('SHOP')}
                    className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-bold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-wider"
                  >
                    <Palette className="w-4 h-4 text-fuchsia-400" />
                    <span>Skins & Themes</span>
                  </button>

                  <button
                    onClick={() => onOpenView('SETTINGS')}
                    className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 font-bold text-xs flex items-center justify-center gap-2 transition-all uppercase tracking-wider"
                  >
                    <Settings className="w-4 h-4 text-cyan-400" />
                    <span>Settings</span>
                  </button>
                </div>

                <button
                  onClick={() => onOpenView('HOWTOPLAY')}
                  className="w-full py-2.5 px-4 rounded-xl bg-black hover:bg-white/5 text-gray-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all border border-white/10 uppercase tracking-wider"
                >
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span>Controls & Guide</span>
                </button>
              </div>
            </div>
          )}

          {/* SHOP VIEW */}
          {viewMode === 'SHOP' && (
            <div className="space-y-4">
              {/* Tabs */}
              <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
                <button
                  onClick={() => setShopTab('SKINS')}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                    shopTab === 'SKINS'
                      ? 'bg-slate-800 text-cyan-400 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Snake Skins
                </button>
                <button
                  onClick={() => setShopTab('THEMES')}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                    shopTab === 'THEMES'
                      ? 'bg-slate-800 text-fuchsia-400 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  3D Themes
                </button>
              </div>

              {/* Skins Grid */}
              {shopTab === 'SKINS' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {skins.map((s) => {
                    const isEquipped = progress.selectedSkinId === s.id;
                    const isUnlocked = progress.unlockedSkinIds.includes(s.id);

                    return (
                      <div
                        key={s.id}
                        className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                          isEquipped
                            ? 'bg-cyan-950/40 border-cyan-500 shadow-lg shadow-cyan-500/10'
                            : isUnlocked
                            ? 'bg-slate-800/60 border-slate-700 hover:border-slate-600'
                            : 'bg-slate-950/60 border-slate-800 opacity-80'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            {/* Color Preview Swatch */}
                            <div
                              className="w-10 h-10 rounded-xl border-2 shadow-inner flex items-center justify-center"
                              style={{
                                backgroundColor: s.headColor,
                                borderColor: s.glowColor,
                              }}
                            >
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: s.glowColor }}
                              />
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-sm">{s.name}</h4>
                              <p className="text-xs text-slate-400">{s.description}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                          {s.specialFX !== 'none' && (
                            <span className="text-[10px] uppercase font-bold text-fuchsia-400 bg-fuchsia-950/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5" /> {s.specialFX}
                            </span>
                          )}

                          {isEquipped ? (
                            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1 bg-cyan-950/80 px-3 py-1 rounded-xl border border-cyan-500/40 ml-auto">
                              <Check className="w-3.5 h-3.5" /> Equipped
                            </span>
                          ) : isUnlocked ? (
                            <button
                              onClick={() => {
                                onSelectSkin(s.id);
                                soundManager.playTurnSFX();
                              }}
                              className="px-3 py-1 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs transition-all ml-auto"
                            >
                              Equip
                            </button>
                          ) : (
                            <button
                              onClick={() => onUnlockSkin(s)}
                              disabled={progress.snakeCoins < s.unlockCost}
                              className={`px-3 py-1 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ml-auto ${
                                progress.snakeCoins >= s.unlockCost
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Lock className="w-3 h-3" />
                              <span>{s.unlockCost} Coins</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Themes Grid */}
              {shopTab === 'THEMES' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {themes.map((t) => {
                    const isEquipped = progress.selectedThemeId === t.id;
                    const isUnlocked = progress.unlockedThemeIds.includes(t.id);

                    return (
                      <div
                        key={t.id}
                        className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                          isEquipped
                            ? 'bg-fuchsia-950/40 border-fuchsia-500 shadow-lg shadow-fuchsia-500/10'
                            : isUnlocked
                            ? 'bg-slate-800/60 border-slate-700 hover:border-slate-600'
                            : 'bg-slate-950/60 border-slate-800 opacity-80'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {/* Theme Color Swatch */}
                          <div
                            className="w-10 h-10 rounded-xl border-2 flex items-center justify-center overflow-hidden"
                            style={{
                              backgroundColor: t.skyColor,
                              borderColor: t.gridColor,
                            }}
                          >
                            <div
                              className="w-full h-2"
                              style={{ backgroundColor: t.gridColor }}
                            />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">{t.name}</h4>
                            <p className="text-xs text-slate-400">{t.description}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-end pt-2 border-t border-slate-800/60">
                          {isEquipped ? (
                            <span className="text-xs font-bold text-fuchsia-400 flex items-center gap-1 bg-fuchsia-950/80 px-3 py-1 rounded-xl border border-fuchsia-500/40">
                              <Check className="w-3.5 h-3.5" /> Equipped
                            </span>
                          ) : isUnlocked ? (
                            <button
                              onClick={() => {
                                onSelectTheme(t.id);
                                soundManager.playTurnSFX();
                              }}
                              className="px-3 py-1 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs transition-all"
                            >
                              Equip
                            </button>
                          ) : (
                            <button
                              onClick={() => onUnlockTheme(t)}
                              disabled={progress.snakeCoins < t.unlockCost}
                              className={`px-3 py-1 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                                progress.snakeCoins >= t.unlockCost
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Lock className="w-3 h-3" />
                              <span>{t.unlockCost} Coins</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SETTINGS VIEW */}
          {viewMode === 'SETTINGS' && (
            <div className="space-y-5 max-w-md mx-auto">
              {/* Sensitivity */}
              <div className="space-y-2 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-200 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" /> Camera Sensitivity
                  </span>
                  <span className="text-cyan-400 font-mono font-bold">
                    {progress.settings.sensitivity.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={progress.settings.sensitivity}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onUpdateSettings({ ...progress.settings, sensitivity: val });
                  }}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Music Volume */}
              <div className="space-y-2 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-200 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-fuchsia-400" /> Background Music
                  </span>
                  <span className="text-fuchsia-400 font-mono font-bold">
                    {Math.round(progress.settings.musicVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={progress.settings.musicVolume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onUpdateSettings({ ...progress.settings, musicVolume: val });
                    soundManager.setVolumes(val, progress.settings.sfxVolume);
                  }}
                  className="w-full accent-fuchsia-500 cursor-pointer"
                />
              </div>

              {/* SFX Volume */}
              <div className="space-y-2 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-200 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-emerald-400" /> Ambient Sound Effects
                  </span>
                  <span className="text-emerald-400 font-mono font-bold">
                    {Math.round(progress.settings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={progress.settings.sfxVolume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onUpdateSettings({ ...progress.settings, sfxVolume: val });
                    soundManager.setVolumes(progress.settings.musicVolume, val);
                  }}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Camera FOV */}
              <div className="space-y-2 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-slate-200">Camera FOV</span>
                  <span className="text-amber-400 font-mono font-bold">
                    {progress.settings.cameraFOV}°
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="90"
                  step="5"
                  value={progress.settings.cameraFOV}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    onUpdateSettings({ ...progress.settings, cameraFOV: val });
                  }}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* HOW TO PLAY VIEW */}
          {viewMode === 'HOWTOPLAY' && (
            <div className="space-y-4 text-slate-300 text-sm">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <h3 className="font-bold text-cyan-400 text-base">Desktop Keyboard Controls</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-xs">
                  <li><strong className="text-white">W / Arrow Up:</strong> Move Forward</li>
                  <li><strong className="text-white">S / Arrow Down:</strong> Move Backward</li>
                  <li><strong className="text-white">A / Arrow Left:</strong> Move Left</li>
                  <li><strong className="text-white">D / Arrow Right:</strong> Move Right</li>
                  <li><strong className="text-white">Q / E:</strong> Turn 90° Left / Right relative to camera</li>
                </ul>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <h3 className="font-bold text-fuchsia-400 text-base">Mobile Touch & Swipe Controls</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-xs">
                  <li><strong className="text-white">On-Screen D-Pad:</strong> Tap directional arrows to navigate in 3D grid.</li>
                  <li><strong className="text-white">Swipe Gestures:</strong> Swipe Up, Down, Left, or Right anywhere on screen.</li>
                  <li><strong className="text-white">Quick Turn Buttons:</strong> Tap Turn Left / Turn Right buttons on bottom-left.</li>
                </ul>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <h3 className="font-bold text-emerald-400 text-base">Offline Sync & Encrypted Save</h3>
                <p className="text-slate-400 text-xs">
                  Your high score, coins, and custom skins are automatically stored locally in an encrypted JSON format using AES-256 security. If you play offline, your progress automatically syncs to the global leaderboard as soon as internet connectivity is restored!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
