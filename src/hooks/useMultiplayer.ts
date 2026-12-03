import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AnimationState,
  AvatarConfig,
  ChatMessage,
  CityId,
  HeartBurstEvent,
  PlayerProfile,
  RemotePlayerState,
  RoomProgressState,
} from '../types/game.ts';
import { DEFAULT_MALE_AVATAR } from '../types/game.ts';
import { getCityById, UZBEKISTAN_CITIES } from '../world/cities.ts';
import { getCityGemsChallengeId, getGemsForCity, UZBEK_CHALLENGES } from '../world/challenges.ts';
import { playChallengeSound, playGemSound } from '../world/sound.ts';

const EMPTY_PROGRESS: RoomProgressState = {
  completedIds: [],
  collectedGemIds: [],
  visitedCities: [],
  points: 0,
};

export interface ToastNotice {
  id: string;
  title: string;
  subtitle: string;
  points?: number;
}

const PROFILE_STORAGE_KEY = 'love_travel_3d_profile_id';

export function useMultiplayer() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<
    'disconnected' | 'connecting' | 'connected'
  >('disconnected');
  const [remotePlayers, setRemotePlayers] = useState<Record<string, RemotePlayerState>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [speechBubbles, setSpeechBubbles] = useState<Record<string, string>>({});
  const [heartBursts, setHeartBursts] = useState<HeartBurstEvent[]>([]);
  const [roomProgress, setRoomProgress] = useState<RoomProgressState>(EMPTY_PROGRESS);
  const [toastNotice, setToastNotice] = useState<ToastNotice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const bubbleTimersRef = useRef<Record<string, number>>({});
  const toastTimerRef = useRef<number | null>(null);
  const roomCodeRef = useRef<string | null>(null);
  const profileRef = useRef<PlayerProfile | null>(null);
  const progressRef = useRef<RoomProgressState>(EMPTY_PROGRESS);
  const sentChallengesRef = useRef<Set<string>>(new Set());
  const sentGemsRef = useRef<Set<string>>(new Set());
  const sentCitiesRef = useRef<Set<string>>(new Set());

  progressRef.current = roomProgress;

  roomCodeRef.current = roomCode;
  profileRef.current = profile;

  // Load persisted profile on boot
  useEffect(() => {
    const savedId = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!savedId) return;
    fetch(`/api/profile/${encodeURIComponent(savedId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.profile) {
          setProfile(data.profile as PlayerProfile);
        }
      })
      .catch(() => {});
  }, []);

  const showSpeechBubble = useCallback((playerId: string, text: string) => {
    setSpeechBubbles((prev) => ({ ...prev, [playerId]: text }));
    if (bubbleTimersRef.current[playerId]) {
      window.clearTimeout(bubbleTimersRef.current[playerId]);
    }
    bubbleTimersRef.current[playerId] = window.setTimeout(() => {
      setSpeechBubbles((prev) => {
        const next = { ...prev };
        delete next[playerId];
        return next;
      });
    }, 5200);
  }, []);

  const showToast = useCallback((notice: ToastNotice) => {
    setToastNotice(notice);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastNotice(null);
    }, 4200);
  }, []);

  const completeChallenge = useCallback((challengeId: string) => {
    if (
      progressRef.current.completedIds.includes(challengeId) ||
      sentChallengesRef.current.has(challengeId)
    ) {
      return;
    }
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;
    sentChallengesRef.current.add(challengeId);
    wsRef.current.send(
      JSON.stringify({
        type: 'complete_challenge',
        challengeId,
      })
    );
  }, []);

  const collectGem = useCallback((gemId: string) => {
    if (
      progressRef.current.collectedGemIds.includes(gemId) ||
      sentGemsRef.current.has(gemId)
    ) {
      return;
    }
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;
    sentGemsRef.current.add(gemId);
    playGemSound();
    wsRef.current.send(
      JSON.stringify({
        type: 'collect_gem',
        gemId,
      })
    );
  }, []);

  const visitCity = useCallback((cityId: CityId) => {
    if (
      progressRef.current.visitedCities.includes(cityId) ||
      sentCitiesRef.current.has(cityId)
    ) {
      return;
    }
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;
    sentCitiesRef.current.add(cityId);
    wsRef.current.send(
      JSON.stringify({
        type: 'visit_city',
        cityId,
      })
    );
  }, []);

  const addHeartBurst = useCallback((burst: HeartBurstEvent) => {
    setHeartBursts((prev) => [...prev.slice(-12), burst]);
    window.setTimeout(() => {
      setHeartBursts((prev) => prev.filter((b) => b.id !== burst.id));
    }, 3200);
  }, []);

  const saveProfile = useCallback(
    async (payload: {
      id?: string;
      name: string;
      email?: string;
      avatar: AvatarConfig;
      favoriteCity?: CityId;
    }): Promise<PlayerProfile> => {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: payload.id || profileRef.current?.id || localStorage.getItem(PROFILE_STORAGE_KEY),
          name: payload.name,
          email: payload.email ?? profileRef.current?.email ?? '',
          avatar: payload.avatar,
          favoriteCity: payload.favoriteCity || profileRef.current?.favoriteCity || 'samarkand',
        }),
      });
      if (!res.ok) {
        throw new Error('Oʻyinchi profilini saqlab boʻlmadi');
      }
      const data = await res.json();
      const saved = data.profile as PlayerProfile;
      localStorage.setItem(PROFILE_STORAGE_KEY, saved.id);
      setProfile(saved);

      // Sync avatar/name live if currently in a room
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'player_update',
            state: {
              name: saved.name,
              avatar: saved.avatar,
            },
          })
        );
      }
      return saved;
    },
    []
  );

  const lookupProfileByEmail = useCallback(async (email: string): Promise<PlayerProfile | null> => {
    const res = await fetch('/api/profile/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.profile) {
      const found = data.profile as PlayerProfile;
      localStorage.setItem(PROFILE_STORAGE_KEY, found.id);
      setProfile(found);
      return found;
    }
    return null;
  }, []);

  const connectToRoom = useCallback(
    (code: string, playerProfile: PlayerProfile, initialCity: CityId) => {
      const cleanCode = code.trim().toUpperCase();
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      setError(null);
      setConnectionState('connecting');
      setRoomCode(cleanCode);

      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      wsRef.current = ws;

      const city = getCityById(initialCity);

      ws.onopen = () => {
        setConnectionState('connected');
        const initialPlayer: RemotePlayerState = {
          id: playerProfile.id,
          name: playerProfile.name,
          online: true,
          cityId: city.id,
          x: city.spawn[0],
          y: city.spawn[1],
          z: city.spawn[2],
          rotY: Math.PI,
          animation: 'idle',
          avatar: playerProfile.avatar || DEFAULT_MALE_AVATAR,
          lastSeen: Date.now(),
        };
        ws.send(
          JSON.stringify({
            type: 'join_room',
            roomCode: cleanCode,
            player: initialPlayer,
          })
        );
      };

      ws.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(event.data) as Record<string, unknown>;
        } catch {
          return;
        }

        if (data.type === 'error') {
          setError(String(data.message || 'Connection error'));
          return;
        }

        if (data.type === 'room_state') {
          const list = (data.players as RemotePlayerState[]) || [];
          const map: Record<string, RemotePlayerState> = {};
          for (const p of list) {
            if (p.id !== playerProfile.id) {
              map[p.id] = p;
            }
          }
          setRemotePlayers(map);
          setMessages((data.messages as ChatMessage[]) || []);
          const prog = (data.progress as RoomProgressState) || EMPTY_PROGRESS;
          setRoomProgress(prog);
          sentChallengesRef.current = new Set(prog.completedIds);
          sentGemsRef.current = new Set(prog.collectedGemIds);
          sentCitiesRef.current = new Set(prog.visitedCities);
          return;
        }

        if (data.type === 'progress_updated') {
          const prog = data.progress as RoomProgressState;
          if (!prog) return;
          setRoomProgress(prog);
          // Check per-city 3-gem completion
          for (const city of UZBEKISTAN_CITIES) {
            const cityGems = getGemsForCity(city.id);
            const collectedInCity = cityGems.filter((g) => prog.collectedGemIds.includes(g.id)).length;
            if (collectedInCity >= cityGems.length) {
              completeChallenge(getCityGemsChallengeId(city.id));
            }
          }

          const chId = data.completedChallengeId as string | undefined;
          if (chId) {
            const def = UZBEK_CHALLENGES.find((c) => c.id === chId);
            if (def) {
              playChallengeSound();
              showToast({
                id: `${chId}-${Date.now()}`,
                title: `Shart bajarildi: ${def.title}`,
                subtitle: `${String(data.completedBy || 'Sayohatchi')} · ${def.description}`,
                points: def.rewardPoints,
              });
            }
          } else if (typeof data.notice === 'string') {
            showToast({
              id: `notice-${Date.now()}`,
              title: 'Gavhar topildi!',
              subtitle: data.notice,
              points: 25,
            });
          }
          return;
        }

        if (data.type === 'player_joined' || data.type === 'player_updated' || data.type === 'player_status') {
          const p = data.player as RemotePlayerState;
          if (!p || p.id === playerProfile.id) return;
          setRemotePlayers((prev) => ({ ...prev, [p.id]: p }));
          return;
        }

        if (data.type === 'chat_message') {
          const msg = data.message as ChatMessage;
          if (!msg) return;
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev.slice(-149), msg];
          });
          showSpeechBubble(msg.senderId, msg.text);
          if (msg.hasHeart) {
            setRemotePlayers((curr) => {
              const target = curr[msg.senderId];
              if (target) {
                addHeartBurst({
                  id: msg.id,
                  senderId: msg.senderId,
                  x: target.x,
                  y: target.y + 1.85,
                  z: target.z,
                  createdAt: Date.now(),
                });
              }
              return curr;
            });
          }
          return;
        }

        if (data.type === 'heart_burst') {
          const ev = data.event as HeartBurstEvent;
          if (ev) addHeartBurst(ev);
        }
      };

      ws.onclose = () => {
        setConnectionState('disconnected');
      };

      ws.onerror = () => {
        setError('WebSocket aloqasi uzildi.');
      };
    },
    [addHeartBurst, showSpeechBubble]
  );

  const createRoom = useCallback(
    async (playerProfile: PlayerProfile, initialCity: CityId): Promise<string> => {
      setError(null);
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostId: playerProfile.id }),
      });
      if (!res.ok) throw new Error('Xona yaratib boʻlmadi');
      const data = await res.json();
      const code = data.room.code as string;
      connectToRoom(code, playerProfile, initialCity);
      return code;
    },
    [connectToRoom]
  );

  const joinRoom = useCallback(
    async (code: string, playerProfile: PlayerProfile, initialCity: CityId): Promise<void> => {
      setError(null);
      const clean = code.trim().toUpperCase();
      if (!clean) throw new Error('Iltimos, taklif kodini kiriting');
      const res = await fetch(`/api/rooms/${encodeURIComponent(clean)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Xona topilmadi');
      }
      connectToRoom(clean, playerProfile, initialCity);
    },
    [connectToRoom]
  );

  const leaveRoom = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setRoomCode(null);
    setRemotePlayers({});
    setMessages([]);
    setRoomProgress(EMPTY_PROGRESS);
    sentChallengesRef.current.clear();
    sentGemsRef.current.clear();
    sentCitiesRef.current.clear();
    setConnectionState('disconnected');
  }, []);

  const syncPlayerTransform = useCallback(
    (state: {
      x: number;
      y: number;
      z: number;
      rotY: number;
      cityId: CityId;
      animation: AnimationState;
      partnerTargetId?: string | null;
    }) => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) return;
      wsRef.current.send(
        JSON.stringify({
          type: 'player_update',
          state,
        })
      );
    },
    []
  );

  const sendChatMessage = useCallback(
    (text: string, localPos?: { x: number; y: number; z: number }, cityId?: CityId) => {
      const clean = text.trim();
      if (!clean || wsRef.current?.readyState !== WebSocket.OPEN) return;
      wsRef.current.send(
        JSON.stringify({
          type: 'chat_message',
          text: clean,
        })
      );
      if (/❤️|♥️|💖|💕|💗|💓|💘|😍|🥰|😘/.test(clean)) {
        if (cityId && (cityId === 'tashkent' || cityId === 'samarkand' || cityId === 'khiva' || cityId === 'shahrisabz')) {
          completeChallenge(`ch_${cityId}_romance`);
        }
        if (localPos && profileRef.current) {
          addHeartBurst({
            id: `${Date.now()}-local`,
            senderId: profileRef.current.id,
            x: localPos.x,
            y: localPos.y + 1.85,
            z: localPos.z,
            createdAt: Date.now(),
          });
        }
      }
    },
    [addHeartBurst, completeChallenge]
  );

  const sendHeartBurst = useCallback(
    (localPos: { x: number; y: number; z: number }, cityId?: CityId) => {
      if (cityId && (cityId === 'tashkent' || cityId === 'samarkand' || cityId === 'khiva' || cityId === 'shahrisabz')) {
        completeChallenge(`ch_${cityId}_romance`);
      }
      if (profileRef.current) {
        addHeartBurst({
          id: `${Date.now()}-${Math.random()}`,
          senderId: profileRef.current.id,
          x: localPos.x,
          y: localPos.y + 1.85,
          z: localPos.z,
          createdAt: Date.now(),
        });
      }
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'heart_burst' }));
      }
    },
    [addHeartBurst, completeChallenge]
  );

  useEffect(() => {
    return () => {
      if (wsRef.current) wsRef.current.close();
      Object.values(bubbleTimersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return {
    profile,
    roomCode,
    connectionState,
    remotePlayers,
    messages,
    speechBubbles,
    heartBursts,
    roomProgress,
    toastNotice,
    error,
    setError,
    saveProfile,
    lookupProfileByEmail,
    createRoom,
    joinRoom,
    leaveRoom,
    syncPlayerTransform,
    sendChatMessage,
    sendHeartBurst,
    collectGem,
    visitCity,
    completeChallenge,
  };
}
