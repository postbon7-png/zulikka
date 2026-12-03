import { useCallback, useEffect, useRef, useState } from 'react';
import { GameScene, type MobileInputState } from './world/GameScene.tsx';
import { LobbyModal } from './components/LobbyModal.tsx';
import { GameHUD } from './components/GameHUD.tsx';
import { useMultiplayer } from './hooks/useMultiplayer.ts';
import {
  DEFAULT_MALE_AVATAR,
  type AnimationState,
  type AvatarConfig,
  type CityId,
} from './types/game.ts';

export default function App() {
  const {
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
  } = useMultiplayer();

  const [draftAvatar, setDraftAvatar] = useState<AvatarConfig>(DEFAULT_MALE_AVATAR);
  const [selectedCity, setSelectedCity] = useState<CityId>('samarkand');
  const [currentCityId, setCurrentCityId] = useState<CityId>('samarkand');
  const [teleportTarget, setTeleportTarget] = useState<{ cityId: CityId; seq: number } | null>(null);
  const [localEmote, setLocalEmote] = useState<AnimationState | null>(null);
  const [photoMode, setPhotoMode] = useState(false);

  const localPosRef = useRef({ x: -110, y: 0, z: -68 });
  const captureFnRef = useRef<(() => string | null) | null>(null);
  const mobileInputRef = useRef<MobileInputState>({
    moveX: 0,
    moveY: 0,
    sprint: false,
    jumpRequested: false,
  });

  useEffect(() => {
    if (profile?.avatar) {
      setDraftAvatar(profile.avatar);
    }
    if (profile?.favoriteCity) {
      setSelectedCity(profile.favoriteCity);
    }
  }, [profile]);

  const inGame = Boolean(roomCode && profile);

  const handleEnterCity = useCallback((cityId: CityId) => {
    setCurrentCityId(cityId);
    setTeleportTarget((prev) => ({ cityId, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleCreateRoom = useCallback(
    async (savedProfile: NonNullable<typeof profile>, city: CityId) => {
      const code = await createRoom(savedProfile, city);
      handleEnterCity(city);
      return code;
    },
    [createRoom, handleEnterCity]
  );

  const handleJoinRoom = useCallback(
    async (code: string, savedProfile: NonNullable<typeof profile>, city: CityId) => {
      await joinRoom(code, savedProfile, city);
      handleEnterCity(city);
    },
    [joinRoom, handleEnterCity]
  );

  const handleTriggerEmote = useCallback(
    (emote: AnimationState) => {
      setLocalEmote((prev) => {
        const next = prev === emote ? null : emote;
        if (next === 'dance') {
          if (
            currentCityId === 'tashkent' ||
            currentCityId === 'samarkand' ||
            currentCityId === 'khiva' ||
            currentCityId === 'fergana'
          ) {
            completeChallenge(`ch_${currentCityId}_dance`);
          }
        }
        if (next === 'sit') {
          if (currentCityId === 'bukhara' || currentCityId === 'shahrisabz') {
            completeChallenge(`ch_${currentCityId}_sit`);
          }
        }
        if (next === 'hug' || next === 'hold_hands') {
          sendHeartBurst(localPosRef.current, currentCityId);
          if (next === 'hold_hands' && currentCityId === 'fergana') {
            completeChallenge('ch_fergana_dance');
          }
          if (
            (next === 'hug' && (currentCityId === 'tashkent' || currentCityId === 'khiva' || currentCityId === 'fergana')) ||
            (next === 'hold_hands' && currentCityId === 'bukhara')
          ) {
            completeChallenge(`ch_${currentCityId}_romance`);
          }
        }
        return next;
      });
    },
    [completeChallenge, currentCityId, sendHeartBurst]
  );

  const handleUpdateAvatarInGame = useCallback(
    (nextAvatar: AvatarConfig) => {
      setDraftAvatar(nextAvatar);
      if (profile) {
        saveProfile({
          id: profile.id,
          name: profile.name,
          email: profile.email,
          avatar: nextAvatar,
          favoriteCity: currentCityId,
        }).catch(() => {});
      }
    },
    [profile, currentCityId, saveProfile]
  );

  const handleCanvasReady = useCallback((fn: () => string | null) => {
    captureFnRef.current = fn;
  }, []);

  const handleCapturePhoto = useCallback(() => {
    const img = captureFnRef.current ? captureFnRef.current() : null;
    if (img) {
      completeChallenge(`ch_${currentCityId}_romance`);
    }
    return img;
  }, [completeChallenge, currentCityId]);

  const remoteList = Object.values(remotePlayers);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950">
      <GameScene
        inGame={inGame}
        localId={profile?.id || 'local'}
        localName={profile?.name || 'Sayohatchi'}
        localAvatar={draftAvatar}
        localEmote={localEmote}
        onClearEmote={() => setLocalEmote(null)}
        teleportTarget={teleportTarget}
        onCurrentCityChange={setCurrentCityId}
        onPositionUpdate={(pos) => {
          localPosRef.current = pos;
        }}
        onSyncTransform={syncPlayerTransform}
        remotePlayers={remoteList}
        speechBubbles={speechBubbles}
        heartBursts={heartBursts}
        currentCityId={currentCityId}
        collectedGemIds={roomProgress.collectedGemIds}
        completedChallengeIds={roomProgress.completedIds}
        onCollectGem={collectGem}
        onVisitCity={visitCity}
        onCompleteChallenge={completeChallenge}
        mobileInputRef={mobileInputRef}
        photoMode={photoMode}
        onCanvasReady={handleCanvasReady}
      />

      {!inGame && (
        <LobbyModal
          profile={profile}
          draftAvatar={draftAvatar}
          onDraftAvatarChange={setDraftAvatar}
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
          onSaveProfile={saveProfile}
          onLookupEmail={lookupProfileByEmail}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          error={error}
          onClearError={() => setError(null)}
        />
      )}

      {inGame && roomCode && profile && (
        <GameHUD
          roomCode={roomCode}
          connectionState={connectionState}
          localName={profile.name}
          localAvatar={draftAvatar}
          currentCityId={currentCityId}
          remotePlayers={remoteList}
          messages={messages}
          activeEmote={localEmote}
          roomProgress={roomProgress}
          toastNotice={toastNotice}
          onTriggerEmote={handleTriggerEmote}
          onTeleportCity={handleEnterCity}
          onSendMessage={(text) => sendChatMessage(text, localPosRef.current, currentCityId)}
          onSendHeartBurst={() => sendHeartBurst(localPosRef.current, currentCityId)}
          onUpdateAvatar={handleUpdateAvatarInGame}
          onLeaveRoom={leaveRoom}
          mobileInputRef={mobileInputRef}
          photoMode={photoMode}
          onSetPhotoMode={setPhotoMode}
          onCapturePhoto={handleCapturePhoto}
        />
      )}
    </main>
  );
}
