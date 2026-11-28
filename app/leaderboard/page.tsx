"use client";

import { asCoins } from "@/lib/casino";
import { useCasino } from "@/components/CasinoProvider";

export default function LeaderboardPage() {
  const { balance, playerName } = useCasino();
  const board = [
    { name: "NeonAce", score: 1850 },
    { name: "LuckyLuna", score: 1600 },
    { name: "SpinKing", score: 1420 },
    { name: "CherryFox", score: 1230 },
    { name: playerName, score: balance }
  ].sort((a, b) => b.score - a.score);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <section className="card">
        <h2 className="text-2xl font-bold">Leaderboard (Demo)</h2>
        <p className="muted mt-1">Lokale Rangliste mit fiktiven Spielern + dir.</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          {board.map((entry) => (
            <li key={entry.name}>
              {entry.name}: {asCoins(entry.score)}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
