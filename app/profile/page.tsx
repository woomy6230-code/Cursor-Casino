"use client";

import { asCoins } from "@/lib/casino";
import { useCasino } from "@/components/CasinoProvider";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const { spins, wins, losses, bestBalance, history, playerName, setPlayerName } = useCasino();
  const [draftName, setDraftName] = useState(playerName);
  const [savedPulse, setSavedPulse] = useState(false);
  const [savePressed, setSavePressed] = useState(false);

  useEffect(() => {
    if (!savedPulse) return;
    const timeout = window.setTimeout(() => setSavedPulse(false), 1200);
    return () => window.clearTimeout(timeout);
  }, [savedPulse]);

  const onSaveName = () => {
    setSavePressed(true);
    window.setTimeout(() => setSavePressed(false), 140);
    setPlayerName(draftName);
    setSavedPulse(true);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <section className="card">
        <h2 className="text-2xl font-bold">Profil</h2>
        <div className="mt-3 rounded-md border border-slate-700 bg-slate-950 p-3">
          <p className="muted mb-2">Dein Anzeigename</p>
          <div className="flex flex-wrap items-center gap-2">
            <input value={draftName} onChange={(e) => setDraftName(e.target.value)} maxLength={20} />
            <button type="button" onClick={onSaveName} className={savePressed ? "save-button-pressed" : ""}>
              Speichern
            </button>
            {savedPulse ? <span className="save-indicator save-indicator-active">Gespeichert</span> : null}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          <Stat label="Spins" value={String(spins)} />
          <Stat label="Gewinne" value={String(wins)} />
          <Stat label="Verluste" value={String(losses)} />
          <Stat label="Bestes Guthaben" value={asCoins(bestBalance)} />
        </div>

        <h3 className="mt-5 text-lg font-semibold">Spiel-Historie</h3>
        <ul className="muted mt-2 max-h-80 list-disc space-y-1 overflow-auto pl-5">
          {history.length === 0 ? (
            <li>Noch keine Spiele.</li>
          ) : (
            history.map((entry) => (
              <li key={entry.id}>
                #{entry.id} [{entry.game}] Einsatz {entry.bet} - Auszahlung {entry.payout} ({entry.detail})
              </li>
            ))
          )}
        </ul>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-slate-700 bg-slate-950 px-2 py-2">
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
