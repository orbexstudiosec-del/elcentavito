export const CARD_VALUES: Record<string, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8,
  '10': 10, Q: 11, K: 12,
};

const SUITS = ['H', 'D', 'C', 'S'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '10', 'Q', 'K'];

export function createDeck(): string[] {
  const deck: string[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push(`${rank}${suit}`);
    }
  }
  return deck; // 40 cards: no 9s, no Js, no As
}

export function shuffleDeck(deck: string[]): string[] {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function dealCards(playerCount: number): string[][] {
  const deck = shuffleDeck(createDeck());
  const hands: string[][] = Array.from({ length: playerCount }, () => []);
  deck.forEach((card, i) => hands[i % playerCount].push(card));
  return hands;
}

export function rollDice(): [number, number] {
  return [
    Math.floor(Math.random() * 6) + 1,
    Math.floor(Math.random() * 6) + 1,
  ];
}

export function getCardRank(card: string): string {
  return card.slice(0, -1);
}

export function getCardValue(card: string): number {
  return CARD_VALUES[getCardRank(card)] ?? 0;
}

export function findCardByValue(hand: string[], value: number): string | undefined {
  return hand.find((card) => getCardValue(card) === value);
}

export function cardLabel(card: string): string {
  const rank = getCardRank(card);
  const suit = card.slice(-1);
  const suitSymbols: Record<string, string> = { H: '♥', D: '♦', C: '♣', S: '♠' };
  const rankLabels: Record<string, string> = { Q: 'Q', K: 'K' };
  return `${rankLabels[rank] ?? rank}${suitSymbols[suit] ?? suit}`;
}
