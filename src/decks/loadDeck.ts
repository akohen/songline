import abiEtOlivier from "@/decks/abi-et-olivier.json";
import classical from "@/decks/classical.json";
import classicsInternational from "@/decks/classics-international.json";
import hits19902010 from "@/decks/hits-1990-2010.json";
import hitsFr from "@/decks/hits-fr.json";
import hitsterRock from "@/decks/hitster-rock.json";
import rockPunkMetal from "@/decks/rock-punk-metal.json";
import testDeck from "@/decks/test-deck.json";
import type { Deck } from "@/decks/types";
import womenIntl from "@/decks/women-intl.json";

/**
 * Decks are bundled at build time — no CMS, no database, versioned with the code.
 * Validated by `pnpm validate:decks`.
 *
 * The test deck is listed first so it is the obvious pick when trying the app out.
 * Its songs deliberately do not appear in the real deck, so testing does not spoil
 * cards you would rather hear for the first time during a game.
 */
export const DECKS: Deck[] = [
  testDeck as Deck,
  classicsInternational as Deck,
  hitsterRock as Deck,
  hitsFr as Deck,
  womenIntl as Deck,
  rockPunkMetal as Deck,
  classical as Deck,
  abiEtOlivier as Deck,
  hits19902010 as Deck,
];

export function getDeck(id: string): Deck | undefined {
  return DECKS.find((deck) => deck.id === id);
}
