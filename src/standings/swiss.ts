/**
 * GC-Stats — swiss module
 *
 * Swiss standings, ranked by match record then the configured tiebreakers.
 *
 * @copyright Copyright (c) 2026 Osthelia — Bracket-Engine
 * @license   https://github.com/Osthelia/Bracket-Engine/blob/main/LICENSE.md MIT
 * @link      https://github.com/Osthelia/Bracket-Engine
 */

import type { StandingsCalculator, StandingsEntry, StandingsTiebreaker, RankedStandingsEntry, RankOptions } from "./types";
import { rankEntries } from "./rank";

export type SwissStandingsTiebreaker = StandingsTiebreaker;

export interface SwissStandingsConfig extends RankOptions {
  tiebreakers: readonly SwissStandingsTiebreaker[];
}

/** Match record first, then the configured tiebreaker chain (see rankEntries). */
export function createSwissStandings(config: SwissStandingsConfig): StandingsCalculator {
  return {
    recompute(entries: StandingsEntry[]): RankedStandingsEntry[] {
      return rankEntries(entries, config.tiebreakers, config);
    },
  };
}
