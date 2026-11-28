"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { asCoins, symbols, type SlotSymbol } from "@/lib/casino";
import { useCasino } from "@/components/CasinoProvider";

export default function SlotsPage() {
  const { balance, addSlotSpin, resetCasino } = useCasino();
  const [bet, setBet] = useState(50);
  const [spinning, setSpinning] = useState(false);
  const [nowTick, setNowTick] = useState(0);
  const [winUntil, setWinUntil] = useState(0);
  const showWinFx = nowTick < winUntil;
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 120);
    return () => window.clearInterval(id);
  }, []);

  const [message, setMessage] = useState("Bereit fuer deinen ersten Spin.");
  const [messageType, setMessageType] = useState<"win" | "lose" | "">("");
  const [reels, setReels] = useState<[SlotSymbol, SlotSymbol, SlotSymbol]>(["🍒", "7️⃣", "💎"]);

  const randomVisualReels = (): [SlotSymbol, SlotSymbol, SlotSymbol] => {
    const pick = () => symbols[Math.floor(Math.random() * symbols.length)];
    return [pick(), pick(), pick()];
  };

  const onSpin = async () => {
    if (spinning) return;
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
    setSpinning(true);

    const intervalId = window.setInterval(() => {
      setReels(randomVisualReels());
    }, 90);

    await new Promise((resolve) => setTimeout(resolve, 1000));
    window.clearInterval(intervalId);

    const { reels: nextReels, payout } = addSlotSpin(normalizedBet);
    setReels(nextReels);
    if (payout > 0) {
      setWinUntil(Date.now() + 3000);
      if (payout > normalizedBet) {
        setMessageType("win");
        setMessage(`Gewinn! +${payout - normalizedBet} Coins (${nextReels.join(" ")})`);
      } else {
        setMessageType("");
        setMessage(`Einsatz zurueck. (${nextReels.join(" ")})`);
      }
    } else {
      setMessageType("lose");
      setMessage(`Leider verloren. -${normalizedBet - payout} Coins (${nextReels.join(" ")})`);
    }
    setSpinning(false);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      {showWinFx ? (
        <div className="slot-win-banner" aria-live="polite">
          <Image src="/big-win.png" alt="Big Win" width={760} height={570} className="slot-win-banner-image" priority />
        </div>
      ) : null}
      <section className="card">
        <h2 className="text-2xl font-bold">Slot Machine</h2>
        <p className="muted mt-1">Setze Coins und drehe die Walzen.</p>

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="muted">Guthaben:</span>
          <strong>{asCoins(balance)}</strong>
        </div>

        <div className="mt-3 flex items-center justify-between gap-4">
          <label htmlFor="bet">Einsatz</label>
          <input id="bet" type="number" min={10} step={10} value={bet} onChange={(e) => setBet(Number(e.target.value))} />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {reels.map((symbol, idx) => (
            <div key={`${symbol}-${idx}`} className={`reel ${spinning ? "reel-spin" : ""}`}>
              {symbol === "💎" ? (
                <span className="slot-symbol-frame slot-symbol-frame-diamond">
                  <Image src="/slot-diamond.png" alt="Diamond" width={56} height={56} className="slot-symbol-img slot-symbol-diamond" />
                </span>
              ) : symbol === "7️⃣" ? (
                <span className="slot-symbol-frame slot-symbol-frame-seven">
                  <Image src="/slot-seven.png" alt="Seven" width={56} height={56} className="slot-symbol-img slot-symbol-seven" />
                </span>
              ) : (
                symbol
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onSpin} disabled={spinning}>
            {spinning ? "Spinning..." : "Spin"}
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
