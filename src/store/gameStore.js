import { create } from "zustand";
import { startGame, drawCard, standPlayer, nextRound } from "../services/api";

const useGameStore = create((set, get) => ({
  gameState: null,
  phase: "SETUP",   // SETUP | PLAYING | ROUND_OVER | FINISHED
  loading: false,
  error: null,

  startGame: async (playerNames) => {
    set({ loading: true, error: null });
    try {
      const gs = await startGame(playerNames);
      set({ gameState: gs, phase: derivePhase(gs), loading: false });
    } catch (e) { set({ loading: false, error: e.message }); }
  },

  drawCard: async () => {
    const { gameState } = get();
    if (!gameState) return;
    set({ loading: true, error: null });
    try {
      const updated = await drawCard(gameState.gameId, gameState);
      set({ gameState: updated, phase: derivePhase(updated), loading: false });
    } catch (e) { set({ loading: false, error: e.message }); }
  },

  standPlayer: async () => {
    const { gameState } = get();
    if (!gameState) return;
    set({ loading: true, error: null });
    try {
      const updated = await standPlayer(gameState.gameId, gameState);
      set({ gameState: updated, phase: derivePhase(updated), loading: false });
    } catch (e) { set({ loading: false, error: e.message }); }
  },

  nextRound: async () => {
    const { gameState } = get();
    if (!gameState) return;
    set({ loading: true, error: null });
    try {
      const updated = await nextRound(gameState.gameId, gameState);
      set({ gameState: updated, phase: derivePhase(updated), loading: false });
    } catch (e) { set({ loading: false, error: e.message }); }
  },

  resetGame:  () => set({ gameState: null, phase: "SETUP", loading: false, error: null }),
  clearError: () => set({ error: null }),
}));

function derivePhase(gs) {
  if (gs.status === "FINISHED")   return "FINISHED";
  if (gs.status === "ROUND_OVER") return "ROUND_OVER";
  return "PLAYING";
}

export default useGameStore;
