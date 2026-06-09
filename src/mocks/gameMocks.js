// ============================================================
// gameMocks.js — solo para Playwright sin backend
// USE_MOCKS = false  →  backend real (producción)
// USE_MOCKS = true   →  simulación local (tests sin servidor)
// ============================================================

export const USE_MOCKS = false;

// ─── Helpers ──────────────────────────────────────────────────
// El backend devuelve cards como List<Object>:
//   números → 0-12 (integer)
//   especiales → "FREEZE" | "FLIP_THREE" | "SECOND_CHANCE" | "+2"|"+4"|"+6"|"+8"|"+10" | "X2"

function isNumericCard(c) { return typeof c === "number"; }

function buildDeck() {
  const deck = [];
  for (let v = 0; v <= 12; v++) {
    const n = v === 0 ? 1 : v;
    for (let i = 0; i < n; i++) deck.push(v);
  }
  for (let i = 0; i < 3; i++) {
    deck.push("FREEZE");
    deck.push("FLIP_THREE");
    deck.push("SECOND_CHANCE");
  }
  [2, 4, 6, 8, 10].forEach(v => deck.push(`+${v}`));
  deck.push("X2");
  // shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function calcScore(cards) {
  const nums = cards.filter(isNumericCard);
  const plus = cards.filter(c => typeof c === "string" && c.startsWith("+"))
    .reduce((s, c) => s + parseInt(c.slice(1)), 0);
  const x2 = cards.some(c => c === "X2");
  const numTotal = nums.reduce((s, v) => s + v, 0);
  return (x2 ? numTotal * 2 : numTotal) + plus;
}

function uniqueNumbers(cards) {
  return [...new Set(cards.filter(isNumericCard))];
}

function nextActive(players, from) {
  const n = players.length;
  let idx = (from + 1) % n;
  for (let i = 0; i < n; i++) {
    if (!players[idx].eliminated && !players[idx].standing) return idx;
    idx = (idx + 1) % n;
  }
  return from;
}

function closeRound(gs, players) {
  const updated = players.map(p => ({
    ...p,
    totalScore: p.standing ? p.totalScore + p.roundScore : p.totalScore,
  }));
  const gameWinner = updated.find(p => p.totalScore >= 200) ?? null;
  const roundWinner = [...updated].filter(p => p.standing)
    .sort((a, b) => b.roundScore - a.roundScore)[0]?.name ?? null;
  return {
    ...gs, players: updated,
    status: gameWinner ? "FINISHED" : "ROUND_OVER",
    winner: gameWinner?.name ?? null,
    roundWinner,
    currentPlayerIndex: -1,
  };
}

// ─── Mock API ─────────────────────────────────────────────────

export function mockStartGame(playerNames) {
  return {
    gameId: "mock-001",
    status: "PLAYING",
    round: 1,
    currentPlayerIndex: 0,
    lastCard: null,
    remainingCards: 94,
    winner: null,
    roundWinner: null,
    players: playerNames.map(name => ({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name, cards: [], roundScore: 0, totalScore: 0,
      standing: false, eliminated: false,
    })),
    _deck: buildDeck(),
  };
}

