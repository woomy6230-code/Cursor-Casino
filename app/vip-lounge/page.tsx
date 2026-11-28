"use client";

import { useEffect, useMemo, useState } from "react";
import { asCoins } from "@/lib/casino";
import { useCasino } from "@/components/CasinoProvider";

const VIP_PRICE = 1000;

function formatRemaining(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, "0");
  const sec = (totalSec % 60).toString().padStart(2, "0");
  return `${min}:${sec}`;
}

export default function VipLoungePage() {
  const { balance, vipExpiresAt, buyVipAccess, playVipGame } = useCasino();
  const [bet, setBet] = useState(100);
  const [now, setNow] = useState(0);
  const [rollingVip, setRollingVip] = useState(false);
  const [vipRollDisplay, setVipRollDisplay] = useState<number | null>(null);
  const [message, setMessage] = useState("Willkommen in der VIP Lounge.");
  const [messageType, setMessageType] = useState<"win" | "lose" | "">("");

  useEffect(() => {
    const kickoff = window.setTimeout(() => setNow(Date.now()), 0);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(id);
    };
  }, []);

  const vipRemainingMs = Math.max(0, (vipExpiresAt ?? 0) - now);
  const isVip = vipRemainingMs > 0;

  const vipLabel = useMemo(() => {
    if (!isVip) return "Kein aktiver VIP-Status";
    return `VIP aktiv fuer ${formatRemaining(vipRemainingMs)}`;
  }, [isVip, vipRemainingMs]);

  const onBuyVip = () => {
    const result = buyVipAccess();
    setMessageType(result.ok ? "win" : "lose");
    setMessage(result.message);
    setNow(Date.now());
  };

  const onPlayVip = async () => {
    if (rollingVip) return;
    if (!isVip) {
      setMessageType("lose");
      setMessage("Kein VIP-Zugang. Kaufe zuerst VIP fuer 1.000 Coins.");
      return;
    }
    const normalizedBet = Math.floor(Number(bet));
    if (!Number.isFinite(normalizedBet) || normalizedBet < 50) {
      setMessageType("lose");
      setMessage("Mindesteinsatz im VIP-Game ist 50 Coins.");
      return;
    }
    if (normalizedBet > balance) {
      setMessageType("lose");
      setMessage("Nicht genug Guthaben fuer diesen VIP-Einsatz.");
      return;
    }

    setRollingVip(true);
    setMessageType("");
    setMessage("VIP-Wurf laeuft...");
    const interval = window.setInterval(() => {
      setVipRollDisplay(Math.floor(Math.random() * 100));
    }, 80);
    await new Promise((resolve) => setTimeout(resolve, 1300));
    window.clearInterval(interval);

    const { rolled, payout, won } = playVipGame(normalizedBet);
    setVipRollDisplay(rolled);
    if (won) {
      setMessageType("win");
      setMessage(`VIP Treffer! Wurf ${rolled}. Gewinn +${payout - normalizedBet} Coins.`);
    } else {
      setMessageType("lose");
      setMessage(`Kein Treffer. Wurf ${rolled}. Verlust -${normalizedBet} Coins.`);
    }
    setRollingVip(false);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <section className="card">
        <h2 className="text-2xl font-bold">VIP Lounge</h2>
        <p className="muted mt-1">Exklusiver Bereich. Zugang kostet {VIP_PRICE} Coins und laeuft nach Zeit ab.</p>

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="muted">Guthaben:</span>
          <strong>{asCoins(balance)}</strong>
        </div>

        <div className="mt-2 flex items-center justify-between gap-4">
          <span className="muted">Status:</span>
          <strong className={isVip ? "text-emerald-400" : "text-rose-400"}>{vipLabel}</strong>
        </div>

        {!isVip ? (
          <div className="mt-4">
            <button type="button" onClick={onBuyVip}>
              VIP freischalten ({VIP_PRICE} Coins)
            </button>
          </div>
        ) : null}

        <div className="mt-5 rounded-md border border-slate-700 bg-slate-950 p-3">
          <h3 className="text-lg font-semibold">VIP High Roller</h3>
          <div className="mt-1 flex items-start justify-between gap-3">
            <p className="muted">Spezialspiel nur fuer VIPs mit transparenter Regelanzeige.</p>
            <span className="vip-rules">0-49 kein Gewinn | 50-98 Gewinn | 99 Jackpot (+1000)</span>
          </div>
          <p className="muted mt-2 text-sm">Hinweis: Gewinnchance ca. 25%, Jackpot (99) ca. 1%.</p>
          <div className="mt-3 flex justify-center">
            <div className={`vip-roll-card ${rollingVip ? "vip-roll-anim" : ""} ${messageType === "win" ? "vip-roll-win" : ""} ${messageType === "lose" ? "vip-roll-lose" : ""}`}>
              <span className="vip-roll-label">High Roller</span>
              <strong>{vipRollDisplay ?? "--"}</strong>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-4">
            <label htmlFor="vip-bet">Einsatz</label>
            <input id="vip-bet" type="number" min={50} step={10} value={bet} onChange={(e) => setBet(Number(e.target.value))} />
          </div>
          <div className="mt-3">
            <button type="button" onClick={onPlayVip} disabled={!isVip || rollingVip}>
              {rollingVip ? "Rolling..." : "VIP Game spielen"}
            </button>
          </div>
        </div>

        <p className={`mt-3 min-h-6 ${messageType === "win" ? "text-emerald-400" : ""} ${messageType === "lose" ? "text-rose-400" : ""}`}>
          {message}
        </p>
      </section>
    </main>
  );
}
