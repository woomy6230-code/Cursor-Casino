"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { calcPayout, spinReels, type SlotSymbol } from "@/lib/casino";

type GameType = "slots" | "roulette" | "vip";

export type HistoryItem = {
  id: number;
  game: GameType;
  bet: number;
  payout: number;
  detail: string;
};

type CasinoState = {
  playerName: string;
  balance: number;
  vipExpiresAt: number | null;
  bestBalance: number;
  spins: number;
  wins: number;
  losses: number;
  history: HistoryItem[];
};

type CasinoContextValue = CasinoState & {
  isVipActive: boolean;
  setPlayerName: (name: string) => void;
  addSlotSpin: (bet: number) => { reels: [SlotSymbol, SlotSymbol, SlotSymbol]; payout: number };
  addRouletteSpin: (bet: number, color: "red" | "black") => { rolled: "red" | "black" | "green"; payout: number };
  buyVipAccess: () => { ok: boolean; message: string };
  playVipGame: (bet: number) => { rolled: number; payout: number; won: boolean };
  resetCasino: () => void;
};

const STARTING_BALANCE = 1000;
const VIP_PRICE = 1000;
const VIP_DURATION_MS = 5 * 60 * 1000;
const STORAGE_KEY = "cursor-casino-state";

const initialState: CasinoState = {
  playerName: "Du",
  balance: STARTING_BALANCE,
  vipExpiresAt: null,
  bestBalance: STARTING_BALANCE,
  spins: 0,
  wins: 0,
  losses: 0,
  history: []
};

const CasinoContext = createContext<CasinoContextValue | null>(null);

export function CasinoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CasinoState>(initialState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setState(JSON.parse(raw) as CasinoState);
      }
    } catch {
      setState(initialState);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, loaded]);

  const addHistory = useCallback((entry: Omit<HistoryItem, "id">) => {
    setState((prev) => {
      const id = prev.spins + 1;
      const nextBalance = Math.max(prev.balance - entry.bet + entry.payout, 0);
      return {
        playerName: prev.playerName,
        balance: nextBalance,
        vipExpiresAt: prev.vipExpiresAt,
        bestBalance: Math.max(prev.bestBalance, nextBalance),
        spins: id,
        wins: prev.wins + (entry.payout >= entry.bet ? 1 : 0),
        losses: prev.losses + (entry.payout < entry.bet ? 1 : 0),
        history: [{ id, ...entry }, ...prev.history].slice(0, 30)
      };
    });
  }, []);

  const addSlotSpin = useCallback<CasinoContextValue["addSlotSpin"]>((bet) => {
    const reels = spinReels();
    const payout = calcPayout(reels, bet);
    addHistory({
      game: "slots",
      bet,
      payout,
      detail: reels.join(" ")
    });
    return { reels, payout };
  }, [addHistory]);

  const addRouletteSpin = useCallback<CasinoContextValue["addRouletteSpin"]>((bet, color) => {
    const roll = Math.floor(Math.random() * 37);
    const rolled: "red" | "black" | "green" = roll === 0 ? "green" : roll % 2 === 0 ? "black" : "red";
    const payout = rolled === color ? bet * 2 : 0;
    addHistory({
      game: "roulette",
      bet,
      payout,
      detail: `Dein Tipp: ${color}, Ergebnis: ${rolled} (${roll})`
    });
    return { rolled, payout };
  }, [addHistory]);

  const buyVipAccess = useCallback<CasinoContextValue["buyVipAccess"]>(() => {
    let result: { ok: boolean; message: string } = { ok: false, message: "Kauf fehlgeschlagen." };
    setState((prev) => {
      const now = Date.now();
      if (prev.balance < VIP_PRICE) {
        result = { ok: false, message: "Du brauchst 1.000 Coins fuer VIP." };
        return prev;
      }
      const base = prev.vipExpiresAt && prev.vipExpiresAt > now ? prev.vipExpiresAt : now;
      result = { ok: true, message: "VIP freigeschaltet. Viel Spass in der VIP Lounge!" };
      return {
        ...prev,
        balance: prev.balance - VIP_PRICE,
        vipExpiresAt: base + VIP_DURATION_MS
      };
    });
    return result;
  }, []);

  const playVipGame = useCallback<CasinoContextValue["playVipGame"]>(
    (bet) => {
      const r = Math.random();
      let rolled: number;
      if (r < 0.75) {
        rolled = Math.floor(Math.random() * 50);
      } else if (r < 0.99) {
        rolled = 50 + Math.floor(Math.random() * 49);
      } else {
        rolled = 99;
      }

      const won = rolled >= 50;
      const bonus = won ? (rolled === 99 ? 1000 : (rolled - 49) * 12) : 0;
      const payout = won ? bet + bonus : 0;
      addHistory({
        game: "vip",
        bet,
        payout,
        detail: `VIP High Roller: Wurf ${rolled}${won ? `, Bonus +${bonus}` : ""}`
      });
      return { rolled, payout, won };
    },
    [addHistory]
  );

  const value = useMemo<CasinoContextValue>(
    () => {
      const now = Date.now();
      const isVipActive = Boolean(state.vipExpiresAt && state.vipExpiresAt > now);
      return {
        ...state,
        isVipActive,
        setPlayerName: (name: string) =>
          setState((prev) => ({
            ...prev,
            playerName: name.trim() || "Du"
          })),
        addSlotSpin,
        addRouletteSpin,
        buyVipAccess,
        playVipGame,
        resetCasino: () => setState(initialState)
      };
    },
    [state, addRouletteSpin, addSlotSpin, buyVipAccess, playVipGame]
  );

  return <CasinoContext.Provider value={value}>{children}</CasinoContext.Provider>;
}

export function useCasino() {
  const value = useContext(CasinoContext);
  if (!value) {
    throw new Error("useCasino must be used inside CasinoProvider");
  }
  return value;
}