export function mockDrawCard(gs) {
  const deck = [...(gs._deck ?? buildDeck())];
  if (!deck.length) return closeRound(gs, gs.players);

  const idx = gs.currentPlayerIndex;
  const drawn = deck.pop();
  let players = gs.players.map(p => ({ ...p }));
  const p = players[idx];

  if (isNumericCard(drawn)) {
    const hasRepeat = uniqueNumbers(p.cards).includes(drawn);
    if (hasRepeat) {
      const hasSecondChance = p.cards.includes("SECOND_CHANCE");
      if (hasSecondChance) {
        // consume Second Chance, discard repeat
        const newCards = p.cards.filter((c, i) => {
          if (c === "SECOND_CHANCE") { return false; }
          return true;
        });
        // remove first occurrence of SECOND_CHANCE
        const scIdx = p.cards.indexOf("SECOND_CHANCE");
        const cards2 = [...p.cards];
        if (scIdx > -1) cards2.splice(scIdx, 1);
        players[idx] = { ...p, cards: cards2, roundScore: calcScore(cards2) };
      } else {
        players[idx] = { ...p, cards: [...p.cards, drawn], eliminated: true, roundScore: 0 };
      }
    } else {
      const newCards = [...p.cards, drawn];
      const flip7 = uniqueNumbers(newCards).length === 7;
      players[idx] = {
        ...p, cards: newCards,
        roundScore: calcScore(newCards) + (flip7 ? 15 : 0),
        standing: flip7,
      };
    }
  } else if (drawn === "FREEZE") {
    players[idx] = { ...p, cards: [...p.cards, drawn], standing: true };
  } else if (drawn === "SECOND_CHANCE") {
    // goes to player, can hold at most one
    if (!p.cards.includes("SECOND_CHANCE")) {
      players[idx] = { ...p, cards: [...p.cards, drawn] };
    }
    // if already has one → discard silently
  } else if (drawn === "FLIP_THREE") {
    players[idx] = { ...p, cards: [...p.cards, drawn] };
    // draw 3 more for same player (recursive-ish)
    for (let i = 0; i < 3; i++) {
      if (!deck.length) break;
      const extra = deck.pop();
      const pp = players[idx];
      if (pp.eliminated || pp.standing) break;
      if (isNumericCard(extra)) {
        const hasRepeat2 = uniqueNumbers(pp.cards).includes(extra);
        if (hasRepeat2) {
          if (pp.cards.includes("SECOND_CHANCE")) {
            const scIdx = pp.cards.indexOf("SECOND_CHANCE");
            const c2 = [...pp.cards]; c2.splice(scIdx, 1);
            players[idx] = { ...pp, cards: c2, roundScore: calcScore(c2) };
          } else {
            players[idx] = { ...pp, cards: [...pp.cards, extra], eliminated: true, roundScore: 0 };
          }
        } else {
          const nc = [...pp.cards, extra];
          const f7 = uniqueNumbers(nc).length === 7;
          players[idx] = { ...pp, cards: nc, roundScore: calcScore(nc) + (f7 ? 15 : 0), standing: f7 };
        }
      } else {
        players[idx] = { ...players[idx], cards: [...players[idx].cards, extra] };
        if (extra === "FREEZE") { players[idx] = { ...players[idx], standing: true }; break; }
        if (extra === "SECOND_CHANCE" && !players[idx].cards.includes("SECOND_CHANCE")) {
          // already added above
        }
      }
    }
  } else {
    // +2, +4, +6, +8, +10, X2
    const newCards = [...p.cards, drawn];
    players[idx] = { ...p, cards: newCards, roundScore: calcScore(newCards) };
  }

  const nextIdx = (players[idx].eliminated || players[idx].standing)
    ? nextActive(players, idx) : nextActive(players, idx); // always advance after draw

  const base = { ...gs, _deck: deck, players, currentPlayerIndex: nextIdx,
    lastCard: drawn, remainingCards: deck.length, status: "PLAYING" };
  const allDone = players.every(p => p.eliminated || p.standing);
  return allDone ? closeRound(base, players) : base;
}

export function mockStand(gs) {
  const idx = gs.currentPlayerIndex;
  const players = gs.players.map((p, i) =>
    i === idx ? { ...p, standing: true } : p
  );
  const nextIdx = nextActive(players, idx);
  const base = { ...gs, players, currentPlayerIndex: nextIdx, lastCard: null };
  const allDone = players.every(p => p.eliminated || p.standing);
  return allDone ? closeRound(base, players) : { ...base, status: "PLAYING" };
}

export function mockNextRound(gs) {
  return {
    ...gs,
    status: "PLAYING",
    round: gs.round + 1,
    currentPlayerIndex: 0,
    lastCard: null,
    remainingCards: 94,
    winner: null,
    roundWinner: null,
    _deck: buildDeck(),
    players: gs.players.map(p => ({
      ...p, cards: [], roundScore: 0, standing: false, eliminated: false,
    })),
  };
}
