import { useMemo, useState } from "react";
import { DECKS } from "@/decks/loadDeck";
import type { Deck } from "@/decks/types";
import { createGame, type GameState, loadGame } from "@/engine";
import { Sheet } from "@/ui/Sheet";

type Props = {
  /** Broadcast the game to nearby phones. A session setting, owned by GameSession. */
  letOthersJoin: boolean;
  onLetOthersJoinChange: (on: boolean) => void;
  onShowJoinQr: () => void;
  onStart: (deck: Deck, game: GameState) => void;
};

const MIN_TEAMS = 1;
const MAX_TEAMS = 4;

function yearRange(deck: Deck): string {
  const years = deck.cards.map((card) => card.year).sort((a, b) => a - b);
  return years.length === 0 ? "—" : `${years[0]}–${years[years.length - 1]}`;
}

/**
 * Everything a game needs before it starts: deck, mode, teams — and the one saved
 * game, if there is one.
 *
 * **Start always starts a new game.** Restoring used to happen implicitly, just by
 * arriving at the round screen, which left no way to say "no, fresh please" and no way
 * to tell which of the two you had got. Resume is now a button, and the only route
 * back into a save.
 */
export function GameStartScreen({
  letOthersJoin,
  onLetOthersJoinChange,
  onShowJoinQr,
  onStart,
}: Props) {
  /**
   * The saved game, and which deck it belongs to.
   *
   * `loadGame` returns null for a deck the save is not for, so scanning is enough —
   * and it inherits the whole validation path for free: a save that fails its version,
   * shape or deck-rot checks simply produces no Resume button, which is exactly right.
   *
   * Read once on mount. Re-reading would be worse than useless: pressing Start
   * overwrites the save immediately, so a live value would blink away mid-screen.
   */
  const saved = useMemo(
    () =>
      DECKS.map((deck) => ({ deck, game: loadGame(deck) })).find(
        (candidate): candidate is { deck: Deck; game: GameState } =>
          candidate.game !== null,
      ),
    [],
  );

  const defaultDeck = DECKS.find((option) => option.id === "classics-international");
  const [deck, setDeck] = useState<Deck>(
    saved?.deck ?? defaultDeck ?? (DECKS[0] as Deck),
  );
  const [timeline, setTimeline] = useState((saved?.game.timelines.length ?? 0) > 0);
  // Remembered while "songs only" is selected, so toggling back and forth does not
  // silently discard a choice the host already made.
  const [teams, setTeams] = useState(Math.max(saved?.game.timelines.length ?? 0, 2));

  const [deckPickerOpen, setDeckPickerOpen] = useState(false);
  const [modePickerOpen, setModePickerOpen] = useState(false);

  return (
    <main className="screen">
      <h1 className="screen__title">New game</h1>

      <button
        type="button"
        className="deck-card deck-card--summary"
        onClick={() => setDeckPickerOpen(true)}
      >
        <div className="deck-card__name">{deck.name}</div>
        <div className="deck-card__meta">
          {deck.cards.length} songs · {yearRange(deck)}
        </div>
      </button>

      <button
        type="button"
        className="deck-card deck-card--summary"
        onClick={() => setModePickerOpen(true)}
      >
        <div className="deck-card__name">
          {timeline ? "Timeline in the app" : "Songs only"}
        </div>
        <div className="deck-card__meta">
          {timeline
            ? "Place each song on your team's timeline. First to 10 cards wins."
            : "You keep the timeline on paper. No teams, no score."}
        </div>
      </button>

      {deckPickerOpen && (
        <Sheet label="Choose deck" onClose={() => setDeckPickerOpen(false)}>
          <ul className="deck-list">
            {DECKS.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  className="deck-card"
                  aria-pressed={option.id === deck.id}
                  onClick={() => {
                    setDeck(option);
                    setDeckPickerOpen(false);
                  }}
                >
                  <div className="deck-card__name">{option.name}</div>
                  <div className="deck-card__meta">
                    {option.cards.length} songs · {yearRange(option)}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}

      {modePickerOpen && (
        <Sheet label="Choose game mode" onClose={() => setModePickerOpen(false)}>
          <ul className="deck-list">
            <li>
              <button
                type="button"
                className="deck-card"
                aria-pressed={!timeline}
                onClick={() => {
                  setTimeline(false);
                  setModePickerOpen(false);
                }}
              >
                <div className="deck-card__name">Songs only</div>
                <div className="deck-card__meta">
                  You keep the timeline on paper. No teams, no score.
                </div>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="deck-card"
                aria-pressed={timeline}
                onClick={() => {
                  setTimeline(true);
                  setModePickerOpen(false);
                }}
              >
                <div className="deck-card__name">Timeline in the app</div>
                <div className="deck-card__meta">
                  Place each song on your team's timeline. First to 10 cards wins.
                </div>
              </button>
            </li>
          </ul>
        </Sheet>
      )}

      {/* Teams are numbered, never named: a name means a text input and a keyboard
          over the screen, for something everyone in the room already knows. */}
      {timeline && (
        <div className="stepper">
          <span className="stepper__label" id="team-count">
            Teams
          </span>
          <div className="stepper__controls">
            <button
              type="button"
              className="stepper__button"
              aria-label="One fewer team"
              disabled={teams <= MIN_TEAMS}
              onClick={() => setTeams((n) => Math.max(MIN_TEAMS, n - 1))}
            >
              −
            </button>
            <output className="stepper__value" aria-labelledby="team-count">
              {teams}
            </output>
            <button
              type="button"
              className="stepper__button"
              aria-label="One more team"
              disabled={teams >= MAX_TEAMS}
              onClick={() => setTeams((n) => Math.min(MAX_TEAMS, n + 1))}
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Timeline mode only: a songs-only game has nothing for a viewer to show. Applies
          to Start and Resume alike. See docs/product/watching.md. */}
      {timeline && (
        <label className="toggle">
          <span className="toggle__text">
            <span className="toggle__label">Let others join</span>
            <span className="toggle__meta">
              Phones nearby can follow the game with "Join a game" — no Spotify needed.
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            aria-checked={letOthersJoin}
            className="toggle__switch"
            checked={letOthersJoin}
            onChange={(event) => onLetOthersJoinChange(event.target.checked)}
          />
        </label>
      )}

      {timeline && (
        <button
          type="button"
          className="btn btn--tertiary btn--inline"
          onClick={onShowJoinQr}
        >
          Show join QR
        </button>
      )}

      {timeline && teams === 1 && (
        <p className="screen__body">
          One team is a fine game on its own — you are building a single timeline
          together.
        </p>
      )}

      <div className="spacer" />

      <div className="footer">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() =>
            onStart(deck, createGame(deck, { teamCount: timeline ? teams : 0 }))
          }
        >
          Start
        </button>

        {/* Resumes what was saved, not what is selected above — the deck highlighted
            here has no bearing on a game already in progress. */}
        {saved && (
          <button
            type="button"
            className="btn btn--resume"
            onClick={() => onStart(saved.deck, saved.game)}
          >
            <span className="btn--resume__title">Resume game</span>
            <span className="btn--resume__meta">
              {saved.game.timelines.length > 0 ? "Timeline in the app" : "Songs only"}
              {" · "}
              {saved.deck.name}
            </span>
          </button>
        )}
      </div>
    </main>
  );
}
