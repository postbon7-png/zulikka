export type CityId =
  | 'tashkent'
  | 'samarkand'
  | 'bukhara'
  | 'khiva'
  | 'shahrisabz'
  | 'fergana';

export type Gender = 'male' | 'female';

export type AnimationState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'sit'
  | 'dance'
  | 'hug'
  | 'hold_hands';

export type AccessoryType =
  | 'none'
  | 'doppi'
  | 'flower_crown'
  | 'sunglasses'
  | 'scarf'
  | 'bouquet';

export interface AvatarConfig {
  gender: Gender;
  skinTone: string;
  hairStyle: number;
  hairColor: string;
  outfitStyle: number;
  outfitColor: string;
  accentColor: string;
  accessory: AccessoryType;
}

export interface PlayerProfile {
  id: string;
  name: string;
  email: string;
  avatar: AvatarConfig;
  favoriteCity: CityId;
  createdAt: number;
  updatedAt: number;
}

export interface RemotePlayerState {
  id: string;
  name: string;
  online: boolean;
  cityId: CityId;
  x: number;
  y: number;
  z: number;
  rotY: number;
  animation: AnimationState;
  avatar: AvatarConfig;
  partnerTargetId?: string | null;
  lastSeen: number;
}

export interface ChatMessage {
  id: string;
  roomCode: string;
  senderId: string;
  senderName: string;
  text: string;
  hasHeart: boolean;
  createdAt: number;
}

export interface HeartBurstEvent {
  id: string;
  senderId: string;
  x: number;
  y: number;
  z: number;
  createdAt: number;
}

export interface RoomInfo {
  code: string;
  hostId: string;
  createdAt: number;
}

export type ChallengeCategory = 'travel' | 'romance' | 'skill';

export interface ChallengeDefinition {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  cityId?: CityId;
  targetCount: number;
  rewardPoints: number;
}

export interface RoomProgressState {
  completedIds: string[];
  collectedGemIds: string[];
  visitedCities: CityId[];
  points: number;
}

export const DEFAULT_MALE_AVATAR: AvatarConfig = {
  gender: 'male',
  skinTone: '#e8be9e',
  hairStyle: 0,
  hairColor: '#1f1b18',
  outfitStyle: 0,
  outfitColor: '#1e3a5f',
  accentColor: '#d4af37',
  accessory: 'none',
};

export const DEFAULT_FEMALE_AVATAR: AvatarConfig = {
  gender: 'female',
  skinTone: '#f3cfb6',
  hairStyle: 0,
  hairColor: '#2a1d17',
  outfitStyle: 1,
  outfitColor: '#9f1239',
  accentColor: '#fbbf24',
  accessory: 'flower_crown',
};
