import React, { useEffect, useRef } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw, RotateCw } from 'lucide-react';
import { Vector3D } from '../types';

interface TouchControlsProps {
  onDirectionChange: (dir: Vector3D) => void;
  onTurnLeft: () => void;
  onTurnRight: () => void;
  gameState: 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onDirectionChange,
  onTurnLeft,
  onTurnRight,
  gameState,
}) => {
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);

  // Swipe Gesture Listener
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartPos.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartPos.current || e.changedTouches.length === 0) return;

      const deltaX = e.changedTouches[0].clientX - touchStartPos.current.x;
      const deltaY = e.changedTouches[0].clientY - touchStartPos.current.y;
      const minSwipeDistance = 30;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (Math.abs(deltaX) > minSwipeDistance) {
          if (deltaX > 0) {
            onDirectionChange({ x: 1, y: 0, z: 0 }); // Right
          } else {
            onDirectionChange({ x: -1, y: 0, z: 0 }); // Left
          }
        }
      } else {
        if (Math.abs(deltaY) > minSwipeDistance) {
          if (deltaY > 0) {
            onDirectionChange({ x: 0, y: 0, z: 1 }); // Down / Back
          } else {
            onDirectionChange({ x: 0, y: 0, z: -1 }); // Up / Forward
          }
        }
      }

      touchStartPos.current = null;
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [gameState, onDirectionChange]);

  if (gameState !== 'PLAYING') return null;

  return (
    <div className="absolute bottom-4 left-0 right-0 z-20 px-4 pointer-events-none flex items-end justify-between gap-4">
      {/* Left Touch Controls: Turn Buttons */}
      <div className="flex gap-3 pointer-events-auto">
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onTurnLeft();
          }}
          className="w-14 h-14 rounded-2xl bg-black/60 backdrop-blur-md border border-emerald-500/40 text-emerald-400 flex items-center justify-center active:bg-emerald-500/40 active:scale-95 transition-all shadow-xl hover:border-emerald-400"
          title="Turn Left (Q / Left Arrow)"
        >
          <RotateCcw className="w-6 h-6" />
        </button>
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onTurnRight();
          }}
          className="w-14 h-14 rounded-2xl bg-black/60 backdrop-blur-md border border-emerald-500/40 text-emerald-400 flex items-center justify-center active:bg-emerald-500/40 active:scale-95 transition-all shadow-xl hover:border-emerald-400"
          title="Turn Right (E / Right Arrow)"
        >
          <RotateCw className="w-6 h-6" />
        </button>
      </div>

      {/* Right Touch Controls: Directional D-Pad */}
      <div className="pointer-events-auto grid grid-cols-3 gap-2 w-36 h-36 p-1.5 bg-black/60 backdrop-blur-md border border-white/20 rounded-3xl shadow-2xl">
        <div />
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onDirectionChange({ x: 0, y: 0, z: -1 });
          }}
          className="flex items-center justify-center bg-white/10 hover:bg-emerald-500/20 text-white rounded-2xl active:bg-emerald-500 active:text-black active:scale-95 transition-all border border-white/10"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />

        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onDirectionChange({ x: -1, y: 0, z: 0 });
          }}
          className="flex items-center justify-center bg-white/10 hover:bg-emerald-500/20 text-white rounded-2xl active:bg-emerald-500 active:text-black active:scale-95 transition-all border border-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center justify-center text-[9px] text-emerald-400 font-mono font-bold uppercase tracking-wider">
          PAD
        </div>
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onDirectionChange({ x: 1, y: 0, z: 0 });
          }}
          className="flex items-center justify-center bg-white/10 hover:bg-emerald-500/20 text-white rounded-2xl active:bg-emerald-500 active:text-black active:scale-95 transition-all border border-white/10"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        <div />
        <button
          onPointerDown={(e) => {
            e.preventDefault();
            onDirectionChange({ x: 0, y: 0, z: 1 });
          }}
          className="flex items-center justify-center bg-white/10 hover:bg-emerald-500/20 text-white rounded-2xl active:bg-emerald-500 active:text-black active:scale-95 transition-all border border-white/10"
        >
          <ArrowDown className="w-5 h-5" />
        </button>
        <div />
      </div>
    </div>
  );
};
