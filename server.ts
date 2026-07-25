import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface ScoreEntry {
  id: string;
  playerName: string;
  score: number;
  length: number;
  theme: string;
  skin: string;
  timestamp: number;
}

interface CloudBackup {
  userId: string;
  encryptedData: string;
  updatedAt: number;
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// In-memory data store with disk persistence fallback
const DATA_FILE = path.join(process.cwd(), "game_data.json");

let globalLeaderboard: ScoreEntry[] = [];
let cloudBackups: Record<string, CloudBackup> = {};

// Load saved data if available
if (fs.existsSync(DATA_FILE)) {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    globalLeaderboard = parsed.leaderboard || [];
    cloudBackups = parsed.backups || {};
  } catch (err) {
    console.error("Error loading local server persistence file:", err);
  }
} else {
  // Initial seed data
  globalLeaderboard = [
    { id: "1", playerName: "ViperKing", score: 2850, length: 42, theme: "Cyberpunk City", skin: "Neon Glow", timestamp: Date.now() - 86400000 * 3 },
    { id: "2", playerName: "Ouroboros", score: 2310, length: 36, theme: "Deep Space", skin: "Prism Void", timestamp: Date.now() - 86400000 * 2 },
    { id: "3", playerName: "3DSnakeMaster", score: 1920, length: 30, theme: "Volcanic Cave", skin: "Dragon Scale", timestamp: Date.now() - 86400000 },
    { id: "4", playerName: "CyberPython", score: 1450, length: 24, theme: "Synthwave", skin: "Metallic Silver", timestamp: Date.now() - 3600000 * 5 },
    { id: "5", playerName: "PixelCobra", score: 1100, length: 18, theme: "Emerald Forest", skin: "Classic Green", timestamp: Date.now() - 3600000 * 2 }
  ];
}

function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ leaderboard: globalLeaderboard, backups: cloudBackups }, null, 2));
  } catch (err) {
    console.error("Failed to save server data file:", err);
  }
}

// API Routes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// GET Leaderboard
app.get("/api/leaderboard", (_req, res) => {
  const sorted = [...globalLeaderboard].sort((a, b) => b.score - a.score).slice(0, 50);
  res.json({ success: true, leaderboard: sorted });
});

// POST High Score
app.post("/api/leaderboard", (req, res) => {
  const { playerName, score, length, theme, skin } = req.body;
  if (!playerName || typeof score !== "number") {
    res.status(400).json({ success: false, error: "Invalid score submission" });
    return;
  }

  const newEntry: ScoreEntry = {
    id: "sc_" + Math.random().toString(36).substring(2, 9),
    playerName: String(playerName).substring(0, 20),
    score: Math.max(0, Math.floor(score)),
    length: Math.max(1, Math.floor(length || 1)),
    theme: theme || "Cyberpunk City",
    skin: skin || "Classic Green",
    timestamp: Date.now()
  };

  globalLeaderboard.push(newEntry);
  globalLeaderboard.sort((a, b) => b.score - a.score);
  if (globalLeaderboard.length > 100) {
    globalLeaderboard = globalLeaderboard.slice(0, 100);
  }

  saveData();
  res.json({ success: true, entry: newEntry, leaderboard: globalLeaderboard.slice(0, 50) });
});

// POST Save Cloud Backup (Encrypted payload)
app.post("/api/backup/save", (req, res) => {
  const { userId, encryptedData } = req.body;
  if (!userId || !encryptedData) {
    res.status(400).json({ success: false, error: "Missing userId or encrypted payload" });
    return;
  }

  cloudBackups[userId] = {
    userId,
    encryptedData,
    updatedAt: Date.now()
  };

  saveData();
  res.json({ success: true, message: "Cloud backup saved successfully", updatedAt: cloudBackups[userId].updatedAt });
});

// GET / POST Cloud Backup Retrieve
app.post("/api/backup/load", (req, res) => {
  const { userId } = req.body;
  if (!userId || !cloudBackups[userId]) {
    res.status(404).json({ success: false, error: "No cloud backup found for this User ID" });
    return;
  }

  res.json({ success: true, backup: cloudBackups[userId] });
});

// POST Batch Sync Offline Scores & Backup
app.post("/api/sync", (req, res) => {
  const { scores, userId, encryptedData } = req.body;
  let addedScores = 0;

  if (Array.isArray(scores)) {
    for (const sc of scores) {
      if (sc.score && sc.playerName) {
        globalLeaderboard.push({
          id: "sc_" + Math.random().toString(36).substring(2, 9),
          playerName: String(sc.playerName).substring(0, 20),
          score: Math.max(0, Math.floor(sc.score)),
          length: Math.max(1, Math.floor(sc.length || 1)),
          theme: sc.theme || "Cyberpunk City",
          skin: sc.skin || "Classic Green",
          timestamp: sc.timestamp || Date.now()
        });
        addedScores++;
      }
    }
    globalLeaderboard.sort((a, b) => b.score - a.score);
    if (globalLeaderboard.length > 100) {
      globalLeaderboard = globalLeaderboard.slice(0, 100);
    }
  }

  if (userId && encryptedData) {
    cloudBackups[userId] = {
      userId,
      encryptedData,
      updatedAt: Date.now()
    };
  }

  saveData();
  res.json({
    success: true,
    addedScores,
    leaderboard: globalLeaderboard.slice(0, 50),
    cloudBackupUpdated: Boolean(userId && encryptedData)
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`3D Snake Game Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
