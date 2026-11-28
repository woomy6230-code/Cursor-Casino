const symbols = ["🍒", "🍋", "⭐", "🔔", "💎", "7️⃣"];
const startingBalance = 1000;

const state = {
  balance: startingBalance,
  spins: 0,
  wins: 0,
  losses: 0,
  bestBalance: startingBalance,
  history: [],
};

const els = {
  reels: Array.from(document.querySelectorAll(".reel")),
  balance: document.getElementById("balance"),
  bet: document.getElementById("bet"),
  message: document.getElementById("message"),
  spins: document.getElementById("spins"),
  wins: document.getElementById("wins"),
  losses: document.getElementById("losses"),
  bestBalance: document.getElementById("bestBalance"),
  history: document.getElementById("history"),
  leaderboard: document.getElementById("leaderboardList"),
  spinBtn: document.getElementById("spinBtn"),
  resetBtn: document.getElementById("resetBtn"),
};

function randInt(max) {
  return Math.floor(Math.random() * max);
}

function spinReels() {
  return [symbols[randInt(symbols.length)], symbols[randInt(symbols.length)], symbols[randInt(symbols.length)]];
}

function calcPayout(reels, bet) {
  const [a, b, c] = reels;
  if (a === b && b === c) {
    if (a === "7️⃣") return bet * 12;
    if (a === "💎") return bet * 8;
    return bet * 5;
  }

  if (a === b || b === c || a === c) return bet * 2;
  return 0;
}

function asCurrency(n) {
  return `${n.toLocaleString("de-DE")} Coins`;
}

function render() {
  els.balance.textContent = asCurrency(state.balance);
  els.spins.textContent = String(state.spins);
  els.wins.textContent = String(state.wins);
  els.losses.textContent = String(state.losses);
  els.bestBalance.textContent = asCurrency(state.bestBalance);

  els.history.innerHTML = "";
  state.history.slice(0, 12).forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = entry;
    els.history.appendChild(li);
  });

  const bots = [
    { name: "NeonAce", score: 1850 },
    { name: "LuckyLuna", score: 1600 },
    { name: "SpinKing", score: 1420 },
    { name: "CherryFox", score: 1230 },
  ];
  const board = [...bots, { name: "Du", score: state.balance }].sort((x, y) => y.score - x.score);
  els.leaderboard.innerHTML = "";
  board.forEach((row) => {
    const li = document.createElement("li");
    li.textContent = `${row.name}: ${asCurrency(row.score)}`;
    els.leaderboard.appendChild(li);
  });
}

function setMessage(text, type = "") {
  els.message.textContent = text;
  els.message.className = "message";
  if (type) els.message.classList.add(type);
}

function validateBet() {
  const bet = Number(els.bet.value);
  if (!Number.isFinite(bet) || bet < 10) {
    setMessage("Mindesteinsatz ist 10 Coins.", "lose");
    return null;
  }
  if (bet > state.balance) {
    setMessage("Nicht genug Guthaben fuer diesen Einsatz.", "lose");
    return null;
  }
  return Math.floor(bet);
}

function addHistory(line) {
  state.history.unshift(line);
}

function onSpin() {
  const bet = validateBet();
  if (bet === null) return;

  const reels = spinReels();
  reels.forEach((r, idx) => {
    els.reels[idx].textContent = r;
  });

  state.spins += 1;
  state.balance -= bet;
  const payout = calcPayout(reels, bet);
  state.balance += payout;
  state.bestBalance = Math.max(state.bestBalance, state.balance);

  if (payout > bet) {
    state.wins += 1;
    setMessage(`Gewinn! +${payout - bet} Coins (${reels.join(" ")})`, "win");
  } else if (payout === bet) {
    setMessage(`Einsatz zurueck. (${reels.join(" ")})`);
  } else {
    state.losses += 1;
    setMessage(`Leider verloren. -${bet - payout} Coins (${reels.join(" ")})`, "lose");
  }

  addHistory(`#${state.spins} Einsatz ${bet} -> Auszahlung ${payout} (${reels.join(" ")})`);

  if (state.balance <= 0) {
    setMessage("Game Over. Nutze 'Reset Demo' fuer neues Startguthaben.", "lose");
    state.balance = 0;
  }

  render();
}

function onReset() {
  state.balance = startingBalance;
  state.spins = 0;
  state.wins = 0;
  state.losses = 0;
  state.bestBalance = startingBalance;
  state.history = [];
  els.reels[0].textContent = "🍒";
  els.reels[1].textContent = "⭐";
  els.reels[2].textContent = "💎";
  setMessage("Demo wurde zurueckgesetzt.");
  render();
}

els.spinBtn.addEventListener("click", onSpin);
els.resetBtn.addEventListener("click", onReset);

render();
