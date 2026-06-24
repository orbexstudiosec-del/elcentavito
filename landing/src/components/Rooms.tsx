import { useState } from 'react';

const APP_URL = 'http://localhost:3000';

interface Room {
  id: number;
  name: string;
  players: string;
  max: number;
  current: number;
  bet: string;
  pot: string;
  status: 'waiting' | 'playing';
}

const ROOMS: Room[] = [
  { id: 1, name: 'La Mesa Grande',          players: '3/6', max: 6, current: 3, bet: '$1.00',  pot: '$3.00',  status: 'waiting' },
  { id: 2, name: 'Sala VIP 🌟',              players: '5/6', max: 6, current: 5, bet: '$5.00',  pot: '$25.00', status: 'playing' },
  { id: 3, name: 'Para Principiantes',       players: '1/4', max: 4, current: 1, bet: '$0.25',  pot: '$0.25',  status: 'waiting' },
  { id: 4, name: 'Sala de los Campeones 🏆', players: '4/6', max: 6, current: 4, bet: '$2.00',  pot: '$8.00',  status: 'playing' },
  { id: 5, name: 'Rápida y Furiosa',         players: '2/4', max: 4, current: 2, bet: '$0.50',  pot: '$1.00',  status: 'waiting' },
  { id: 6, name: 'La del Barrio',            players: '1/6', max: 6, current: 1, bet: '$0.10',  pot: '$0.10',  status: 'waiting' },
];

export default function Rooms() {
  const [filter, setFilter] = useState<'all' | 'waiting' | 'playing'>('all');

  const filtered = filter === 'all' ? ROOMS : ROOMS.filter(r => r.status === filter);

  return (
    <section id="salas" className="py-24 sm:py-32" style={{ background: 'linear-gradient(180deg, #061a0f 0%, #0a2e1a 100%)' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        {/* Header */}
        <div className="text-center mb-12">
          <p style={{ color: '#f5c518', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            En este momento
          </p>
          <h2 style={{ fontFamily: '"Bebas Neue", sans-serif', fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', color: 'white', letterSpacing: '0.05em', lineHeight: 1 }}>
            SALAS DISPONIBLES
          </h2>
          <div style={{ marginTop: '1rem', width: '6rem', height: '1px', margin: '1rem auto 0', background: 'linear-gradient(90deg, transparent, #f5c518, transparent)' }} />
        </div>

        {/* Filter tabs */}
        <div className="flex justify-center gap-2 mb-8">
          {(['all', 'waiting', 'playing'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '0.75rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                fontFamily: '"Poppins", sans-serif',
                border: filter === f ? '1px solid #f5c518' : '1px solid rgba(255,255,255,0.1)',
                background: filter === f ? 'rgba(245,197,24,0.15)' : 'transparent',
                color: filter === f ? '#f5c518' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {f === 'all' ? 'Todas' : f === 'waiting' ? '⏳ Esperando' : '🎮 En juego'}
            </button>
          ))}
        </div>

        {/* Room grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {filtered.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>

        {/* CTA note */}
        <div style={{
          textAlign: 'center',
          background: 'rgba(245,197,24,0.06)',
          border: '1px solid rgba(245,197,24,0.2)',
          borderRadius: '1rem',
          padding: '1.5rem 2rem',
        }}>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            🔒 <strong style={{ color: 'white' }}>Regístrate</strong> para ver salas en vivo y unirte a partidas reales
          </p>
          <a
            href={`${APP_URL}/register`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: '#f5c518',
              color: '#0a2e1a',
              fontWeight: 700,
              padding: '0.75rem 2rem',
              borderRadius: '0.75rem',
              fontSize: '0.9rem',
              fontFamily: '"Poppins", sans-serif',
              textDecoration: 'none',
              transition: 'all 0.2s',
            }}
          >
            Crear cuenta gratis →
          </a>
        </div>

      </div>
    </section>
  );
}

function RoomCard({ room }: { room: Room }) {
  const [hovered, setHovered] = useState(false);
  const isWaiting = room.status === 'waiting';
  const fill = room.current / room.max;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'linear-gradient(135deg, #0f4a2a 0%, #0d3b21 100%)',
        border: `1px solid ${hovered ? 'rgba(245,197,24,0.5)' : 'rgba(245,197,24,0.12)'}`,
        borderRadius: '1.25rem',
        padding: '1.5rem',
        transition: 'all 0.3s',
        transform: hovered ? 'translateY(-4px)' : 'none',
        boxShadow: hovered ? '0 0 30px rgba(245,197,24,0.2)' : 'none',
        cursor: 'default',
      }}
    >
      {/* Name + status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <h3 style={{ color: 'white', fontWeight: 600, fontSize: '0.95rem', fontFamily: '"Poppins", sans-serif', lineHeight: 1.3, flex: 1, paddingRight: '0.5rem' }}>
          {room.name}
        </h3>
        <span style={{
          fontSize: '0.7rem',
          fontWeight: 600,
          padding: '0.25rem 0.6rem',
          borderRadius: '99px',
          flexShrink: 0,
          background: isWaiting ? 'rgba(34,197,94,0.15)' : 'rgba(245,197,24,0.15)',
          color: isWaiting ? '#4ade80' : '#f5c518',
          border: `1px solid ${isWaiting ? 'rgba(34,197,94,0.3)' : 'rgba(245,197,24,0.3)'}`,
        }}>
          {isWaiting ? '⏳ Esperando' : '🎮 En juego'}
        </span>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
        {[
          { label: 'Apuesta mín.', value: room.bet, color: '#f5c518' },
          { label: 'Pozo',         value: room.pot, color: '#4ade80' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '0.75rem', padding: '0.6rem 0.75rem' }}>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>{label}</div>
            <div style={{ color, fontWeight: 700, fontSize: '1rem', fontFamily: '"Poppins", sans-serif' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Player bar */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.4rem' }}>
          <span>Jugadores</span>
          <span style={{ color: 'white', fontWeight: 600 }}>{room.players}</span>
        </div>
        <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${fill * 100}%`,
            background: fill > 0.8 ? '#f5c518' : '#22c55e',
            borderRadius: '99px',
            transition: 'width 0.3s',
          }} />
        </div>
      </div>

      {/* Join button */}
      <a
        href={`${APP_URL}/register`}
        style={{
          display: 'block',
          textAlign: 'center',
          padding: '0.65rem',
          borderRadius: '0.75rem',
          fontSize: '0.85rem',
          fontWeight: 700,
          fontFamily: '"Poppins", sans-serif',
          textDecoration: 'none',
          transition: 'all 0.2s',
          background: isWaiting ? '#f5c518' : 'transparent',
          color: isWaiting ? '#0a2e1a' : '#f5c518',
          border: isWaiting ? 'none' : '1px solid rgba(245,197,24,0.4)',
        }}
      >
        {isWaiting ? 'Unirse' : 'Observar'}
      </a>
    </div>
  );
}
