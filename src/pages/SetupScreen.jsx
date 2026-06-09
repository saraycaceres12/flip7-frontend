// ============================================================
// src/pages/SetupScreen.jsx
// Pantalla de inicio: ingresar nombres y lanzar la partida.
// ============================================================

import { useState } from "react";
import useGameActions from "../hooks/useGameActions";
import "./SetupScreen.css";

const MIN_PLAYERS = 4;
const MAX_PLAYERS = 6;

export default function SetupScreen() {
  const [playerNames, setPlayerNames] = useState(["", "", "", ""]);
  const { startGame, loading, error, clearError } = useGameActions();

  const addPlayer = () => {
    if (playerNames.length < MAX_PLAYERS)
      setPlayerNames([...playerNames, ""]);
  };

  const removePlayer = (index) => {
    if (playerNames.length > MIN_PLAYERS)
      setPlayerNames(playerNames.filter((_, i) => i !== index));
  };

  const updateName = (index, value) => {
    clearError();
    const updated = [...playerNames];
    updated[index] = value;
    setPlayerNames(updated);
  };

  const handleStart = () => {
    const names = playerNames.map((n) => n.trim()).filter(Boolean);
    if (names.length < MIN_PLAYERS) return;
    if (new Set(names).size !== names.length) return;
    startGame(names);
  };

  const filledNames = playerNames.map((n) => n.trim()).filter(Boolean);
  const hasDuplicates = new Set(filledNames).size !== filledNames.length;
  const canStart = filledNames.length >= MIN_PLAYERS && !hasDuplicates && !loading;

  const isDuplicate = (name) =>
    name.trim().length > 0 &&
    filledNames.filter((n) => n === name.trim()).length > 1;

  return (
    <div className="setup-screen">
      {/* Decorative cards in background */}
      <div className="bg-cards" aria-hidden="true">
        {["7", "3", "0", "12", "5"].map((n, i) => (
          <div key={i} className={`bg-card bg-card--${i}`}>{n}</div>
        ))}
      </div>

      <div className="setup-card">
        <div className="setup-header">
          <div className="setup-logo">🃏</div>
          <h1 className="setup-title">FLIP 7</h1>
          <p className="setup-subtitle">Push your luck · Know when to stop</p>
        </div>

        <div className="setup-players">
          <div className="setup-section-label">
            <span>Players</span>
            <span className="player-count">
              {filledNames.length} / {MAX_PLAYERS}
            </span>
          </div>

          {playerNames.map((name, index) => (
            <div key={index} className="player-row">
              <div className={`player-avatar ${name.trim() ? "player-avatar--filled" : ""}`}>
                {name.trim() ? name.trim()[0].toUpperCase() : (index + 1)}
              </div>
              <input
                className={`player-input ${isDuplicate(name) ? "input-error" : ""}`}
                type="text"
                placeholder={`Player ${index + 1}`}
                value={name}
                maxLength={20}
                autoFocus={index === 0}
                onChange={(e) => updateName(index, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && canStart) handleStart();
                }}
              />
              {playerNames.length > MIN_PLAYERS && (
                <button
                  className="remove-btn"
                  onClick={() => removePlayer(index)}
                  title="Remove player"
                  tabIndex={-1}
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          {playerNames.length < MAX_PLAYERS && (
            <button className="add-player-btn" onClick={addPlayer}>
              <span className="add-icon">+</span> Add player
            </button>
          )}
        </div>

        {hasDuplicates && (
          <p className="validation-msg">⚠ Player names must be unique</p>
        )}
        {error && (
          <p className="error-msg">⚠ {error}</p>
        )}

        <button
          className={`start-btn ${canStart ? "start-btn--active" : ""}`}
          onClick={handleStart}
          disabled={!canStart}
          data-testid="btn-start"
        >
          {loading
            ? <span className="spinner" />
            : <><span className="start-icon">▶</span> Start Game</>
          }
        </button>

        <div className="setup-rules">
          <span>4–6 players</span>
          <span className="dot">·</span>
          <span>First to 200 pts wins</span>
          <span className="dot">·</span>
          <span>7 cards = +15 bonus</span>
        </div>
      </div>
    </div>
  );
}
