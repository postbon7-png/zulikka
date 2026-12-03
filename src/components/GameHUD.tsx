import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Download,
  Gem,
  Heart,
  LogOut,
  MapPin,
  MessageCircle,
  Music,
  Send,
  Shirt,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AnimationState,
  AvatarConfig,
  ChallengeCategory,
  ChatMessage,
  CityId,
  RemotePlayerState,
  RoomProgressState,
} from '../types/game.ts';
import { getCityById, UZBEKISTAN_CITIES } from '../world/cities.ts';
import {
  getChallengesForCity,
  getCityGemsChallengeId,
  getGemsForCity,
  getJourneyRank,
} from '../world/challenges.ts';
import type { ToastNotice } from '../hooks/useMultiplayer.ts';
import { isSoundMuted, setSoundMuted } from '../world/sound.ts';
import type { MobileInputState } from '../world/GameScene.tsx';
import { AvatarCustomizer } from './AvatarCustomizer.tsx';

interface GameHUDProps {
  roomCode: string;
  connectionState: 'disconnected' | 'connecting' | 'connected';
  localName: string;
  localAvatar: AvatarConfig;
  currentCityId: CityId;
  remotePlayers: RemotePlayerState[];
  messages: ChatMessage[];
  activeEmote: AnimationState | null;
  roomProgress: RoomProgressState;
  toastNotice: ToastNotice | null;
  onTriggerEmote: (emote: AnimationState) => void;
  onTeleportCity: (cityId: CityId) => void;
  onSendMessage: (text: string) => void;
  onSendHeartBurst: () => void;
  onUpdateAvatar: (next: AvatarConfig) => void;
  onLeaveRoom: () => void;
  mobileInputRef: React.MutableRefObject<MobileInputState>;
  photoMode: boolean;
  onSetPhotoMode: (enabled: boolean) => void;
  onCapturePhoto: () => string | null;
}

const QUICK_EMOJIS = ['❤️', '😍', '🌹', '✨', '😘', '🕌', '📸'];

