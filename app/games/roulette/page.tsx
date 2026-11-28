"use client";

import { useState } from "react";
import { asCoins } from "@/lib/casino";
import { useCasino } from "@/components/CasinoProvider";

export default function RoulettePage() {
  const { balance, addRouletteSpin, resetCasino } = useCasino();
  const [bet, setBet] = useState(50);
  const [color, setColor] = useState<"red" | "black">("red");
  const [rolling, setRolling] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [ballAngle, setBallAngle] = useState(0);
  const [message, setMessage] = useState("Waehle Rot oder Schwarz und starte.");
  const [messageType, setMessageType] = useState<"win" | "lose" | "">("");
  const spinDurationMs = 1200;

  const onSpin = async () => {
    if (rolling) return;
    const normalizedBet = Math.floor(Number(bet));
    if (!Number.isFinite(normalizedBet) || normalizedBet < 10) {
      setMessageType("lose");
      setMessage("Mindesteinsatz ist 10 Coins.");
      return;
    }
    if (normalizedBet > balance) {
      setMessageType("lose");
      setMessage("Nicht genug Guthaben fuer diesen Einsatz.");
      return;
    }

    setRolling(true);
    const randomTarget = Math.random() * 360;
    const wheelTurns = 1080 + Math.random() * 240;
    const ballTurns = 1440 + Math.random() * 300;
    setWheelAngle((prev) => prev + wheelTurns);
    setBallAngle((prev) => prev - ballTurns - randomTarget);

    const { rolled, payout } = addRouletteSpin(normalizedBet, color);
    await new Promise((resolve) => setTimeout(resolve, spinDurationMs));
    setRolling(false);
    if (payout > 0) {
      setMessageType("win");
      setMessage(`Treffer! Ergebnis: ${rolled}. Gewinn +${payout - normalizedBet} Coins.`);
    } else {
      setMessageType("lose");
      setMessage(`Daneben. Ergebnis: ${rolled}. Verlust -${normalizedBet} Coins.`);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <section className="card">
        <h2 className="text-2xl font-bold">Roulette (Red/Black)</h2>
        <p className="muted mt-1">Bei Treffer bekommst du den doppelten Einsatz.</p>
        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="muted">Guthaben:</span>
          <strong>{asCoins(balance)}</strong>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4">
          <label htmlFor="rbet">Einsatz</label>
          <input id="rbet" type="number" min={10} step={10} value={bet} onChange={(e) => setBet(Number(e.target.value))} />
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" className={color === "red" ? "chip active-chip" : "chip"} onClick={() => setColor("red")}>
            Rot
          </button>
          <button type="button" className={color === "black" ? "chip active-chip" : "chip"} onClick={() => setColor("black")}>
            Schwarz
          </button>
        </div>
        <div className="mt-5 flex justify-center">
          <div className="roulette-stage" aria-label="Roulette Tisch">
            <div
              className="roulette-wheel"
              style={{
                transform: `rotate(${wheelAngle}deg)`,
                transition: rolling ? `transform ${spinDurationMs}ms cubic-bezier(0.2, 0.7, 0.1, 1)` : "none"
              }}
            >
              <div className="roulette-wheel-inner" />
            </div>
            <div
              className="roulette-ball-track"
              style={{
                transform: `rotate(${ballAngle}deg)`,
                transition: rolling ? `transform ${spinDurationMs}ms cubic-bezier(0.2, 0.7, 0.1, 1)` : "none"
              }}
            >
              <div className="roulette-ball" />
            </div>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onSpin} disabled={rolling}>
            {rolling ? "Dreht..." : "Drehen"}
          </button>
          <button type="button" className="ghost" onClick={resetCasino}>
            Reset Demo
          </button>
        </div>
        <p className={`mt-3 min-h-6 ${messageType === "win" ? "text-emerald-400" : ""} ${messageType === "lose" ? "text-rose-400" : ""}`}>
          {message}
        </p>
      </section>
    </main>
  );
}
