export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'FORWARD' | 'BACKWARD';

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface SnakeSkin {
  id: string;
  name: string;
  description: string;
  headColor: string;
  bodyColor: string;
  glowColor: string;
  roughness: number;
  metalness: number;
  unlockCost: number;
  unlocked: boolean;
  unlockRequirement?: string;
  specialFX?: 'particles' | 'fire' | 'stars' | 'glitch' | 'none';
}

export interface GameTheme {
  id: string;
  name: string;
  description: string;
  skyColor: string;
  gridColor: string;
  wallColor: string;
  fogColor: string;
  ambientColor: string;
  foodColor: string;
  unlockCost: number;
  unlocked: boolean;
}

export interface GameSettings {
  musicVolume: number; // 0 to 1
  sfxVolume: number;   // 0 to 1
  sensitivity: number; // 0.5 to 2.0
  cameraFOV: number;   // 50 to 90
  vibrationEnabled: boolean;
  controlType: 'relative' | 'absolute' | 'swipe'; // Relative = left/right turn relative to head, Absolute = N/S/E/W
  showFPS: boolean;
}

export interface UserProgress {
  userId: string;
  playerName: string;
  highScore: number;
  snakeCoins: number;
  totalGamesPlayed: number;
  selectedSkinId: string;
  selectedThemeId: string;
  unlockedSkinIds: string[];
  unlockedThemeIds: string[];
  settings: GameSettings;
  lastSyncTimestamp: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  length: number;
  theme: string;
  skin: string;
  timestamp: number;
}

export interface FoodItem {
  id: string;
  position: Vector3D;
  type: 'standard' | 'golden' | 'speed' | 'multiplier';
  points: number;
  color: string;
}

export interface OfflineScorePayload {
  score: number;
  length: number;
  theme: string;
  skin: string;
  timestamp: number;
}
