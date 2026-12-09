/**
 * GC-Stats — Standings types
 *
 * Shared standings data shapes and the generic rank assignment helper used
 * by both the round-robin and Swiss standings calculators.
 *
 * @copyright Copyright (c) 2026 Osthelia — Bracket-Engine
 * @license   https://github.com/Osthelia/Bracket-Engine/blob/main/LICENSE.md MIT
 * @link      https://github.com/Osthelia/Bracket-Engine
 */

export type StandingsTiebreaker = "points" | "buchholz" | "buchholz_median" | "map_diff" | "round_diff" | "head_to_head" | "head_to_head_points" | "h2h_map_diff" | "h2h_round_diff" | "seed";

/** Results of one entry against one opponent, seen from the entry. */
export interface HeadToHeadRecord {
  wins: number;
  losses: number;
  mapDiff: number;
  roundDiff: number;
}

export interface StandingsEntry {
  id: string;
  seed: number;
  wins: number;
  losses: number;
  buchholz: number; // hundredths
  /** Median-Buchholz in hundredths (see `medianBuchholz`), omitted (treated as 0) when the caller does not track it. */
  buchholzMedian?: number;
  roundDiff: number;
  /** Maps won minus maps lost, omitted (treated as 0) when the caller does not track it. */
  mapDiff?: number;
  /** opponentId -> every meeting with that opponent. */
  meetings?: Map<string, HeadToHeadRecord>;
  /** @deprecated Use `meetings`, this holds one result per opponent and is only read without it. */
  headToHead?: Map<string, "win" | "loss">;
  /** Optional configurable points tally (match/map/round win, forfeit win —
   *  the actual point VALUES are a caller concern, this is just a generic
   *  sortable score) — omitted (treated as 0) when a container has no
   *  points-based tiebreaker configured. */
  points?: number;
}

export interface RankOptions {
  /** Default true: teams still tied after a rule split a tie start the chain again.
   *  False: they carry on with the next rule of the chain. */
  tiebreakerReset?: boolean;
}

export interface RankedStandingsEntry extends StandingsEntry {
  rank: number;
}

export interface StandingsCalculator {
  /** Returns entries sorted best-to-worst, with `rank` assigned (ties share a rank). */
  recompute(entries: StandingsEntry[]): RankedStandingsEntry[];
}
