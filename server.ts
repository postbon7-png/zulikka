import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import type {
  AvatarConfig,
  ChatMessage,
  CityId,
  PlayerProfile,
  RemotePlayerState,
  RoomProgressState,
} from './src/types/game.ts';
import { UZBEK_CHALLENGES } from './src/world/challenges.ts';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

interface PersistedRoom {
  code: string;
  hostId: string;
  createdAt: number;
  messages: ChatMessage[];
  progress?: RoomProgressState;
}

function emptyProgress(): RoomProgressState {
  return {
    completedIds: [],
    collectedGemIds: [],
    visitedCities: [],
    points: 0,
  };
}

interface StoreData {
  profiles: Record<string, PlayerProfile>;
  rooms: Record<string, PersistedRoom>;
}

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = { profiles: {}, rooms: {} };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    return {
      profiles: parsed.profiles || {},
      rooms: parsed.rooms || {},
    };
  } catch {
    return { profiles: {}, rooms: {} };
  }
}

let store: StoreData = ensureStore();
let saveTimer: NodeJS.Timeout | null = null;

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
    } catch (err) {
      console.error('Failed to persist store:', err);
    }
  }, 400);
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  if (store.rooms[code]) return generateRoomCode();
  return code;
}

interface RoomSession {
  code: string;
  players: Map<string, RemotePlayerState>;
  sockets: Map<string, WebSocket>;
}

const activeRooms = new Map<string, RoomSession>();

function getOrCreateActiveRoom(code: string): RoomSession | null {
  const normalized = code.trim().toUpperCase();
  const persisted = store.rooms[normalized];
  if (!persisted) return null;
  let session = activeRooms.get(normalized);
  if (!session) {
    session = {
      code: normalized,
      players: new Map(),
      sockets: new Map(),
    };
    activeRooms.set(normalized, session);
  }
  return session;
}

