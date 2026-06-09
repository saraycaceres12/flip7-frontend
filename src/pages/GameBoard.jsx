import useGameActions, { cardType, cardLabel, cardTooltip } from "../hooks/useGameActions";
import "./GameBoard.css";

const NUMBER_WORDS = {
  0: "ZERO", 1: "ONE", 2: "TWO", 3: "THREE", 4: "FOUR",
  5: "FIVE", 6: "SIX", 7: "SEVEN", 8: "EIGHT", 9: "NINE",
  10: "TEN", 11: "ELEVEN", 12: "TWELVE",
};

const NUMBER_COLORS = {
  0: "#FF4FA0", 1: "#A99CC8", 2: "#C9D93B", 3: "#FF5B73",
  4: "#4CCBE6", 5: "#46C66A", 6: "#B66AD8", 7: "#D98B7B",
  8: "#8BCF6A", 9: "#F4A13A", 10: "#F04040", 11: "#6A9EFF", 12: "#9A92B8",
};

// ─── CardChip ─────────────────────────────────────────────────
function CardChip({ card, isNew }) {
  const type = cardType(card);
  const isPower = type === "plus" || type === "x2";

  return (
    <span
      className={`card-chip card-chip--${type} ${isNew ? "card-chip--new" : ""}`}
      style={typeof card === "number" ? { "--card-accent": NUMBER_COLORS[card] } : undefined}
      title={cardTooltip(card)}
    >
      <span className="card-moon card-moon--top" aria-hidden="true" />
      <span className="card-moon card-moon--bottom" aria-hidden="true" />

      {type === "number" && (
        <>
          <span className="card-corner card-corner--tl" aria-hidden="true" />
          <span className="card-corner card-corner--tr" aria-hidden="true" />
          <span className="card-corner card-corner--bl" aria-hidden="true" />
          <span className="card-corner card-corner--br" aria-hidden="true" />
          <span className="card-feather card-feather--left" aria-hidden="true" />
          <span className="card-feather card-feather--right" aria-hidden="true" />
          <span className="card-number">{card}</span>
          <span className="card-word">{NUMBER_WORDS[card] ?? card}</span>
        </>
      )}

      {isPower && (
        <>
          <span className="card-power-label">AT THE END OF YOUR NUMBER CARDS</span>
          <span className="card-power-value">{cardLabel(card)}</span>
        </>
      )}

      {type === "flip_three" && (
        <>
          <span className="card-special-icons" aria-hidden="true">
            <span className="card-mini-card" />
            <span className="card-bolt">⚡</span>
            <span className="card-mini-card" />
          </span>
          <span className="card-special-title">FLIP THREE</span>
        </>
      )}

      {type === "freeze" && (
        <>
          <span className="card-special-icons card-special-icons--freeze" aria-hidden="true">
            <span className="card-lock">🔒</span>
            <span className="card-lock">🔒</span>
          </span>
          <span className="card-special-title card-special-title--freeze">FREEZE</span>
        </>
      )}

      {type === "second_chance" && (
        <>
          <span className="card-special-icons card-special-icons--hearts" aria-hidden="true">
            <span className="card-heart">♥</span>
            <span className="card-heart">♥</span>
          </span>
          <span className="card-special-title card-special-title--sc">SECOND CHANCE</span>
        </>
      )}

      {type === "unknown" && cardLabel(card)}
    </span>
  );
}

// ─── LastCardBanner ───────────────────────────────────────────
function LastCardBanner({ card }) {
  if (card === null || card === undefined) return null;
  const type = cardType(card);
  return (
    <div className={`last-card-banner last-card-banner--${type}`}>
      <span className="last-card-label">Last card drawn:</span>
      <CardChip card={card} />
      {type !== "number" && (
        <span className="last-card-tip">{cardTooltip(card)}</span>
      )}
    </div>
  );
}

// ─── CardSlot ─────────────────────────────────────────────────
function CardSlot({ card, isNew }) {
  return (
    <div className="card-slot">
      {card != null
        ? <CardChip card={card} isNew={isNew} />
        : <span className="card-slot-empty" aria-hidden="true" />}
    </div>
  );
}

