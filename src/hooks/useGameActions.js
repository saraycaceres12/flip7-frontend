import useGameStore from "../store/gameStore";

// Determina el tipo visual de una carta (backend devuelve number | string)
export function cardType(card) {
  if (typeof card === "number") return "number";
  if (card === "FREEZE")        return "freeze";
  if (card === "FLIP_THREE")    return "flip_three";
  if (card === "SECOND_CHANCE") return "second_chance";
  if (card === "X2")            return "x2";
  if (typeof card === "string" && card.startsWith("+")) return "plus";
  return "unknown";
}

export function cardLabel(card) {
  if (typeof card === "number") return String(card);
  if (card === "FREEZE")        return "❄";
  if (card === "FLIP_THREE")    return "×3";
  if (card === "SECOND_CHANCE") return "2nd";
  if (card === "X2")            return "×2";
  return card; // "+2", "+4", etc.
}

export function cardTooltip(card) {
  if (typeof card === "number") return `Numeric card: ${card}`;
  const tips = {
    FREEZE:        "Freeze — makes a player stand immediately",
    FLIP_THREE:    "Flip Three — makes a player draw 3 cards",
    SECOND_CHANCE: "Second Chance — protects once from a bust",
    X2:            "×2 — doubles your numeric card total",
  };
  if (tips[card]) return tips[card];
  if (card.startsWith("+")) return `${card} bonus points added to hand score`;
  return card;
}

export default function useGameActions() {
  const {
    gameState, phase, loading, error,
    startGame, drawCard, standPlayer, nextRound, resetGame, clearError,
  } = useGameStore();

  const currentPlayer = gameState?.status === "PLAYING"
    ? gameState.players[gameState.currentPlayerIndex]
    : null;

  const isRoundOver = phase === "ROUND_OVER" || phase === "FINISHED";
  const isFinished  = phase === "FINISHED";
  const isPlaying   = phase === "PLAYING";

  const canDraw = isPlaying && currentPlayer != null
    && !currentPlayer.eliminated && !currentPlayer.standing && !loading;

  const canStand = isPlaying && currentPlayer != null
    && !currentPlayer.eliminated && !currentPlayer.standing
    && (currentPlayer.cards?.length ?? 0) > 0 && !loading;

  const rankedPlayers = gameState
    ? [...gameState.players].sort((a, b) => b.totalScore - a.totalScore)
    : [];

  return {
    gameState, phase, loading, error,
    currentPlayer, isRoundOver, isFinished, isPlaying,
    canDraw, canStand, rankedPlayers,
    startGame, drawCard, standPlayer, nextRound, resetGame, clearError,
  };
}
