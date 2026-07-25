import { LeaderboardEntry, OfflineScorePayload, UserProgress } from '../types';
import { encryptData } from './crypto';

const QUEUE_KEY = 'SNAKE_3D_OFFLINE_QUEUE_V1';

export async function fetchGlobalLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.leaderboard || [];
  } catch (err) {
    console.warn('Leaderboard fetch failed, returning empty list:', err);
    return [];
  }
}

export async function submitScoreToGlobal(payload: {
  playerName: string;
  score: number;
  length: number;
  theme: string;
  skin: string;
}): Promise<LeaderboardEntry[] | null> {
  if (!navigator.onLine) {
    // Save to offline queue if disconnected
    enqueueOfflineScore({
      ...payload,
      timestamp: Date.now()
    });
    return null;
  }

  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.leaderboard || null;
  } catch (err) {
    console.warn('Network error during score submission, saving to offline queue:', err);
    enqueueOfflineScore({
      ...payload,
      timestamp: Date.now()
    });
    return null;
  }
}

export async function saveCloudBackup(progress: UserProgress): Promise<{ success: boolean; updatedAt?: number; error?: string }> {
  try {
    const encryptedPayload = encryptData(progress);
    const res = await fetch('/api/backup/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: progress.userId,
        encryptedData: encryptedPayload
      })
    });
    const data = await res.json();
    return data;
  } catch (err) {
    return { success: false, error: (err as Error).message || 'Cloud backup failed' };
  }
}

export async function restoreCloudBackup(userId: string): Promise<{ success: boolean; backupEncryptedData?: string; error?: string }> {
  try {
    const res = await fetch('/api/backup/load', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    const data = await res.json();
    if (data.success && data.backup?.encryptedData) {
      return { success: true, backupEncryptedData: data.backup.encryptedData };
    }
    return { success: false, error: data.error || 'Backup not found' };
  } catch (err) {
    return { success: false, error: (err as Error).message || 'Cloud restore failed' };
  }
}

// Queue offline scores
export function enqueueOfflineScore(item: OfflineScorePayload) {
  const existing = getOfflineQueue();
  existing.push(item);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(existing));
}

export function getOfflineQueue(): OfflineScorePayload[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function clearOfflineQueue() {
  localStorage.removeItem(QUEUE_KEY);
}

// Auto-sync offline scores and encrypted state when reconnected
export async function syncOfflineData(progress: UserProgress): Promise<{ syncedCount: number; success: boolean }> {
  if (!navigator.onLine) return { syncedCount: 0, success: false };

  const offlineQueue = getOfflineQueue();
  if (offlineQueue.length === 0 && !progress.userId) {
    return { syncedCount: 0, success: true };
  }

  try {
    const encryptedPayload = encryptData(progress);
    const res = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scores: offlineQueue,
        userId: progress.userId,
        encryptedData: encryptedPayload
      })
    });

    const data = await res.json();
    if (data.success) {
      clearOfflineQueue();
      return { syncedCount: data.addedScores || offlineQueue.length, success: true };
    }
    return { syncedCount: 0, success: false };
  } catch (err) {
    console.warn('Sync attempt failed:', err);
    return { syncedCount: 0, success: false };
  }
}
