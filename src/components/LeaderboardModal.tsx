import React, { useState } from 'react';
import {
  Trophy,
  X,
  Download,
  Upload,
  Cloud,
  RefreshCw,
  Lock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import { LeaderboardEntry, UserProgress } from '../types';
import { downloadEncryptedSaveFile, readAndDecryptSaveFile } from '../services/crypto';
import { restoreCloudBackup, saveCloudBackup, syncOfflineData } from '../services/api';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  leaderboard: LeaderboardEntry[];
  progress: UserProgress;
  offlineQueueCount: number;
  onProgressUpdated: (newProgress: UserProgress) => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  onClose,
  leaderboard,
  progress,
  offlineQueueCount,
  onProgressUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'RANKS' | 'BACKUP'>('RANKS');
  const [cloudMessage, setCloudMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  if (!isOpen) return null;

  const handleCloudSave = async () => {
    setIsCloudLoading(true);
    setCloudMessage(null);
    const res = await saveCloudBackup(progress);
    setIsCloudLoading(false);
    if (res.success) {
      setCloudMessage({ type: 'success', text: 'Encrypted progress backed up to cloud successfully!' });
    } else {
      setCloudMessage({ type: 'error', text: res.error || 'Cloud backup failed' });
    }
  };

  const handleCloudRestore = async () => {
    setIsCloudLoading(true);
    setCloudMessage(null);
    const res = await restoreCloudBackup(progress.userId);
    setIsCloudLoading(false);
    if (res.success && res.backupEncryptedData) {
      setCloudMessage({ type: 'success', text: 'Cloud backup recovered and restored!' });
    } else {
      setCloudMessage({ type: 'error', text: res.error || 'No cloud backup found for this User ID' });
    }
  };

  const handleLocalFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const decrypted = await readAndDecryptSaveFile(file);
    if (decrypted) {
      onProgressUpdated(decrypted);
      setCloudMessage({ type: 'success', text: 'Local encrypted save imported successfully!' });
    } else {
      setCloudMessage({ type: 'error', text: 'Invalid or corrupted encrypted save file' });
    }
  };

  const handleCopyUserId = () => {
    navigator.clipboard.writeText(progress.userId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold text-white font-mono tracking-tight">GLOBAL LEADERBOARD & BACKUP</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex bg-slate-950 px-6 pt-3 border-b border-slate-800/60 gap-4">
          <button
            onClick={() => setActiveTab('RANKS')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'RANKS'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Global Rankings ({leaderboard.length})
          </button>
          <button
            onClick={() => setActiveTab('BACKUP')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all ${
              activeTab === 'BACKUP'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Encrypted Save & Cloud Sync
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {/* GLOBAL RANKINGS TAB */}
          {activeTab === 'RANKS' && (
            <div className="space-y-3">
              {leaderboard.length === 0 ? (
                <div className="text-center py-10 text-slate-500">
                  <Trophy className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>No high scores submitted yet. Play a game to set the first record!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((item, index) => {
                    const rank = index + 1;
                    const isTop1 = rank === 1;
                    const isTop2 = rank === 2;
                    const isTop3 = rank === 3;

                    return (
                      <div
                        key={item.id || index}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                          isTop1
                            ? 'bg-amber-950/30 border-amber-500/50 text-amber-200'
                            : isTop2
                            ? 'bg-slate-800/60 border-slate-600 text-slate-200'
                            : isTop3
                            ? 'bg-orange-950/30 border-orange-600/40 text-orange-200'
                            : 'bg-slate-950/50 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-xl font-bold font-mono text-xs flex items-center justify-center ${
                              isTop1
                                ? 'bg-amber-500 text-slate-950'
                                : isTop2
                                ? 'bg-slate-300 text-slate-950'
                                : isTop3
                                ? 'bg-orange-500 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            #{rank}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-white">{item.playerName}</span>
                              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-md text-slate-400 border border-slate-700">
                                {item.skin || 'Classic Green'}
                              </span>
                            </div>
                            <span className="text-xs text-slate-500">
                              Length: {item.length} | {item.theme || 'Cyberpunk'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-lg font-black font-mono text-amber-400">{item.score}</span>
                          <span className="block text-[10px] text-slate-500">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ENCRYPTED SAVE & CLOUD BACKUP TAB */}
          {activeTab === 'BACKUP' && (
            <div className="space-y-6">
              {/* Cloud Sync Status Notification */}
              {cloudMessage && (
                <div
                  className={`p-3.5 rounded-2xl border flex items-center gap-2 text-xs font-semibold ${
                    cloudMessage.type === 'success'
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                      : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                  }`}
                >
                  {cloudMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  <span>{cloudMessage.text}</span>
                </div>
              )}

              {/* User Cloud ID Display */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Your Cloud Account ID
                </span>
                <div className="flex items-center justify-between bg-slate-900 px-3 py-2 rounded-xl border border-slate-800">
                  <span className="font-mono text-xs text-cyan-300 truncate">{progress.userId}</span>
                  <button
                    onClick={handleCopyUserId}
                    className="p-1 text-slate-400 hover:text-white transition-all ml-2"
                    title="Copy Cloud ID"
                  >
                    {copiedId ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Cloud Backup & Restore Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleCloudSave}
                  disabled={isCloudLoading}
                  className="py-3 px-4 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg"
                >
                  <Cloud className="w-4 h-4" />
                  <span>{isCloudLoading ? 'Backing Up...' : 'Save Cloud Backup'}</span>
                </button>

                <button
                  onClick={handleCloudRestore}
                  disabled={isCloudLoading}
                  className="py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCw className={`w-4 h-4 ${isCloudLoading ? 'animate-spin' : ''}`} />
                  <span>Restore Cloud Backup</span>
                </button>
              </div>

              {/* Encrypted Local Save File (Download / Import) */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Lock className="w-4 h-4" />
                  <h4 className="font-bold text-sm text-white">Local AES-256 Encrypted JSON File</h4>
                </div>
                <p className="text-xs text-slate-400">
                  Export or import your complete progression data as an encrypted local JSON file. Securely transfer your high scores, coins, and unlocked skins across any device.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => downloadEncryptedSaveFile(progress)}
                    className="py-2.5 px-4 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-2 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Encrypted JSON</span>
                  </button>

                  <label className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import JSON File</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleLocalFileImport}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Offline Score Queue */}
              {offlineQueueCount > 0 && (
                <div className="bg-amber-950/30 border border-amber-500/40 p-4 rounded-2xl flex items-center justify-between">
                  <div className="text-xs text-amber-200">
                    <strong className="block font-bold text-amber-400">Offline Scores Cached</strong>
                    <span>{offlineQueueCount} game scores waiting to sync to the global server.</span>
                  </div>
                  <button
                    onClick={async () => {
                      const res = await syncOfflineData(progress);
                      if (res.success) {
                        setCloudMessage({ type: 'success', text: `Synced ${res.syncedCount} offline scores!` });
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-all shrink-0"
                  >
                    Sync Now
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