export const GameHUD: React.FC<GameHUDProps> = ({
  roomCode,
  connectionState,
  localName,
  localAvatar,
  currentCityId,
  remotePlayers,
  messages,
  activeEmote,
  roomProgress,
  toastNotice,
  onTriggerEmote,
  onTeleportCity,
  onSendMessage,
  onSendHeartBurst,
  onUpdateAvatar,
  onLeaveRoom,
  mobileInputRef,
  photoMode,
  onSetPhotoMode,
  onCapturePhoto,
}) => {
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [drawer, setDrawer] = useState<'none' | 'cities' | 'wardrobe' | 'chat' | 'challenges'>('challenges');
  const [challengeFilter, setChallengeFilter] = useState<'all' | ChallengeCategory>('all');
  const [soundOff, setSoundOff] = useState(() => isSoundMuted());
  const [chatInput, setChatInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [capturedImg, setCapturedImg] = useState<string | null>(null);
  const [sprintLocked, setSprintLocked] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const joyBaseRef = useRef<HTMLDivElement>(null);
  const [joyOffset, setJoyOffset] = useState({ x: 0, y: 0 });
  const joyTouchIdRef = useRef<number | null>(null);

  const currentCity = getCityById(currentCityId);
  const cityChallenges = getChallengesForCity(currentCityId);
  const cityGems = getGemsForCity(currentCityId);
  const cityGemsCollected = cityGems.filter((g) =>
    roomProgress.collectedGemIds.includes(g.id)
  ).length;
  const cityCompletedCount = cityChallenges.filter((c) =>
    roomProgress.completedIds.includes(c.id)
  ).length;
  const onlinePartner = remotePlayers.find((p) => p.online) || remotePlayers[0];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, drawer]);

  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}/?room=${roomCode}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendMessage(chatInput);
    setChatInput('');
  };

  const handleTakeSnapshot = () => {
    const dataUrl = onCapturePhoto();
    if (dataUrl) {
      setCapturedImg(dataUrl);
    }
  };

  const handleDownloadPostcard = () => {
    if (!capturedImg) return;
    const link = document.createElement('a');
    link.href = capturedImg;
    link.download = `love-travel-3d-${currentCity.id}-${roomCode}.png`;
    link.click();
  };

  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    joyTouchIdRef.current = e.pointerId;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyTouchIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyTouchIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    joyTouchIdRef.current = null;
    setJoyOffset({ x: 0, y: 0 });
    mobileInputRef.current.moveX = 0;
    mobileInputRef.current.moveY = 0;
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    if (!joyBaseRef.current) return;
    const rect = joyBaseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.4;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyOffset({ x: dx, y: dy });
    mobileInputRef.current.moveX = dx / maxR;
    mobileInputRef.current.moveY = -dy / maxR;
  };

  if (photoMode) {
    return (
      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
        <div className="flex justify-between items-start pointer-events-auto">
          <div className="px-4 py-2 rounded-xl bg-slate-950/85 border border-white/15 text-xs text-slate-200">
            <span className="font-display text-base font-bold text-white mr-2">LOVE TRAVEL 3D</span>
            <span>{currentCity.name} · {currentCity.subtitle}</span>
          </div>
          <button
            type="button"
            onClick={() => onSetPhotoMode(false)}
            className="px-3 py-2 rounded-xl bg-slate-950/85 border border-white/15 text-xs font-semibold text-white hover:bg-slate-900"
          >
            Surat rejimidan chiqish
          </button>
        </div>

        {!capturedImg && (
          <div className="flex justify-center pointer-events-auto">
            <button
              type="button"
              onClick={handleTakeSnapshot}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold shadow-xl"
            >
              <Camera className="w-4 h-4" />
              <span>Suratga olish</span>
            </button>
          </div>
        )}

        {capturedImg && (
          <div className="fixed inset-0 z-30 bg-slate-950/85 flex items-center justify-center p-4 pointer-events-auto">
            <div className="max-w-lg w-full bg-slate-900 border border-white/15 rounded-2xl p-4 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-white">
                  {currentCity.name} xotira surati
                </h3>
                <button
                  type="button"
                  onClick={() => setCapturedImg(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-xl overflow-hidden border border-white/10 bg-black">
                <img src={capturedImg} alt="Oʻzbekiston sayohatidan romantik surat" className="w-full h-auto" />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>
                  {localName}
                  {onlinePartner ? ` va ${onlinePartner.name}` : ''} · {currentCity.subtitle}
                </span>
                <button
                  type="button"
                  onClick={handleDownloadPostcard}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold"
                >
                  <Download className="w-4 h-4" />
                  <span>Suratni saqlash</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Yuqori panel */}
      <header className="flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
        <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-slate-950/90 border border-white/12 shadow-lg">
          <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
            LOVE TRAVEL 3D
          </span>
          <span className="hidden sm:inline text-white/25">|</span>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-200 whitespace-nowrap">
            <MapPin className="w-3.5 h-3.5 text-teal-400" />
            <span className="font-semibold">{currentCity.name}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-300">{currentCity.subtitle}</span>
          </div>
        </div>

        {/* Xona kodi, ball va sherik holati */}
        <div className="flex items-center gap-2 sm:gap-3 px-3.5 py-2 rounded-xl bg-slate-950/90 border border-white/12 shadow-lg text-xs">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="flex items-center gap-1.5 font-mono font-semibold text-teal-300 hover:text-teal-200 whitespace-nowrap"
            title="Taklif havolasini nusxalash"
          >
            <span>Xona {roomCode}</span>
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <span className="text-white/20">·</span>
          <button
            type="button"
            onClick={() => setDrawer('challenges')}
            className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold tabular-nums whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5" />
            <span>{roomProgress.points} ball</span>
          </button>
          <span className="text-white/20 hidden sm:inline">·</span>
          <div className="hidden sm:flex items-center gap-1.5 whitespace-nowrap">
            <Users className="w-3.5 h-3.5 text-rose-400" />
            {onlinePartner ? (
              <span className="text-slate-200">
                {onlinePartner.name} ({onlinePartner.online ? 'Onlayn' : 'Oflayn'})
              </span>
            ) : (
              <span className="text-slate-400">
                {connectionState === 'connected' ? 'Sherik kutilmoqda' : 'Ulanmoqda...'}
              </span>
            )}
          </div>
        </div>

        {/* Yuqori oʻng tugmalar */}
        <div className="flex items-center gap-1 bg-slate-950/90 border border-white/12 p-1 rounded-xl shadow-lg">
          <button
            type="button"
            onClick={() => setDrawer(drawer === 'challenges' ? 'none' : 'challenges')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              drawer === 'challenges' ? 'bg-amber-600 text-white' : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{currentCity.name} shartlari ({cityCompletedCount}/{cityChallenges.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawer(drawer === 'cities' ? 'none' : 'cities')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              drawer === 'cities' ? 'bg-teal-600 text-white' : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Shaharlar</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawer(drawer === 'wardrobe' ? 'none' : 'wardrobe')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              drawer === 'wardrobe' ? 'bg-rose-600 text-white' : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Qiyofa</span>
          </button>
          <button
            type="button"
            onClick={() => setDrawer(drawer === 'chat' ? 'none' : 'chat')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              drawer === 'chat' ? 'bg-teal-600 text-white' : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Suhbat</span>
          </button>
          <button
            type="button"
            onClick={() => onSetPhotoMode(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Surat</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !soundOff;
              setSoundOff(next);
              setSoundMuted(next);
            }}
            title={soundOff ? 'Ovozni yoqish' : 'Ovozni oʻchirish'}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {soundOff ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onLeaveRoom}
            title="Xonadan chiqish"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Shart bajarilganda chiquvchi bildirishnoma */}
      {toastNotice && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 max-w-md w-[90vw] bg-slate-950/95 border border-amber-400/50 rounded-2xl px-4 py-3 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-amber-300">{toastNotice.title}</div>
                <div className="text-xs text-slate-200 mt-0.5">{toastNotice.subtitle}</div>
              </div>
            </div>
            {toastNotice.points && (
              <span className="text-xs font-bold text-emerald-300 tabular-nums whitespace-nowrap">
                +{toastNotice.points} ball
              </span>
            )}
          </div>
        </div>
      )}

      {/* Yon oynalar */}
      <div className="flex-1 relative my-2">
        {drawer === 'challenges' && (
          <div className="pointer-events-auto absolute top-1 left-0 w-full max-w-md bg-slate-950/95 border border-white/15 rounded-2xl p-4 shadow-2xl space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  {currentCity.name} shartlari
                </h2>
                <div className="text-xs text-slate-400 mt-0.5">
                  {currentCity.subtitle}
                  <span className="mx-1.5">·</span>
                  <span className="text-amber-300 font-semibold">{getJourneyRank(roomProgress.points)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Shahar statistikasi */}
            <div className="grid grid-cols-3 gap-2 text-center bg-slate-900/90 border border-white/10 rounded-xl p-2.5 text-xs">
              <div>
                <div className="text-slate-400">{currentCity.name}</div>
                <div className="font-bold text-white tabular-nums mt-0.5">
                  {cityCompletedCount}/{cityChallenges.length} shart
                </div>
              </div>
              <div className="border-x border-white/10">
                <div className="text-slate-400 flex items-center justify-center gap-1">
                  <Gem className="w-3 h-3 text-rose-400" />
                  <span>Gavharlar</span>
                </div>
                <div className="font-bold text-white tabular-nums mt-0.5">
                  {cityGemsCollected}/{cityGems.length}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Umumiy ball</div>
                <div className="font-bold text-amber-300 tabular-nums mt-0.5">
                  {roomProgress.points}
                </div>
              </div>
            </div>

            {/* Kategoriya filtrlari */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10">
              {(
                [
                  { id: 'all', label: 'Barchasi' },
                  { id: 'travel', label: 'Sayohat' },
                  { id: 'romance', label: 'Romantika' },
                  { id: 'skill', label: 'Mahorat' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChallengeFilter(tab.id)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    challengeFilter === tab.id
                      ? 'bg-teal-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Faqat tanlangan shahar shartlari */}
            <div className="space-y-2 max-h-[44vh] overflow-y-auto pr-1">
              {cityChallenges
                .filter((c) => challengeFilter === 'all' || c.category === challengeFilter)
                .map((ch) => {
                  const done = roomProgress.completedIds.includes(ch.id);
                  let currentVal = done ? ch.targetCount : 0;
                  if (!done && ch.id === getCityGemsChallengeId(currentCityId)) {
                    currentVal = cityGemsCollected;
                  }
                  const pct = Math.round((currentVal / ch.targetCount) * 100);

                  return (
                    <div
                      key={ch.id}
                      className={`p-3 rounded-xl border transition-colors ${
                        done
                          ? 'bg-emerald-950/35 border-emerald-500/40'
                          : 'bg-slate-900/90 border-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Award className="w-4 h-4 text-amber-400 shrink-0" />
                          )}
                          <span className="text-xs font-semibold text-white">{ch.title}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-amber-300 tabular-nums whitespace-nowrap">
                          +{ch.rewardPoints} ball
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ch.description}</p>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              done ? 'bg-emerald-400' : 'bg-teal-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {done ? 'Bajarildi' : `${currentVal}/${ch.targetCount}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
        {drawer === 'cities' && (
          <div className="pointer-events-auto absolute top-1 left-0 w-full max-w-sm bg-slate-950/95 border border-white/15 rounded-2xl p-4 shadow-2xl space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">Oʻzbekiston shaharlari</h2>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-[55vh] overflow-y-auto pr-1">
              {UZBEKISTAN_CITIES.map((city) => {
                const isHere = city.id === currentCityId;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onTeleportCity(city.id);
                      setDrawer('none');
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-colors ${
                      isHere
                        ? 'bg-teal-600/20 border-teal-400 text-white'
                        : 'bg-slate-900/90 border-white/10 text-slate-200 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{city.name}</span>
                      <span className="text-[11px] text-teal-300 font-medium">
                        {isHere ? 'Hozirgi shahar' : 'Borish'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{city.subtitle}</div>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2">{city.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {drawer === 'wardrobe' && (
          <div className="pointer-events-auto absolute top-1 right-0 w-full max-w-sm bg-slate-950/95 border border-white/15 rounded-2xl p-4 shadow-2xl space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">Qahramonni sozlash</h2>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[58vh] overflow-y-auto pr-1">
              <AvatarCustomizer avatar={localAvatar} onChange={onUpdateAvatar} />
            </div>
          </div>
        )}

        {drawer === 'chat' && (
          <div className="pointer-events-auto absolute bottom-1 right-0 w-full max-w-xs sm:max-w-sm bg-slate-950/92 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in max-h-[44vh]">
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10">
              <span className="text-xs font-semibold text-white">Jonli romantik suhbat</span>
              <button
                type="button"
                onClick={() => setDrawer('none')}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-[120px]">
              {messages.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-6">
                  Sherigingizga salom yozing. Xabarlar 3D qahramoningiz tepasida ham koʻrinadi.
                </div>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="text-xs leading-relaxed">
                    <span className="font-semibold text-teal-300 mr-1.5">{m.senderName}:</span>
                    <span className="text-slate-100 break-words">{m.text}</span>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Tezkor emojilar */}
            <div className="flex items-center justify-between px-3 py-1.5 border-t border-white/10 bg-slate-900/70">
              {QUICK_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => onSendMessage(em)}
                  className="text-base hover:scale-125 transition-transform px-1"
                >
                  {em}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-1.5 p-2 border-t border-white/10">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                maxLength={300}
                placeholder="Xabar yozing..."
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                className="p-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Pastki boshqaruv paneli */}
      <div className="flex items-end justify-between gap-3">
        {/* Mobil boshqaruv */}
        <div className="flex items-center gap-2 pointer-events-auto sm:hidden">
          <div
            ref={joyBaseRef}
            onPointerDown={handleJoyStart}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyEnd}
            onPointerCancel={handleJoyEnd}
            className="w-24 h-24 rounded-full bg-slate-950/80 border border-white/20 relative flex items-center justify-center touch-none"
          >
            <div
              className="w-10 h-10 rounded-full bg-teal-500/80 border border-white/40 shadow-md"
              style={{
                transform: `translate(${joyOffset.x}px, ${joyOffset.y}px)`,
              }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                mobileInputRef.current.jumpRequested = true;
              }}
              className="px-3 py-2 rounded-lg bg-slate-950/85 border border-white/15 text-xs font-semibold text-white"
            >
              Sakrash
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !sprintLocked;
                setSprintLocked(next);
                mobileInputRef.current.sprint = next;
              }}
              className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                sprintLocked
                  ? 'bg-teal-600 border-teal-400 text-white'
                  : 'bg-slate-950/85 border-white/15 text-slate-200'
              }`}
            >
              Yugurish
            </button>
          </div>
        </div>

        {/* Yigʻiladigan pastki harakatlar paneli */}
        <div className="mx-auto flex flex-col items-center pointer-events-auto">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex items-center gap-1 px-3 py-1 rounded-t-lg bg-slate-950/90 border border-b-0 border-white/12 text-[11px] font-medium text-slate-300 hover:text-white"
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>{dockCollapsed ? 'Amallarni koʻrsatish' : 'Amallarni yashirish'}</span>
          </button>

          {!dockCollapsed && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/92 border border-white/15 shadow-2xl">
              <button
                type="button"
                onClick={() => onTriggerEmote('sit')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeEmote === 'sit'
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
              >
                Oʻtirish
              </button>
              <button
                type="button"
                onClick={() => onTriggerEmote('dance')}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeEmote === 'dance'
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>Raqs</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerEmote('hug')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeEmote === 'hug'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
              >
                Quchoqlash
              </button>
              <button
                type="button"
                onClick={() => onTriggerEmote('hold_hands')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeEmote === 'hold_hands'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-900 text-slate-200 hover:bg-slate-800'
                }`}
              >
                Qoʻl ushlash
              </button>
              <button
                type="button"
                onClick={onSendHeartBurst}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Sevgi yuborish</span>
              </button>
              <span className="hidden lg:inline text-[11px] text-slate-400 pl-2 border-l border-white/10 whitespace-nowrap">
                WASD / Strelkalar · Shift Yugurish · Space Sakrash · Sichqoncha bilan kamera
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
