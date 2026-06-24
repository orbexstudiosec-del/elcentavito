'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/hooks/useSocket';
import { useGameStore } from '@/store/gameStore';
import { getSocket } from '@/lib/socket';
import { roomsApi } from '@/lib/api';
import { Room } from '@/types';
import ChatBox from '@/components/ChatBox';
import DiceDisplay from '@/components/DiceDisplay';
import PlayerHand from '@/components/PlayerHand';
import clsx from 'clsx';

export default function RoomPage() {
  const { id } = useParams<{ id: string }>();
  const roomId = parseInt(id);
  const router = useRouter();
  const { user } = useAuth();
  useSocket();

  const { gameState, roomMessages, connectedPlayers, lastRoll, setLastRoll } = useGameStore();
  const [room, setRoom] = useState<Room | null>(null);
  const [rolling, setRolling] = useState(false);
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    if (!user) return;
    roomsApi.get(roomId).then((r) => setRoom(r.data));
  }, [user, roomId]);

  useEffect(() => {
    if (!user || joined) return;
    const socket = getSocket();
    socket.emit('room:join', { roomId }, (res: any) => {
      if (res?.success) setJoined(true);
      else setError(res?.error || 'Error al unirse');
    });
    setJoined(true);
    return () => {
      socket.emit('room:leave');
    };
  }, [user, roomId]);

  // Clear roll result after 3 seconds
  useEffect(() => {
    if (lastRoll) {
      const t = setTimeout(() => setLastRoll(null), 3000);
      return () => clearTimeout(t);
    }
  }, [lastRoll]);

  const handleStart = () => {
    const socket = getSocket();
    socket.emit('game:start', null, (res: any) => {
      if (!res?.success) setError(res?.error || 'Error al iniciar');
    });
  };

  const handleRoll = () => {
    if (rolling) return;
    setRolling(true);
    const socket = getSocket();
    socket.emit('game:roll', null, (res: any) => {
      setRolling(false);
      if (!res?.success) setError(res?.error || 'Error');
    });
  };

  const myPlayer = gameState?.players.find((p) => p.userId === user?.id);
  const isMyTurn =
    gameState?.status === 'playing' &&
    gameState?.players[gameState.currentPlayerIndex]?.userId === user?.id;
  const isOwner = room?.ownerId === user?.id;
  const canStart = isOwner && (gameState?.status !== 'playing') && connectedPlayers.length >= 2;

  const actionColor = {
    placed: 'text-green-400',
    penalty: 'text-red-400',
    miss: 'text-yellow-400',
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-80px)]">
      {/* Main game area */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Room header */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">{room?.name}</h1>
            <div className="flex gap-3 mt-1 text-sm text-slate-400">
              <span>Apuesta: <span className="text-yellow-400">${Number(room?.minBet || 0).toFixed(2)}</span></span>
              <span>Pozo: <span className="text-green-400 font-bold">${Number(gameState?.pot ?? room?.pot ?? 0).toFixed(2)}</span></span>
            </div>
          </div>
          <div className="flex gap-2">
            {canStart && (
              <button
                onClick={handleStart}
                className="bg-green-600 hover:bg-green-500 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors"
              >
                ▶ Iniciar partida
              </button>
            )}
            <button
              onClick={() => router.push('/')}
              className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-xl text-sm transition-colors"
            >
              ← Lobby
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-xl">
            {error}
            <button onClick={() => setError('')} className="ml-2 text-red-300 hover:text-white">✕</button>
          </div>
        )}

        {/* Game waiting state */}
        {(!gameState || gameState.status === 'waiting') && (
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-800/50 rounded-xl border border-slate-700">
            <div className="text-6xl mb-4">🃏</div>
            <h2 className="text-xl font-bold text-white mb-2">Esperando jugadores...</h2>
            <div className="text-slate-400 text-sm mb-6">
              {connectedPlayers.length} / {room?.maxPlayers || '?'} jugadores conectados
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
              {connectedPlayers.map((p) => (
                <div key={p.userId} className="flex items-center gap-2 bg-slate-700 px-3 py-2 rounded-xl">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span className="text-sm text-white">{p.username}</span>
                  {p.userId === room?.ownerId && <span className="text-xs text-yellow-400">👑</span>}
                </div>
              ))}
            </div>
            {isOwner && connectedPlayers.length < 2 && (
              <p className="text-slate-500 text-xs mt-4">
                Necesitas al menos 2 jugadores para iniciar
              </p>
            )}
          </div>
        )}

        {/* Game playing state */}
        {gameState?.status === 'playing' && (
          <div className="flex-1 flex flex-col gap-4">
            {/* Other players */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {gameState.players
                .filter((p) => p.userId !== user?.id)
                .map((p, i) => {
                  const isCurrentPlayer =
                    gameState.players[gameState.currentPlayerIndex]?.userId === p.userId;
                  return (
                    <div
                      key={p.userId}
                      className={clsx(
                        'bg-slate-800 border rounded-xl p-3 text-center transition-all',
                        isCurrentPlayer ? 'border-yellow-400 shadow-lg shadow-yellow-400/10' : 'border-slate-700',
                        !p.connected && 'opacity-50',
                      )}
                    >
                      <div className="text-sm font-semibold text-white mb-1">
                        {p.username}
                        {isCurrentPlayer && <span className="ml-1">⭐</span>}
                        {!p.connected && <span className="ml-1 text-red-400 text-xs">✗</span>}
                      </div>
                      <PlayerHand cards={[]} cardCount={p.cards.length} username="" />
                    </div>
                  );
                })}
            </div>

            {/* Center: Dice and action */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 text-center">
              <DiceDisplay dice={gameState.lastDice} rolling={rolling} />

              {lastRoll && (
                <div className={clsx('mt-3 text-sm font-medium', actionColor[lastRoll.action] || 'text-white')}>
                  {lastRoll.message}
                </div>
              )}

              {gameState.lastAction && !lastRoll && (
                <div className="mt-3 text-sm text-slate-400 italic">
                  {gameState.lastAction}
                </div>
              )}

              {isMyTurn && (
                <button
                  onClick={handleRoll}
                  disabled={rolling}
                  className="mt-4 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold px-8 py-3 rounded-xl text-lg transition-all transform hover:scale-105 active:scale-95"
                >
                  {rolling ? '🎲 Lanzando...' : '🎲 Lanzar dados'}
                </button>
              )}

              {!isMyTurn && gameState.status === 'playing' && (
                <div className="mt-4 text-slate-400 text-sm">
                  Turno de{' '}
                  <span className="text-yellow-400 font-semibold">
                    {gameState.players[gameState.currentPlayerIndex]?.username}
                  </span>
                </div>
              )}
            </div>

            {/* My hand */}
            {myPlayer && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                <PlayerHand cards={myPlayer.cards} isMe username={user?.username} />
              </div>
            )}

            {/* Table cards */}
            {gameState.tableCards.length > 0 && (
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
                <p className="text-xs text-slate-400 mb-2">Mesa ({gameState.tableCards.length} cartas)</p>
                <div className="flex flex-wrap gap-1">
                  {gameState.tableCards.slice(-20).map((c, i) => (
                    <div key={i} className="w-8 h-11 rounded bg-slate-700 border border-slate-600 flex items-center justify-center text-xs text-slate-300">
                      {c.slice(0, -1)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Game finished */}
        {gameState?.status === 'finished' && (
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-800/50 rounded-xl border border-slate-700">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-yellow-400 mb-2">¡Partida terminada!</h2>
            <p className="text-slate-300 text-lg mb-2">
              {gameState.winnerId === user?.id
                ? '¡Ganaste el pozo!'
                : `Ganó ${gameState.players.find((p) => p.userId === gameState.winnerId)?.username}`}
            </p>
            <p className="text-green-400 text-2xl font-bold mb-6">
              ${Number(gameState.pot).toFixed(2)}
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-green-600 hover:bg-green-500 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Volver al lobby
            </button>
          </div>
        )}
      </div>

      {/* Right: Chat */}
      <div className="w-72 flex-shrink-0">
        <ChatBox messages={roomMessages} roomId={roomId} currentUserId={user?.id} />
      </div>
    </div>
  );
}
