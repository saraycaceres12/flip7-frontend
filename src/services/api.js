// ============================================================
// src/services/api.js — capa de servicios
// Conectado al backend real (Henry/Juanpa).
// cards[] = List<Object>: enteros o strings especiales.
// ============================================================

import axios from "axios";
import { USE_MOCKS, mockStartGame, mockDrawCard, mockStand, mockNextRound } from "../mocks/gameMocks";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const client = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 8000,
});

client.interceptors.response.use(
  r => r,
  error => {
    const status  = error.response?.status;
    const message = error.response?.data?.message || error.message || "Unexpected error";
    if (status === 400) throw new Error(`Invalid request: ${message}`);
    if (status === 404) throw new Error(`Game not found`);
    if (status === 409) throw new Error(`Action not allowed: ${message}`);
    throw new Error(`Server error (${status ?? "network"}): ${message}`);
  }
);

const delay = ms => new Promise(r => setTimeout(r, ms));

export async function startGame(playerNames) {
  if (USE_MOCKS) { await delay(300); return mockStartGame(playerNames); }
  const { data } = await client.post("/games", { playerNames });
  return data;
}

export async function getGameState(gameId) {
  if (USE_MOCKS) throw new Error("use local state in mock mode");
  const { data } = await client.get(`/games/${gameId}`);
  return data;
}

export async function drawCard(gameId, currentState) {
  if (USE_MOCKS) { await delay(220); return mockDrawCard(currentState); }
  const { data } = await client.post(`/games/${gameId}/draw`);
  return data;
}

export async function standPlayer(gameId, currentState) {
  if (USE_MOCKS) { await delay(220); return mockStand(currentState); }
  const { data } = await client.post(`/games/${gameId}/stand`);
  return data;
}

export async function nextRound(gameId, currentState) {
  if (USE_MOCKS) { await delay(300); return mockNextRound(currentState); }
  const { data } = await client.post(`/games/${gameId}/next-round`);
  return data;
}
