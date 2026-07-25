import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  FoodItem,
  GameSettings,
  GameTheme,
  LeaderboardEntry,
  SnakeSkin,
  UserProgress,
  Vector3D
} from './types';
import { DEFAULT_SKINS, DEFAULT_THEMES } from './data/catalog';
import { soundManager } from './services/audio';
import {
  fetchGlobalLeaderboard,
  getOfflineQueue,
  submitScoreToGlobal,
  syncOfflineData
} from './services/api';

import { ThreeCanvas } from './components/ThreeCanvas';
import { HeaderHUD } from './components/HeaderHUD';
import { TouchControls } from './components/TouchControls';
import { MenuModal } from './components/MenuModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { ShareModal } from './components/ShareModal';
import { PythonExportModal } from './components/PythonExportModal';
import { Play, RotateCcw, Share2, Trophy, Coins, VolumeX, Volume2 } from 'lucide-react';

const LOCAL_STORAGE_PROGRESS_KEY = 'SNAKE_3D_USER_PROGRESS_V1';
const GRID_SIZE = 12;

export default function App() {
  // Game States
  const [gameState, setGameState] = useState<'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER'>('MENU');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineCount, setOfflineCount] = useState(0);

  // Snake Engine State
  const [snake, setSnake] = useState<Vector3D[]>([
    { x: 0, y: 0, z: 0 },
    { x: -1, y: 0, z: 0 },
    { x: -2, y: 0, z: 0 }
  ]);
  const [direction, setDirection] = useState<Vector3D>({ x: 1, y: 0, z: 0 });
  const nextDirRef = useRef<Vector3D>({ x: 1, y: 0, z: 0 });
  const lastFacingDirRef = useRef<Vector3D>({ x: 1, y: 0, z: 0 });
  const inputQueueRef = useRef<Vector3D[]>([]);
  const [food, setFood] = useState<FoodItem | null>(null);

  // User Profile & Save State
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.userId) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse local user progress:', e);
    }
    return {
      userId: 'usr_' + Math.random().toString(36).substring(2, 9),
      playerName: '3D Snake Racer',
      highScore: 0,
      snakeCoins: 50, // Initial starter coins
      totalGamesPlayed: 0,
      selectedSkinId: 'skin_classic',
      selectedThemeId: 'theme_cyberpunk',
      unlockedSkinIds: ['skin_classic'],
      unlockedThemeIds: ['theme_cyberpunk'],
      settings: {
        musicVolume: 0.5,
        sfxVolume: 0.7,
        sensitivity: 1.0,
        cameraFOV: 65,
        vibrationEnabled: true,
        controlType: 'relative',
        showFPS: false
      },
      lastSyncTimestamp: Date.now()
    };
  });

  // Catalog State
  const [skins] = useState<SnakeSkin[]>(DEFAULT_SKINS);
  const [themes] = useState<GameTheme[]>(DEFAULT_THEMES);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Modals Visibility
  const [menuModalOpen, setMenuModalOpen] = useState(true);
  const [menuView, setMenuView] = useState<'MAIN' | 'SHOP' | 'SETTINGS' | 'HOWTOPLAY'>('MAIN');
  const [leaderboardModalOpen, setLeaderboardModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [pythonModalOpen, setPythonModalOpen] = useState(false);

  // Active Skin & Theme Objects
  const activeSkin = skins.find((s) => s.id === progress.selectedSkinId) || skins[0];
  const activeTheme = themes.find((t) => t.id === progress.selectedThemeId) || themes[0];

  // Save Progress to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

  // Online / Offline Status Listener
  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
      setOfflineCount(getOfflineQueue().length);
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus();

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  // Fetch Leaderboard on Load
  useEffect(() => {
    fetchGlobalLeaderboard().then((data) => {
      if (data && data.length > 0) {
        setLeaderboard(data);
      }
    });
  }, []);

  // Auto-Sync Offline Scores when Connection Restored
  useEffect(() => {
    if (isOnline) {
      syncOfflineData(progress).then((res) => {
        if (res.success && res.syncedCount > 0) {
          setOfflineCount(0);
          fetchGlobalLeaderboard().then((lb) => setLeaderboard(lb));
        }
      });
    }
  }, [isOnline, progress]);

  // Spawn Food in 3D Space
  const spawnFoodItem = useCallback((currentSnake: Vector3D[]) => {
    while (true) {
      const fx = Math.floor(Math.random() * (GRID_SIZE * 2 - 2)) - (GRID_SIZE - 1);
      const fz = Math.floor(Math.random() * (GRID_SIZE * 2 - 2)) - (GRID_SIZE - 1);

      const isOccupied = currentSnake.some((s) => s.x === fx && s.z === fz);
      if (!isOccupied) {
        const rand = Math.random();
        let type: FoodItem['type'] = 'standard';
        let points = 10;
        let color = activeTheme.foodColor;

        if (rand > 0.85) {
          type = 'golden';
          points = 50;
          color = '#F59E0B'; // Gold
        } else if (rand > 0.7) {
          type = 'speed';
          points = 25;
          color = '#06B6D4'; // Cyan
        } else if (rand > 0.55) {
          type = 'multiplier';
          points = 30;
          color = '#EC4899'; // Pink
        }

        setFood({
          id: 'food_' + Math.random().toString(36).substring(2, 7),
          position: { x: fx, y: 0, z: fz },
          type,
          points,
          color
        });
        break;
      }
    }
  }, [activeTheme.foodColor]);

  // Start / Reset Game Session
  const startGame = useCallback(() => {
    const initialSnake: Vector3D[] = [
      { x: 0, y: 0, z: 0 },
      { x: -1, y: 0, z: 0 },
      { x: -2, y: 0, z: 0 }
    ];
    setSnake(initialSnake);
    setDirection({ x: 1, y: 0, z: 0 });
    nextDirRef.current = { x: 1, y: 0, z: 0 };
    lastFacingDirRef.current = { x: 1, y: 0, z: 0 };
    inputQueueRef.current = [];
    setScore(0);
    setCombo(1);
    setGameState('PLAYING');
    setMenuModalOpen(false);

    spawnFoodItem(initialSnake);
    soundManager.startBackgroundMusic();
  }, [spawnFoodItem]);

  // Change Absolute Direction with Input Queueing
  const handleDirectionChange = useCallback((newDir: Vector3D) => {
    if (gameState !== 'PLAYING') return;

    const queue = inputQueueRef.current;
    const lastQueuedOrMoved = queue.length > 0 ? queue[queue.length - 1] : lastFacingDirRef.current;

    // Prevent 180° reverse direction self-collision
    if (lastQueuedOrMoved.x + newDir.x === 0 && lastQueuedOrMoved.z + newDir.z === 0) {
      return;
    }

    // Ignore duplicate direction
    if (lastQueuedOrMoved.x === newDir.x && lastQueuedOrMoved.z === newDir.z) {
      return;
    }

    // Queue up to 3 rapid direction changes
    if (queue.length < 3) {
      queue.push(newDir);
      soundManager.playTurnSFX();
    }
  }, [gameState]);

  // Turn Left / Turn Right 90° Relative Controls
  const handleTurnLeft = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    const queue = inputQueueRef.current;
    const current = queue.length > 0 ? queue[queue.length - 1] : lastFacingDirRef.current;
    // Rotate 90 deg counter-clockwise in X-Z plane: (x, z) -> (z, -x)
    handleDirectionChange({ x: current.z, y: 0, z: -current.x });
  }, [gameState, handleDirectionChange]);

  const handleTurnRight = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    const queue = inputQueueRef.current;
    const current = queue.length > 0 ? queue[queue.length - 1] : lastFacingDirRef.current;
    // Rotate 90 deg clockwise in X-Z plane: (x, z) -> (-z, x)
    handleDirectionChange({ x: -current.z, y: 0, z: current.x });
  }, [gameState, handleDirectionChange]);

  // Keyboard Event Handlers with preventDefault for instant response
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'PLAYING') return;

      const gameKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'W', 's', 'S', 'a', 'A', 'd', 'D', 'q', 'Q', 'e', 'E', ' '];
      if (gameKeys.includes(e.key)) {
        e.preventDefault();
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          handleDirectionChange({ x: 0, y: 0, z: -1 }); // Forward
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          handleDirectionChange({ x: 0, y: 0, z: 1 }); // Backward
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          handleDirectionChange({ x: -1, y: 0, z: 0 }); // Left
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          handleDirectionChange({ x: 1, y: 0, z: 0 }); // Right
          break;
        case 'q':
        case 'Q':
          handleTurnLeft();
          break;
        case 'e':
        case 'E':
          handleTurnRight();
          break;
        case 'Escape':
        case 'p':
        case 'P':
          setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [gameState, handleDirectionChange, handleTurnLeft, handleTurnRight]);

  // Game Engine Tick Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    // Speed formula: crisp starting speed that smoothly scales
    const moveInterval = Math.max(60, 160 - snake.length * 3);

    const timer = setInterval(() => {
      setSnake((prevSnake) => {
        // Dequeue next queued direction if present
        if (inputQueueRef.current.length > 0) {
          nextDirRef.current = inputQueueRef.current.shift()!;
        }

        const head = prevSnake[0];
        const dir = nextDirRef.current;
        lastFacingDirRef.current = dir;
        setDirection(dir);

        const newHead: Vector3D = {
          x: head.x + dir.x,
          y: head.y + dir.y,
          z: head.z + dir.z
        };

        // 1. Boundary Wall Collision Check
        if (Math.abs(newHead.x) >= GRID_SIZE || Math.abs(newHead.z) >= GRID_SIZE) {
          handleGameOver(prevSnake);
          return prevSnake;
        }

        // 2. Self Body Collision Check
        const isSelfCollision = prevSnake.some((seg) => seg.x === newHead.x && seg.z === newHead.z);
        if (isSelfCollision) {
          handleGameOver(prevSnake);
          return prevSnake;
        }

        // 3. Food Collection Check
        const newSnake = [newHead, ...prevSnake];
        if (food && newHead.x === food.position.x && newHead.z === food.position.z) {
          const earnedPoints = food.points * combo;
          const earnedCoins = food.type === 'golden' ? 5 : food.type === 'multiplier' ? 3 : 1;

          setScore((s) => s + earnedPoints);
          setProgress((p) => ({
            ...p,
            snakeCoins: p.snakeCoins + earnedCoins
          }));

          if (food.type === 'multiplier') {
            setCombo((c) => Math.min(5, c + 1));
          }

          soundManager.playEatSFX(food.type);
          spawnFoodItem(newSnake);
        } else {
          // Remove tail
          newSnake.pop();
        }

        return newSnake;
      });
    }, moveInterval);

    return () => clearInterval(timer);
  }, [gameState, snake.length, food, combo, spawnFoodItem]);

  // Handle Game Over Event
  const handleGameOver = (finalSnake: Vector3D[]) => {
    setGameState('GAMEOVER');
    soundManager.stopBackgroundMusic();
    soundManager.playCrashSFX();

    const finalLength = finalSnake.length;
    const isNewHighScore = score > progress.highScore;
    const updatedHighScore = isNewHighScore ? score : progress.highScore;

    setProgress((prev) => ({
      ...prev,
      highScore: updatedHighScore,
      totalGamesPlayed: prev.totalGamesPlayed + 1
    }));

    // Submit High Score to Global Leaderboard & Offline Queue
    submitScoreToGlobal({
      playerName: progress.playerName,
      score: score,
      length: finalLength,
      theme: activeTheme.name,
      skin: activeSkin.name
    }).then((updatedLeaderboard) => {
      if (updatedLeaderboard) {
        setLeaderboard(updatedLeaderboard);
      } else {
        setOfflineCount(getOfflineQueue().length);
      }
    });
  };

  // Unlock Skin Handler
  const handleUnlockSkin = (skin: SnakeSkin) => {
    if (progress.snakeCoins >= skin.unlockCost && !progress.unlockedSkinIds.includes(skin.id)) {
      soundManager.playUnlockSFX();
      setProgress((prev) => ({
        ...prev,
        snakeCoins: prev.snakeCoins - skin.unlockCost,
        unlockedSkinIds: [...prev.unlockedSkinIds, skin.id],
        selectedSkinId: skin.id
      }));
    }
  };

  // Unlock Theme Handler
  const handleUnlockTheme = (theme: GameTheme) => {
    if (progress.snakeCoins >= theme.unlockCost && !progress.unlockedThemeIds.includes(theme.id)) {
      soundManager.playUnlockSFX();
      setProgress((prev) => ({
        ...prev,
        snakeCoins: prev.snakeCoins - theme.unlockCost,
        unlockedThemeIds: [...prev.unlockedThemeIds, theme.id],
        selectedThemeId: theme.id
      }));
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050508] text-white font-sans select-none flex flex-col">
      {/* Immersive UI Radial Background Overlay */}
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-60"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #1a1a2e 0%, #050508 100%)'
        }}
      />

      {/* Top HUD Header */}
      <HeaderHUD
        score={score}
        highScore={progress.highScore}
        length={snake.length}
        coins={progress.snakeCoins}
        combo={combo}
        isOnline={isOnline}
        offlineCount={offlineCount}
        gameState={gameState}
        isMuted={isMuted}
        onToggleMute={() => {
          setIsMuted(!isMuted);
          soundManager.setVolumes(isMuted ? progress.settings.musicVolume : 0, isMuted ? progress.settings.sfxVolume : 0);
        }}
        onPauseToggle={() => setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
        onOpenSettings={() => {
          setMenuView('SETTINGS');
          setMenuModalOpen(true);
        }}
        onOpenShop={() => {
          setMenuView('SHOP');
          setMenuModalOpen(true);
        }}
        onOpenLeaderboard={() => setLeaderboardModalOpen(true)}
        onOpenPythonCode={() => setPythonModalOpen(true)}
        onSyncOffline={() => {
          syncOfflineData(progress).then((res) => {
            if (res.success) {
              setOfflineCount(0);
              fetchGlobalLeaderboard().then((lb) => setLeaderboard(lb));
            }
          });
        }}
      />

      {/* Main Game Stage Container */}
      <main className="relative flex-1 w-full h-full overflow-hidden flex z-10">
        {/* Main 3D WebGL Three.js Render Canvas */}
        <ThreeCanvas
          snake={snake}
          direction={direction}
          food={food}
          skin={activeSkin}
          theme={activeTheme}
          settings={progress.settings}
          gridSize={GRID_SIZE}
          gameState={gameState}
        />

        {/* Immersive UI Side HUD Drawer (Desktop / Tablet Overlay) */}
        {gameState === 'PLAYING' && (
          <aside className="hidden lg:flex absolute left-4 top-4 z-20 w-72 bg-black/50 backdrop-blur-xl border border-white/10 p-5 rounded-2xl flex-col gap-5 pointer-events-auto shadow-2xl">
            {/* Active Skin Prototype Preview */}
            <div>
              <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest mb-3 flex items-center justify-between">
                <span>Active Skin Matrix</span>
                <span className="text-[9px] text-gray-400 font-mono">{activeSkin.name}</span>
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {skins.slice(0, 4).map((s) => {
                  const isSelected = s.id === activeSkin.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setProgress((p) => ({ ...p, selectedSkinId: s.id }))}
                      className={`p-2 rounded-lg border text-left flex flex-col items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                          : 'bg-white/5 border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div
                        className="w-8 h-8 rounded-md mb-1 border border-white/20 shadow-md"
                        style={{ backgroundColor: s.headColor }}
                      />
                      <span className="text-[9px] font-bold uppercase truncate max-w-full text-white">
                        {s.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* System Status Metrics */}
            <div className="flex flex-col gap-3">
              <h3 className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">System Status</h3>
              <div className="space-y-3">
                <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                  <div className="flex justify-between text-[10px] uppercase font-bold mb-1">
                    <span className="text-gray-300">Difficulty: Hyper</span>
                    <span className="text-emerald-400">Lv. {Math.min(10, Math.floor(snake.length / 2) + 1)}</span>
                  </div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)] transition-all duration-300"
                      style={{ width: `${Math.min(100, snake.length * 5)}%` }}
                    />
                  </div>
                </div>

                <div className="bg-white/5 p-2.5 rounded-lg border border-white/5">
                  <div className="flex justify-between text-[10px] uppercase font-bold mb-1">
                    <span className="text-gray-300">Growth Progress</span>
                    <span className="text-cyan-400">{Math.min(100, snake.length * 4)}%</span>
                  </div>
                  <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,1)] transition-all duration-300"
                      style={{ width: `${Math.min(100, snake.length * 4)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Leaderboard Snippet */}
            <div className="bg-black/60 border border-emerald-500/30 p-3 rounded-xl">
              <h4 className="text-[10px] font-black uppercase text-emerald-400 mb-2">Global Leaderboard</h4>
              <div className="space-y-1.5">
                {(leaderboard.length > 0 ? leaderboard.slice(0, 3) : [
                  { playerName: 'DRACO_X', score: 182400 },
                  { playerName: 'VOID_WALKER', score: 165120 },
                  { playerName: 'CYBER_PUNK', score: 142000 }
                ]).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-[10px] font-mono">
                    <span className="text-white/40">0{idx + 1}.</span>
                    <span className="flex-1 ml-2 font-bold text-gray-200 truncate">{item.playerName}</span>
                    <span className="text-emerald-400 font-bold">{item.score.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Touch & Mobile Controls HUD */}
        <TouchControls
          onDirectionChange={handleDirectionChange}
          onTurnLeft={handleTurnLeft}
          onTurnRight={handleTurnRight}
          gameState={gameState}
        />
      </main>

      {/* Footer Ticker Bar */}
      <footer className="relative z-30 h-10 bg-emerald-600 border-t border-white/20 flex items-center justify-center px-4 select-none shrink-0">
        <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] text-white text-center truncate">
          PRESS [W/A/S/D] OR [ARROWS] TO NAVIGATE &bull; [Q/E] 90° TURN &bull; ENCRYPTED LOCAL SAVE READY
        </p>
      </footer>

      {/* PAUSED OVERLAY */}
      {gameState === 'PAUSED' && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-black/80 border border-emerald-500/40 p-8 rounded-3xl shadow-[0_0_50px_rgba(16,185,129,0.2)] text-center space-y-6 max-w-sm w-full">
            <div className="space-y-1">
              <p className="text-[10px] text-emerald-400 font-mono tracking-widest uppercase">System Interrupted</p>
              <h2 className="text-3xl font-black text-white font-mono tracking-tighter uppercase italic">GAME PAUSED</h2>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => setGameState('PLAYING')}
                className="w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-base shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all uppercase tracking-wider"
              >
                RESUME SESSION
              </button>
              <button
                onClick={() => setGameState('MENU')}
                className="w-full py-3 px-6 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-all border border-white/20 uppercase tracking-wider"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER OVERLAY */}
      {gameState === 'GAMEOVER' && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-black/90 border border-rose-500/40 p-8 rounded-3xl shadow-[0_0_50px_rgba(244,63,94,0.25)] text-center space-y-6 max-w-md w-full relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-rose-400 font-mono">Crash Detected &bull; Critical Failure</span>
              <h2 className="text-4xl font-black text-white font-mono tracking-tighter uppercase italic">GAME OVER</h2>
            </div>

            {/* Score Summary Box */}
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-3 text-left">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="text-gray-400 uppercase tracking-wider text-xs">Final Score</span>
                <span className="text-2xl font-black font-mono text-emerald-400">{score.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold pt-2 border-t border-white/10">
                <span className="text-gray-400 uppercase tracking-wider text-xs">Snake Length</span>
                <span className="text-base font-bold font-mono text-cyan-400">{snake.length} Segments</span>
              </div>
              <div className="flex justify-between items-center text-sm font-semibold pt-2 border-t border-white/10">
                <span className="text-gray-400 uppercase tracking-wider text-xs">Personal Best</span>
                <span className="text-base font-bold font-mono text-amber-400">{progress.highScore.toLocaleString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={startGame}
                className="w-full py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-base shadow-[0_0_25px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 transition-all uppercase tracking-wider active:scale-98"
              >
                <RotateCcw className="w-5 h-5" />
                <span>REBOOT SESSION</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setShareModalOpen(true)}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 border border-white/20 transition-all uppercase tracking-wider"
                >
                  <Share2 className="w-4 h-4 text-cyan-400" />
                  <span>Share Score</span>
                </button>

                <button
                  onClick={() => {
                    setMenuView('MAIN');
                    setMenuModalOpen(true);
                  }}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 font-bold text-xs flex items-center justify-center gap-2 border border-white/20 transition-all uppercase tracking-wider"
                >
                  <span>Main Menu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MENU & SHOP MODAL */}
      <MenuModal
        isOpen={menuModalOpen}
        viewMode={menuView}
        progress={progress}
        skins={skins}
        themes={themes}
        onClose={() => setMenuModalOpen(false)}
        onStartGame={startGame}
        onSelectSkin={(skinId) => setProgress((p) => ({ ...p, selectedSkinId: skinId }))}
        onUnlockSkin={handleUnlockSkin}
        onSelectTheme={(themeId) => setProgress((p) => ({ ...p, selectedThemeId: themeId }))}
        onUnlockTheme={handleUnlockTheme}
        onUpdateSettings={(newSettings) => setProgress((p) => ({ ...p, settings: newSettings }))}
        onOpenView={setMenuView}
      />

      {/* LEADERBOARD & BACKUP MODAL */}
      <LeaderboardModal
        isOpen={leaderboardModalOpen}
        onClose={() => setLeaderboardModalOpen(false)}
        leaderboard={leaderboard}
        progress={progress}
        offlineQueueCount={offlineCount}
        onProgressUpdated={(newProgress) => setProgress(newProgress)}
      />

      {/* SOCIAL SHARE MODAL */}
      <ShareModal
        isOpen={shareModalOpen}
        score={score}
        length={snake.length}
        playerName={progress.playerName}
        skinName={activeSkin.name}
        themeName={activeTheme.name}
        onClose={() => setShareModalOpen(false)}
      />

      {/* PYTHON EXPORT MODAL */}
      <PythonExportModal
        isOpen={pythonModalOpen}
        onClose={() => setPythonModalOpen(false)}
      />
    </div>
  );
}
