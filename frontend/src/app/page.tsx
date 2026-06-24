'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/hooks/useSocket';
import { useGameStore } from '@/store/gameStore';
import { useAuthStore } from '@/store/authStore';
import { getSocket } from '@/lib/socket';
import RoomCard from '@/components/RoomCard';
import ChatBox from '@/components/ChatBox';
import Modal from '@/components/Modal';

export default function LobbyPage() {
  const { user } = useAuth();
  const router = useRouter();
  useSocket();

  const { rooms, lobbyMessages } = useGameStore();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', minBet: '0.10', maxPlayers: '4' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (user === null && !localStorage.getItem('token')) {
      router.push('/login');
    }
  }, [user]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const socket = getSocket();
    socket.emit(
      'room:create',
      {
        name: form.name,
        minBet: parseFloat(form.minBet),
        maxPlayers: parseInt(form.maxPlayers),
      },
      (res: any) => {
        if (res.success) {
          setShowCreate(false);
          router.push(`/room/${res.room.id}`);
        } else {
          setError(res.error || 'Error al crear sala');
        }
      },
    );
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-80px)]">
      {/* Left: Rooms */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-white">
            🎴 Salas disponibles
            <span className="ml-2 text-sm font-normal text-slate-400">
              ({rooms.length} activas)
            </span>
          </h1>
          {user && (
            <button
              onClick={() => setShowCreate(true)}
              className="bg-green-600 hover:bg-green-500 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-colors"
            >
              + Nueva sala
            </button>
          )}
        </div>

        {rooms.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
            <div className="text-6xl mb-4">🃏</div>
            <p className="text-lg">No hay salas activas</p>
            <p className="text-sm mt-1">¡Crea la primera sala!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pr-1">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>

      {/* Right: Chat */}
      <div className="w-72 flex-shrink-0">
        <ChatBox messages={lobbyMessages} currentUserId={user?.id} />
      </div>

      {/* Create room modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Crear nueva sala">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Nombre de la sala</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ej: La mesa de los amigos"
              required
              maxLength={50}
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Apuesta mínima ($)</label>
            <select
              value={form.minBet}
              onChange={(e) => setForm({ ...form, minBet: e.target.value })}
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-green-500"
            >
              <option value="0.10">$0.10</option>
              <option value="0.25">$0.25</option>
              <option value="0.50">$0.50</option>
              <option value="1.00">$1.00</option>
              <option value="2.00">$2.00</option>
              <option value="5.00">$5.00</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Máximo de jugadores</label>
            <select
              value={form.maxPlayers}
              onChange={(e) => setForm({ ...form, maxPlayers: e.target.value })}
              className="w-full bg-slate-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-green-500"
            >
              {[2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} jugadores</option>
              ))}
            </select>
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-500 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            Crear sala
          </button>
        </form>
      </Modal>
    </div>
  );
}
