import React from 'react';
import type { AccessoryType, AvatarConfig, Gender } from '../types/game.ts';
import { DEFAULT_FEMALE_AVATAR, DEFAULT_MALE_AVATAR } from '../types/game.ts';

interface AvatarCustomizerProps {
  avatar: AvatarConfig;
  onChange: (next: AvatarConfig) => void;
}

const SKIN_TONES = ['#fce0ce', '#f3cfb6', '#e8be9e', '#c68b59', '#8d5524'];
const HAIR_COLORS = ['#1f1b18', '#3b2417', '#6b4226', '#b47d46', '#9f1239', '#475569'];
const OUTFIT_COLORS = [
  '#1e3a5f',
  '#9f1239',
  '#0f766e',
  '#4338ca',
  '#7c2d12',
  '#1e293b',
  '#be185d',
];
const ACCENT_COLORS = ['#d4af37', '#14b8a6', '#f43f5e', '#f8fafc', '#f59e0b'];

const MALE_HAIR_NAMES = ['Klassik', 'Taralgan', 'Jingalak', 'Zamonaviy'];
const FEMALE_HAIR_NAMES = ['Uzun soch', 'Qisqa kare', 'Oʻrilgan', 'Baland turmak'];
const OUTFIT_STYLES = ['Kundalik uslub', 'Milliy libos', 'Bayramona', 'Sayohat paltosi'];
const ACCESSORIES: { id: AccessoryType; label: string }[] = [
  { id: 'none', label: 'Yoʻq' },
  { id: 'doppi', label: 'Oʻzbek doʻppisi' },
  { id: 'flower_crown', label: 'Gul toj' },
  { id: 'sunglasses', label: 'Koʻzoynak' },
  { id: 'scarf', label: 'Ipak sharf' },
  { id: 'bouquet', label: 'Atirgul guldastasi' },
];

export const AvatarCustomizer: React.FC<AvatarCustomizerProps> = ({ avatar, onChange }) => {
  const handleGender = (gender: Gender) => {
    if (gender === avatar.gender) return;
    const base = gender === 'male' ? DEFAULT_MALE_AVATAR : DEFAULT_FEMALE_AVATAR;
    onChange({ ...base, skinTone: avatar.skinTone });
  };

  const hairNames = avatar.gender === 'male' ? MALE_HAIR_NAMES : FEMALE_HAIR_NAMES;

  return (
    <div className="space-y-4 text-sm">
      {/* Jins tanlash */}
      <div>
        <div className="text-xs font-medium text-slate-400 mb-1.5">Qahramon turi</div>
        <div className="grid grid-cols-2 gap-2">
          {(['male', 'female'] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => handleGender(g)}
              className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                avatar.gender === g
                  ? 'bg-teal-600 border-teal-400 text-white'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {g === 'male' ? 'Yigit qahramon' : 'Qiz qahramon'}
            </button>
          ))}
        </div>
      </div>

      {/* Teri rangi */}
      <div>
        <div className="text-xs font-medium text-slate-400 mb-1.5">Teri rangi</div>
        <div className="flex items-center gap-2">
          {SKIN_TONES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange({ ...avatar, skinTone: c })}
              aria-label={`Teri rangi ${c}`}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${
                avatar.skinTone === c ? 'border-white scale-110' : 'border-transparent'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Soch turmagi va rangi */}
      <div>
        <div className="text-xs font-medium text-slate-400 mb-1.5">Soch turmagi</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5">
          {hairNames.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => onChange({ ...avatar, hairStyle: idx })}
              className={`py-1.5 px-2 rounded-md border text-xs font-medium transition-colors truncate ${
                avatar.hairStyle === idx
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {HAIR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onChange({ ...avatar, hairColor: c })}
              aria-label={`Soch rangi ${c}`}
              className={`w-6 h-6 rounded-full border-2 transition-transform ${
                avatar.hairColor === c ? 'border-white scale-110' : 'border-white/20'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Kiyim uslubi va ranglari */}
      <div>
        <div className="text-xs font-medium text-slate-400 mb-1.5">Kiyim uslubi</div>
        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
          {OUTFIT_STYLES.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => onChange({ ...avatar, outfitStyle: idx })}
              className={`py-1.5 px-2 rounded-md border text-xs font-medium transition-colors truncate ${
                avatar.outfitStyle === idx
                  ? 'bg-teal-600 border-teal-400 text-white'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1">Asosiy</span>
            {OUTFIT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ ...avatar, outfitColor: c })}
                aria-label={`Kiyim rangi ${c}`}
                className={`w-6 h-6 rounded-full border-2 ${
                  avatar.outfitColor === c ? 'border-white scale-110' : 'border-white/20'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1">Bezak</span>
            {ACCENT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ ...avatar, accentColor: c })}
                aria-label={`Bezak rangi ${c}`}
                className={`w-5 h-5 rounded-full border-2 ${
                  avatar.accentColor === c ? 'border-white scale-110' : 'border-white/20'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Aksessuarlar */}
      <div>
        <div className="text-xs font-medium text-slate-400 mb-1.5">Aksessuarlar</div>
        <div className="grid grid-cols-3 gap-1.5">
          {ACCESSORIES.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => onChange({ ...avatar, accessory: acc.id })}
              className={`py-1.5 px-2 rounded-md border text-xs font-medium transition-colors truncate ${
                avatar.accessory === acc.id
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-slate-900 border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
