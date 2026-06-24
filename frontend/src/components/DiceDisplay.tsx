'use client';

const diceFaces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

interface Props {
  dice: [number, number] | null;
  rolling?: boolean;
}

export default function DiceDisplay({ dice, rolling }: Props) {
  return (
    <div className="flex items-center gap-3 justify-center">
      <div className={`text-5xl transition-transform ${rolling ? 'animate-bounce' : ''}`}>
        {dice ? diceFaces[dice[0]] : '⚀'}
      </div>
      <div className={`text-5xl transition-transform ${rolling ? 'animate-bounce' : ''}`} style={{ animationDelay: '0.1s' }}>
        {dice ? diceFaces[dice[1]] : '⚀'}
      </div>
      {dice && (
        <div className="text-2xl font-bold text-yellow-400 ml-2">
          = {dice[0] + dice[1]}
        </div>
      )}
    </div>
  );
}
