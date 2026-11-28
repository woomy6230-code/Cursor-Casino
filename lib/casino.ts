export const symbols = ["🍒", "🍋", "🔔", "🍀", "💎", "7️⃣"] as const;

export type SlotSymbol = (typeof symbols)[number];

export type SpinResult = {
  reels: [SlotSymbol, SlotSymbol, SlotSymbol];
  payout: number;
};

export function spinReels(): [SlotSymbol, SlotSymbol, SlotSymbol] {
  const pick = () => symbols[Math.floor(Math.random() * symbols.length)];
  return [pick(), pick(), pick()];
}

export function calcPayout(reels: [SlotSymbol, SlotSymbol, SlotSymbol], bet: number): number {
  const [a, b, c] = reels;
  if (a === b && b === c) {
    if (a === "7️⃣") return bet * 12;
    if (a === "💎") return bet * 8;
    return bet * 5;
  }
  if (a === b || b === c || a === c) return bet * 2;
  return 0;
}

export function asCoins(value: number): string {
  return `${value.toLocaleString("de-DE")} Coins`;
}
