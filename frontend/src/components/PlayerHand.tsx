'use client';
import clsx from 'clsx';

const CARD_VALUES: Record<string, string> = {
  '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8',
  '10': '10', Q: 'Q', K: 'K',
};
const SUIT_SYMBOLS: Record<string, string> = { H: '♥', D: '♦', C: '♣', S: '♠' };
const RED_SUITS = ['H', 'D'];

function CardChip({ card }: { card: string }) {
  const rank = card.slice(0, -1);
  const suit = card.slice(-1);
  const isRed = RED_SUITS.includes(suit);
  return (
    <div className={clsx(
      'inline-flex flex-col items-center justify-center w-10 h-14 rounded-lg border text-sm font-bold select-none',
      isRed
        ? 'border-red-500 bg-red-950 text-red-400'
        : 'border-slate-500 bg-slate-900 text-slate-200',
    )}>
      <span>{CARD_VALUES[rank] ?? rank}</span>
      <span className="text-lg leading-none">{SUIT_SYMBOLS[suit] ?? suit}</span>
    </div>
  );
}

interface Props {
  cards: string[];
  isMe?: boolean;
  username?: string;
  cardCount?: number;
}

export default function PlayerHand({ cards, isMe, username, cardCount }: Props) {
  if (isMe) {
    return (
      <div>
        <p className="text-xs text-slate-400 mb-2">Tus cartas ({cards.length})</p>
        <div className="flex flex-wrap gap-1.5">
          {cards.map((card) => (
            <CardChip key={card} card={card} />
          ))}
          {cards.length === 0 && (
            <span className="text-green-400 text-sm font-semibold">¡Sin cartas!</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <p className="text-xs text-slate-400 mb-1">{username}</p>
      <div className="flex gap-0.5 justify-center flex-wrap">
        {Array.from({ length: cardCount ?? 0 }).map((_, i) => (
          <div
            key={i}
            className="w-6 h-9 rounded bg-blue-800 border border-blue-600 shadow-sm"
          />
        ))}
      </div>
      <p className="text-xs text-slate-500 mt-1">{cardCount} cartas</p>
    </div>
  );
}
