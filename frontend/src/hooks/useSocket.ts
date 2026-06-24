'use client';
import { useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/authStore';
import { useGameStore } from '@/store/gameStore';

export function useSocket() {
  const { user } = useAuthStore();
  const {
    setRooms,
    setGameState,
    addLobbyMessage,
    addRoomMessage,
    setLobbyHistory,
    setRoomHistory,
    setConnectedPlayers,
    setLastRoll,
  } = useGameStore();

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user) return;

    const socket = connectSocket();
    socketRef.current = socket;

    socket.on('room:list', setRooms);
    socket.on('room:players', setConnectedPlayers);
    socket.on('game:state', setGameState);
    socket.on('game:started', setGameState);
    socket.on('game:roll_result', setLastRoll);

    socket.on('chat:history', ({ roomId, messages }: any) => {
      if (roomId == null) setLobbyHistory(messages);
      else setRoomHistory(messages);
    });

    socket.on('chat:message', (msg: any) => {
      if (msg.roomId == null) addLobbyMessage(msg);
      else addRoomMessage(msg);
    });

    return () => {
      socket.off('room:list', setRooms);
      socket.off('room:players', setConnectedPlayers);
      socket.off('game:state', setGameState);
      socket.off('game:started', setGameState);
      socket.off('game:roll_result', setLastRoll);
      socket.off('chat:history');
      socket.off('chat:message');
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      disconnectSocket();
    }
  }, [user]);

  return socketRef.current;
}