// ─── PlayerPanel ──────────────────────────────────────────────
function PlayerPanel({ player, isActive, isLeader }) {
  const cards = player.cards ?? [];

  const numberCards  = cards.filter(c => typeof c === "number");
  const specialCards = cards.filter(c => typeof c !== "number");
  const uniqueNums   = [...new Set(numberCards)];

  const hasFlip7        = uniqueNums.length === 7 && player.standing;
  const hasSecondChance = specialCards.includes("SECOND_CHANCE");
  const hasX2           = specialCards.includes("X2");

  const status = player.eliminated ? "eliminated"
    : player.standing              ? "standing"
    : isActive                     ? "active"
    :                                "waiting";

  const statusLabel = {
    eliminated: "Bust",
    standing:   "Standing",
    active:     "Active",
    waiting:    "Waiting",
  }[status];

  const lastDrawnCard = numberCards[numberCards.length - 1];

  return (
    <div
      className={`player-panel player-panel--${status} ${isLeader ? "player-panel--leader" : ""}`}
      data-testid={`player-${player.id}`}
      title={`${uniqueNums.length}/7 unique · ${player.totalScore ?? 0} pts total`}
    >
      <div className="player-header">
        <div className="player-header-left">
          <span className="player-name">{player.name}</span>
          {isLeader && <span className="badge badge--leader" title="Leading score">👑</span>}
        </div>
        <div className="player-header-right">
          <span className="player-score-total">{player.totalScore ?? 0}</span>
          <span className="player-score-round" title="Round score">+{player.roundScore ?? 0}</span>
          {isActive && <span className="badge badge--active">ACTIVE</span>}
          {!isActive && (
            <span className={`player-status player-status--${status}`}>{statusLabel}</span>
          )}
          {hasFlip7        && <span className="badge badge--flip7" title="+15 bonus!">FLIP7</span>}
          {hasSecondChance && <span className="badge badge--sc" title="Second Chance">SC</span>}
          {hasX2           && <span className="badge badge--x2" title="×2 active">×2</span>}
        </div>
      </div>

      <div className="player-cards" data-testid={`cards-${player.id}`}>
        {Array.from({ length: 7 }).map((_, i) => (
          <CardSlot
            key={i}
            card={uniqueNums[i]}
            isNew={
              uniqueNums[i] === lastDrawnCard
              && isActive
              && !player.eliminated
            }
          />
        ))}
      </div>

      {/* Progreso 7 cartas — requerido por tests (.pip-label) */}
      <div className="cards-progress" title={`${uniqueNums.length}/7 unique cards`}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className={`pip ${i < uniqueNums.length ? "pip--filled" : ""}`} />
        ))}
        <span className="pip-label">{uniqueNums.length}/7</span>
      </div>

      {specialCards.length > 0 && (
        <div className="player-specials">
          {specialCards.map((card, i) => (
            <CardSlot key={`s${i}`} card={card} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── RoundOverPanel ───────────────────────────────────────────
function RoundOverPanel({ roundWinner, rankedPlayers, onNextRound, loading }) {
  return (
    <div className="overlay">
      <div className="overlay-card">
        <h2 className="overlay-title">Round Over</h2>
        {roundWinner
          ? <p className="overlay-subtitle">🏆 {roundWinner} wins this round!</p>
          : <p className="overlay-subtitle">Nobody stood — no points this round!</p>}
        <div className="scoreboard">
          {rankedPlayers.map((p, i) => (
            <div key={p.id} className={`scoreboard-row ${i === 0 ? "scoreboard-row--leader" : ""}`}>
              <span className="scoreboard-rank">#{i + 1}</span>
              <span className="scoreboard-name">{p.name}</span>
              <div className="scoreboard-right">
                <span className="scoreboard-score">{p.totalScore} pts</span>
                <div className="scoreboard-bar-wrap">
                  <div className="scoreboard-bar"
                    style={{ width: `${Math.min((p.totalScore / 200) * 100, 100)}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <button className="overlay-btn" onClick={onNextRound} disabled={loading}>
          {loading ? <span className="spinner-sm" /> : "Next Round →"}
        </button>
      </div>
    </div>
  );
}

// ─── GameOverPanel ────────────────────────────────────────────
function GameOverPanel({ winner, rankedPlayers, onNewGame }) {
  return (
    <div className="overlay">
      <div className="overlay-card">
        <div className="winner-trophy">🏆</div>
        <h2 className="overlay-title">Game Over</h2>
        <p className="overlay-subtitle winner-name">{winner} wins!</p>
        <div className="scoreboard">
          {rankedPlayers.map((p, i) => (
            <div key={p.id}
              className={`scoreboard-row ${p.name === winner ? "scoreboard-row--winner" : ""}`}>
              <span className="scoreboard-rank">#{i + 1}</span>
              <span className="scoreboard-name">{p.name}</span>
              <span className="scoreboard-score">{p.totalScore} pts</span>
            </div>
          ))}
        </div>
        <button className="overlay-btn" onClick={onNewGame}>Play Again</button>
      </div>
    </div>
  );
}

// ─── GameBoard (main) ─────────────────────────────────────────
export default function GameBoard() {
  const {
    gameState, phase, loading,
    currentPlayer, canDraw, canStand,
    rankedPlayers, isRoundOver, isFinished,
    drawCard, standPlayer, nextRound, resetGame,
  } = useGameActions();

  if (!gameState) return null;

  const { players, round, winner, roundWinner, lastCard, remainingCards } = gameState;

  const maxTotalScore = Math.max(...players.map(p => p.totalScore ?? 0), 0);
  const showActions = !isRoundOver && currentPlayer
    && !currentPlayer.eliminated && !currentPlayer.standing;

  return (
    <div className={`game-board ${showActions ? "game-board--with-dock" : ""}`}>

      <header className="board-header">
        <div className="board-logo">🃏 FLIP 7</div>
        <div className="board-meta">
          <span className="round-badge">Round {round}</span>
          {!isRoundOver && currentPlayer && (
            <span className="turn-indicator">{currentPlayer.name}'s turn</span>
          )}
          <span className="deck-counter" title="Cards left in deck">🂠 {remainingCards ?? "—"}</span>
        </div>
        <button className="quit-btn" onClick={resetGame}>Quit</button>
      </header>

      <div className="board-body">
        {!isRoundOver && <LastCardBanner card={lastCard} />}

        <div className="players-grid">
          {players.map((player, index) => (
            <PlayerPanel
              key={player.id}
              player={player}
              isActive={index === gameState.currentPlayerIndex && !isRoundOver}
              isLeader={(player.totalScore ?? 0) === maxTotalScore && maxTotalScore > 0}
            />
          ))}
        </div>
      </div>

      {showActions && (
        <div className="action-bar action-bar--fixed">
          <div className="action-buttons">
            <button className="action-btn action-btn--draw"
              onClick={drawCard} disabled={!canDraw} data-testid="btn-draw">
              {loading ? <span className="spinner-sm" /> : "🂠 Draw Card"}
            </button>
            <button className="action-btn action-btn--stand"
              onClick={standPlayer} disabled={!canStand} data-testid="btn-stand">
              {loading ? <span className="spinner-sm" /> : "✋ Stand"}
            </button>
          </div>
          {!canStand && !loading && (currentPlayer.cards?.length ?? 0) === 0 && (
            <p className="action-hint">Draw at least one card before standing</p>
          )}
        </div>
      )}

      {phase === "ROUND_OVER" && (
        <RoundOverPanel roundWinner={roundWinner} rankedPlayers={rankedPlayers}
          onNextRound={nextRound} loading={loading} />
      )}

      {isFinished && (
        <GameOverPanel winner={winner} rankedPlayers={rankedPlayers} onNewGame={resetGame} />
      )}
    </div>
  );
}
