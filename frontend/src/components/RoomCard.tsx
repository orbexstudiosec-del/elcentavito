'use client';
import { useRouter } from 'next/navigation';
import { Room } from '@/types';
import clsx from 'clsx';

const statusLabel: Record<string, string> = {
  waiting: 'Esperando',
  playing: 'En partida',
  finished: 'Terminada',
};

const statusColor: Record<string, string> = {
  waiting: 'text-green-400 bg-green-400/10',
  playing: 'text-yellow-400 bg-yellow-400/10',
  finished: 'text-slate-400 bg-slate-400/10',
};

interface Props {
  room: Room;
}

export default function RoomCard({ room }: Props) {
  const router = useRouter();

  return (
    <div
      className={clsx(
        'bg-slate-800 border border-slate-700 rounded-xl p-4 hover:border-green-500 transition-colors',
        room.status === 'finished' && 'opacity-50',
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-white text-lg truncate">{room.name}</h3>
        <span className={clsx('text-xs px-2 py-1 rounded-full font-medium', statusColor[room.status])}>
          {statusLabel[room.status]}
        </span>
      </div>

      <div className="space-y-1 text-sm text-slate-400 mb-4">
        <div className="flex justify-between">
          <span>Apuesta mínima</span>
          <span className="text-yellow-400 font-semibold">${Number(room.minBet).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Pozo acumulado</span>
          <span className="text-green-400 font-semibold">${Number(room.pot).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Máx. jugadores</span>
          <span className="text-white">{room.maxPlayers}</span>
        </div>
      </div>

      {room.status !== 'finished' && (
        <button
          onClick={() => router.push(`/room/${room.id}`)}
          className="w-full bg-green-600 hover:bg-green-500 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
        >
          {room.status === 'waiting' ? 'Unirse' : 'Observar'}
        </button>
      )}
    </div>
  );
}