function broadcastToRoom(
  session: RoomSession,
  payload: unknown,
  excludePlayerId?: string
) {
  const serialized = JSON.stringify(payload);
  for (const [pid, ws] of session.sockets.entries()) {
    if (excludePlayerId && pid === excludePlayerId) continue;
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(serialized);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Profile login / upsert (persists avatar, name, favorite city)
  app.post('/api/profile', (req, res) => {
    const body = req.body as Partial<PlayerProfile>;
    const id =
      typeof body.id === 'string' && /^[a-zA-Z0-9_-]{4,64}$/.test(body.id)
        ? body.id
        : crypto.randomUUID();
    const existing = store.profiles[id];
    const now = Date.now();
    const cleanName =
      typeof body.name === 'string' && body.name.trim().length > 0
        ? body.name.trim().slice(0, 28)
        : existing?.name || 'Sayohatchi';
    const cleanEmail =
      typeof body.email === 'string'
        ? body.email.trim().slice(0, 80)
        : existing?.email || '';

    const profile: PlayerProfile = {
      id,
      name: cleanName,
      email: cleanEmail,
      avatar: (body.avatar as AvatarConfig) || existing?.avatar,
      favoriteCity: (body.favoriteCity as CityId) || existing?.favoriteCity || 'samarkand',
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    store.profiles[id] = profile;
    scheduleSave();
    res.json({ profile });
  });

  // Lookup existing profile by ID or email
  app.get('/api/profile/:id', (req, res) => {
    const profile = store.profiles[req.params.id];
    if (!profile) {
      res.status(404).json({ error: 'Profil topilmadi' });
      return;
    }
    res.json({ profile });
  });

  app.post('/api/profile/lookup', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email) {
      res.status(400).json({ error: 'Elektron pochta kiritilishi shart' });
      return;
    }
    const found = Object.values(store.profiles).find(
      (p) => p.email.toLowerCase() === email
    );
    if (!found) {
      res.status(404).json({ error: 'Bu pochta boʻyicha profil topilmadi' });
      return;
    }
    res.json({ profile: found });
  });

  // Create private room
  app.post('/api/rooms', (req, res) => {
    const hostId = typeof req.body?.hostId === 'string' ? req.body.hostId : 'host';
    const code = generateRoomCode();
    store.rooms[code] = {
      code,
      hostId,
      createdAt: Date.now(),
      messages: [],
      progress: emptyProgress(),
    };
    scheduleSave();
    getOrCreateActiveRoom(code);
    res.json({ room: { code, hostId, createdAt: store.rooms[code].createdAt } });
  });

  // Verify / get room info
  app.get('/api/rooms/:code', (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const room = store.rooms[code];
    if (!room) {
      res.status(404).json({ error: 'Xona topilmadi. Taklif kodini tekshiring.' });
      return;
    }
    const active = activeRooms.get(code);
    const onlineCount = active
      ? Array.from(active.players.values()).filter((p) => p.online).length
      : 0;
    res.json({
      room: {
        code: room.code,
        hostId: room.hostId,
        createdAt: room.createdAt,
        onlineCount,
      },
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let joinedRoomCode: string | null = null;
    let joinedPlayerId: string | null = null;

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = msg.type;

      if (type === 'join_room') {
        const roomCode = String(msg.roomCode || '').trim().toUpperCase();
        const player = msg.player as RemotePlayerState | undefined;
        if (!roomCode || !player?.id) {
          ws.send(JSON.stringify({ type: 'error', message: 'Xona yoki oʻyinchi maʼlumotlari notoʻgʻri' }));
          return;
        }
        const session = getOrCreateActiveRoom(roomCode);
        if (!session) {
          ws.send(JSON.stringify({ type: 'error', message: 'Bunday xona kodi mavjud emas' }));
          return;
        }

        joinedRoomCode = roomCode;
        joinedPlayerId = player.id;

        const cleanPlayer: RemotePlayerState = {
          ...player,
          online: true,
          lastSeen: Date.now(),
        };

        session.players.set(player.id, cleanPlayer);
        session.sockets.set(player.id, ws);

        // Send initial room snapshot + chat history + challenge progress to joining player
        const persistedRoom = store.rooms[roomCode];
        if (persistedRoom && !persistedRoom.progress) {
          persistedRoom.progress = emptyProgress();
        }
        ws.send(
          JSON.stringify({
            type: 'room_state',
            roomCode,
            players: Array.from(session.players.values()),
            messages: persistedRoom ? persistedRoom.messages.slice(-60) : [],
            progress: persistedRoom?.progress || emptyProgress(),
          })
        );

        // Notify everyone else in the room
        broadcastToRoom(
          session,
          {
            type: 'player_joined',
            player: cleanPlayer,
          },
          player.id
        );
        return;
      }

      if (!joinedRoomCode || !joinedPlayerId) return;
      const session = activeRooms.get(joinedRoomCode);
      if (!session) return;

      if (type === 'player_update') {
        const existing = session.players.get(joinedPlayerId);
        if (!existing) return;
        const patch = msg.state as Partial<RemotePlayerState>;
        const updated: RemotePlayerState = {
          ...existing,
          x: typeof patch.x === 'number' ? patch.x : existing.x,
          y: typeof patch.y === 'number' ? patch.y : existing.y,
          z: typeof patch.z === 'number' ? patch.z : existing.z,
          rotY: typeof patch.rotY === 'number' ? patch.rotY : existing.rotY,
          cityId: (patch.cityId as CityId) || existing.cityId,
          animation: patch.animation || existing.animation,
          avatar: patch.avatar || existing.avatar,
          name: typeof patch.name === 'string' ? patch.name.slice(0, 28) : existing.name,
          partnerTargetId:
            patch.partnerTargetId !== undefined
              ? patch.partnerTargetId
              : existing.partnerTargetId,
          online: true,
          lastSeen: Date.now(),
        };
        session.players.set(joinedPlayerId, updated);
        broadcastToRoom(
          session,
          {
            type: 'player_updated',
            player: updated,
          },
          joinedPlayerId
        );
        return;
      }

      if (type === 'chat_message') {
        const rawText = typeof msg.text === 'string' ? msg.text.trim().slice(0, 300) : '';
        if (!rawText) return;
        const player = session.players.get(joinedPlayerId);
        const chatMsg: ChatMessage = {
          id: crypto.randomUUID(),
          roomCode: joinedRoomCode,
          senderId: joinedPlayerId,
          senderName: player?.name || 'Sayohatchi',
          text: rawText,
          hasHeart: /❤️|♥️|💖|💕|💗|💓|💘|😍|🥰|😘/.test(rawText),
          createdAt: Date.now(),
        };
        const persistedRoom = store.rooms[joinedRoomCode];
        if (persistedRoom) {
          persistedRoom.messages.push(chatMsg);
          if (persistedRoom.messages.length > 150) {
            persistedRoom.messages = persistedRoom.messages.slice(-150);
          }
          scheduleSave();
        }
        broadcastToRoom(session, {
          type: 'chat_message',
          message: chatMsg,
        });
        return;
      }

      if (type === 'heart_burst') {
        const player = session.players.get(joinedPlayerId);
        if (!player) return;
        broadcastToRoom(session, {
          type: 'heart_burst',
          event: {
            id: crypto.randomUUID(),
            senderId: joinedPlayerId,
            x: player.x,
            y: player.y + 1.8,
            z: player.z,
            createdAt: Date.now(),
          },
        });
        return;
      }

      if (type === 'collect_gem') {
        const gemId = typeof msg.gemId === 'string' ? msg.gemId : '';
        const persistedRoom = store.rooms[joinedRoomCode];
        if (!gemId || !persistedRoom) return;
        if (!persistedRoom.progress) persistedRoom.progress = emptyProgress();
        if (!persistedRoom.progress.collectedGemIds.includes(gemId)) {
          persistedRoom.progress.collectedGemIds.push(gemId);
          persistedRoom.progress.points += 25;
          scheduleSave();
          broadcastToRoom(session, {
            type: 'progress_updated',
            progress: persistedRoom.progress,
            notice: `${session.players.get(joinedPlayerId)?.name || 'Sayohatchi'} Sevgi gavharini topdi (+25 ball)!`,
          });
        }
        return;
      }

      if (type === 'visit_city') {
        const cityId = msg.cityId as CityId | undefined;
        const persistedRoom = store.rooms[joinedRoomCode];
        if (!cityId || !persistedRoom) return;
        if (!persistedRoom.progress) persistedRoom.progress = emptyProgress();
        if (!persistedRoom.progress.visitedCities.includes(cityId)) {
          persistedRoom.progress.visitedCities.push(cityId);
          scheduleSave();
          broadcastToRoom(session, {
            type: 'progress_updated',
            progress: persistedRoom.progress,
          });
        }
        return;
      }

      if (type === 'complete_challenge') {
        const challengeId = typeof msg.challengeId === 'string' ? msg.challengeId : '';
        const def = UZBEK_CHALLENGES.find((c) => c.id === challengeId);
        const persistedRoom = store.rooms[joinedRoomCode];
        if (!def || !persistedRoom) return;
        if (!persistedRoom.progress) persistedRoom.progress = emptyProgress();
        if (!persistedRoom.progress.completedIds.includes(challengeId)) {
          persistedRoom.progress.completedIds.push(challengeId);
          persistedRoom.progress.points += def.rewardPoints;
          scheduleSave();
          broadcastToRoom(session, {
            type: 'progress_updated',
            progress: persistedRoom.progress,
            completedChallengeId: challengeId,
            completedBy: session.players.get(joinedPlayerId)?.name || 'Sayohatchi',
          });
        }
      }
    });

    ws.on('close', () => {
      if (!joinedRoomCode || !joinedPlayerId) return;
      const session = activeRooms.get(joinedRoomCode);
      if (!session) return;
      if (session.sockets.get(joinedPlayerId) === ws) {
        session.sockets.delete(joinedPlayerId);
        const existing = session.players.get(joinedPlayerId);
        if (existing) {
          const offlinePlayer: RemotePlayerState = {
            ...existing,
            online: false,
            lastSeen: Date.now(),
          };
          session.players.set(joinedPlayerId, offlinePlayer);
          broadcastToRoom(session, {
            type: 'player_status',
            player: offlinePlayer,
          });
        }
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`LOVE TRAVEL 3D server running on http://localhost:${PORT}`);
  });
}

startServer();
