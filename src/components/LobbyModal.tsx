import React, { useEffect, useState } from 'react';
import { Compass, Heart, KeyRound, Plus, UserCheck } from 'lucide-react';
import type { AvatarConfig, CityId, PlayerProfile } from '../types/game.ts';
import { UZBEKISTAN_CITIES } from '../world/cities.ts';
import { AvatarPreview3D } from './AvatarPreview3D.tsx';
import { AvatarCustomizer } from './AvatarCustomizer.tsx';

interface LobbyModalProps {
  profile: PlayerProfile | null;
  draftAvatar: AvatarConfig;
  onDraftAvatarChange: (next: AvatarConfig) => void;
  selectedCity: CityId;
  onSelectCity: (cityId: CityId) => void;
  onSaveProfile: (data: {
    name: string;
    email: string;
    avatar: AvatarConfig;
    favoriteCity: CityId;
  }) => Promise<PlayerProfile>;
  onLookupEmail: (email: string) => Promise<PlayerProfile | null>;
  onCreateRoom: (savedProfile: PlayerProfile, city: CityId) => Promise<string>;
  onJoinRoom: (code: string, savedProfile: PlayerProfile, city: CityId) => Promise<void>;
  error: string | null;
  onClearError: () => void;
}

export const LobbyModal: React.FC<LobbyModalProps> = ({
  profile,
  draftAvatar,
  onDraftAvatarChange,
  selectedCity,
  onSelectCity,
  onSaveProfile,
  onLookupEmail,
  onCreateRoom,
  onJoinRoom,
  error,
  onClearError,
}) => {
  const [name, setName] = useState(profile?.name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [localMsg, setLocalMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'room' | 'avatar'>('room');

  useEffect(() => {
    if (profile) {
      setName((prev) => prev || profile.name);
      setEmail((prev) => prev || profile.email);
    }
  }, [profile]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const r = params.get('room');
    if (r) {
      setInviteCode(r.toUpperCase());
    }
  }, []);

  const handleRestoreAccount = async () => {
    if (!email.trim()) return;
    setBusy(true);
    setLocalMsg(null);
    onClearError();
    try {
      const found = await onLookupEmail(email.trim());
      if (found) {
        setName(found.name);
        onDraftAvatarChange(found.avatar);
        onSelectCity(found.favoriteCity);
        setLocalMsg(`${found.name} uchun saqlangan profil yuklandi.`);
      } else {
        setLocalMsg('Bu pochta boʻyicha profil topilmadi — saqlash uchun ismingizni kiriting.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setLocalMsg('Avval ismingizni kiriting.');
      return;
    }
    setBusy(true);
    setLocalMsg(null);
    onClearError();
    try {
      const saved = await onSaveProfile({
        name: trimmed,
        email: email.trim(),
        avatar: draftAvatar,
        favoriteCity: selectedCity,
      });
      await onCreateRoom(saved, selectedCity);
    } catch (err) {
      setLocalMsg(err instanceof Error ? err.message : 'Xona yaratib boʻlmadi');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setLocalMsg('Avval ismingizni kiriting.');
      return;
    }
    if (!inviteCode.trim()) {
      setLocalMsg('Sherigingiz yuborgan 6 belgili taklif kodini kiriting.');
      return;
    }
    setBusy(true);
    setLocalMsg(null);
    onClearError();
    try {
      const saved = await onSaveProfile({
        name: trimmed,
        email: email.trim(),
        avatar: draftAvatar,
        favoriteCity: selectedCity,
      });
      await onJoinRoom(inviteCode.trim().toUpperCase(), saved, selectedCity);
    } catch (err) {
      setLocalMsg(err instanceof Error ? err.message : 'Xonaga qoʻshilib boʻlmadi');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-950/95 border border-white/15 rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Sarlavha */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              LOVE TRAVEL 3D
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Romantik onlayn 3D sayohat · Toshkent · Samarqand · Buxoro · Xiva · Shahrisabz · Fargʻona
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('room')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'room'
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Sayohat va xona
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('avatar')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'avatar'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Qahramonni sozlash
            </button>
          </div>
        </div>

        {/* Asosiy qism */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6">
          {/* Chap tomon: 3D koʻrinish */}
          <div className="md:col-span-5 flex flex-col gap-3">
            <div className="h-[260px] sm:h-[310px]">
              <AvatarPreview3D avatar={draftAvatar} animation="dance" />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>{draftAvatar.gender === 'male' ? 'Yigit sayohatchi' : 'Qiz sayohatchi'}</span>
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'avatar' ? 'room' : 'avatar')}
                className="text-teal-400 hover:text-teal-300 font-medium"
              >
                {activeTab === 'avatar' ? 'Xonaga qaytish' : 'Soch, kiyim va aksessuarlarni tanlash'}
              </button>
            </div>
          </div>

          {/* Oʻng tomon: Xonaga kirish yoki Qahramon sozlamalari */}
          <div className="md:col-span-7 flex flex-col justify-between">
            {activeTab === 'avatar' ? (
              <div className="max-h-[380px] overflow-y-auto pr-1">
                <AvatarCustomizer avatar={draftAvatar} onChange={onDraftAvatarChange} />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Oʻyinchi maʼlumotlari */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Ismingiz
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={28}
                      placeholder="Masalan: Aziz yoki Laylo"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Elektron pochta (profilni saqlash)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={80}
                        placeholder="siz@example.com"
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                      />
                      <button
                        type="button"
                        onClick={handleRestoreAccount}
                        disabled={busy || !email.trim()}
                        title="Saqlangan profilni pochta orqali yuklash"
                        className="px-2.5 py-2 rounded-lg bg-slate-800 border border-white/10 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Boshlangʻich shahar */}
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1.5">
                    <Compass className="w-3.5 h-3.5 text-teal-400" />
                    <span>Oʻzbekistondagi boshlangʻich manzil</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {UZBEKISTAN_CITIES.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => onSelectCity(city.id)}
                        className={`py-2 px-2.5 rounded-lg border text-left transition-colors ${
                          selectedCity === city.id
                            ? 'bg-teal-600/25 border-teal-400 text-white'
                            : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-semibold truncate">{city.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{city.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {(error || localMsg) && (
                  <div className="px-3 py-2 rounded-lg bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
                    {error || localMsg}
                  </div>
                )}

                {/* Koʻp oʻyinchili xona tugmalari */}
                <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleCreate}
                    disabled={busy}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Shaxsiy xona ochish</span>
                  </button>

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      maxLength={8}
                      placeholder="Taklif kodi"
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-sm font-mono tracking-wider uppercase text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                    />
                    <button
                      type="button"
                      onClick={handleJoin}
                      disabled={busy}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors disabled:opacity-50 whitespace-nowrap"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Kirish</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <span className="flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    Sherigingiz istalgan qurilmadan qoʻshilishi uchun xona kodini ulashing.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
