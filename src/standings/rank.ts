/**
 * GC-Stats — Standings ranking
 *
 * Orders a group by match record, then breaks each tie with the tiebreaker
 * chain. Whenever a rule splits a tie, every smaller group still tied starts
 * the chain again, with the head to head recomputed between its own teams,
 * unless the reset is turned off.
 *
 * @copyright Copyright (c) 2026 Osthelia — Bracket-Engine
 * @license   https://github.com/Osthelia/Bracket-Engine/blob/main/LICENSE.md MIT
 * @link      https://github.com/Osthelia/Bracket-Engine
 */

import type { HeadToHeadRecord, RankedStandingsEntry, RankOptions, StandingsEntry, StandingsTiebreaker } from "./types";

/** Game Changers rules. The head to head map and round difference only apply to two team ties.
 *  Teams still tied after the chain share their rank, a decider match has to settle them. */
export const GAME_CHANGERS_TIEBREAKERS = ["head_to_head", "h2h_map_diff", "h2h_round_diff", "map_diff", "round_diff"] as const satisfies readonly StandingsTiebreaker[];

export function rankEntries(entries: StandingsEntry[], tiebreakers: readonly StandingsTiebreaker[], options: RankOptions = {}): RankedStandingsEntry[] {
  const reset = options.tiebreakerReset ?? true;
  // Same match record first: more wins, then fewer losses.
  const records = splitBy(entries, (e) => [e.wins, -e.losses]);
  const blocks = records.flatMap((group) => breakTie(group, tiebreakers, reset));

  const ranked: RankedStandingsEntry[] = [];
  for (const block of blocks) {
    const rank = ranked.length + 1;
    // The seed only orders teams sharing a rank, it separates them when listed in the chain.
    for (const entry of [...block].sort((a, b) => a.seed - b.seed)) ranked.push({ ...entry, rank });
  }
  return ranked;
}

/** Blocks ordered best first, a block of several entries being a tie the chain cannot break. */
function breakTie(group: StandingsEntry[], tiebreakers: readonly StandingsTiebreaker[], reset: boolean): StandingsEntry[][] {
  if (group.length < 2) return [group];
  for (const [index, tiebreaker] of tiebreakers.entries()) {
    const parts = applyTiebreaker(group, tiebreaker);
    if (parts.length < 2) continue;
    const next = reset ? tiebreakers : tiebreakers.slice(index + 1);
    return parts.flatMap((part) => breakTie(part, next, reset));
  }
  return [group];
}

function applyTiebreaker(group: StandingsEntry[], tiebreaker: StandingsTiebreaker): StandingsEntry[][] {
  switch (tiebreaker) {
    case "points":
      return splitBy(group, (e) => [e.points ?? 0]);
    case "buchholz":
      return splitBy(group, (e) => [e.buchholz]);
    case "buchholz_median":
      return splitBy(group, (e) => [e.buchholzMedian ?? 0]);
    case "map_diff":
      return splitBy(group, (e) => [e.mapDiff ?? 0]);
    case "round_diff":
      return splitBy(group, (e) => [e.roundDiff]);
    case "seed":
      return splitBy(group, (e) => [-e.seed]);
    case "head_to_head":
      return splitByHeadToHead(group);
    case "head_to_head_points":
      return splitBy(group, (e) => [headToHeadPoints(e, group)]);
    case "h2h_map_diff":
    case "h2h_round_diff": {
      const [first, second] = group;
      if (group.length !== 2 || !first || !second) return [group];
      const field = tiebreaker === "h2h_map_diff" ? "mapDiff" : "roundDiff";
      return splitBy(group, (e) => [meeting(e, e === first ? second : first)[field]]);
    }
    default:
      return [group];
  }
}

/** Match score between the tied teams. When they have not all met equally often (Swiss, unfinished
 *  round robin), only a team that beat every other one has an advantage. */
function splitByHeadToHead(group: StandingsEntry[]): StandingsEntry[][] {
  const others = (entry: StandingsEntry) => group.filter((o) => o.id !== entry.id);
  const played = group.flatMap((a, i) => group.slice(i + 1).map((b) => meeting(a, b).wins + meeting(a, b).losses));
  if (played.every((count) => count === played[0])) {
    return splitBy(group, (e) => [others(e).reduce((sum, o) => sum + meeting(e, o).wins - meeting(e, o).losses, 0)]);
  }
  const sweeper = group.find((e) => others(e).every((o) => meeting(e, o).wins > meeting(e, o).losses));
  return sweeper ? [[sweeper], others(sweeper)] : [group];
}

/** Toornament's head to head: the points a team took in its matches against the other tied teams, a win being worth
 *  2 and a loss 0. Unlike `head_to_head`, teams that have not all met equally often are still compared, by points. */
export const HEAD_TO_HEAD_POINTS = { win: 2, loss: 0 } as const;

function headToHeadPoints(entry: StandingsEntry, group: StandingsEntry[]): number {
  return group
    .filter((o) => o.id !== entry.id)
    .reduce((sum, o) => {
      const m = meeting(entry, o);
      return sum + m.wins * HEAD_TO_HEAD_POINTS.win + m.losses * HEAD_TO_HEAD_POINTS.loss;
    }, 0);
}

function meeting(entry: StandingsEntry, opponent: StandingsEntry): HeadToHeadRecord {
  const record = entry.meetings?.get(opponent.id);
  if (record) return record;
  const result = entry.headToHead?.get(opponent.id);
  return { wins: result === "win" ? 1 : 0, losses: result === "loss" ? 1 : 0, mapDiff: 0, roundDiff: 0 };
}

/** Groups entries sharing the same values, highest values first. */
function splitBy(entries: StandingsEntry[], values: (entry: StandingsEntry) => number[]): StandingsEntry[][] {
  const groups = new Map<string, { values: number[]; entries: StandingsEntry[] }>();
  for (const entry of entries) {
    const v = values(entry);
    const key = v.join("|");
    const group = groups.get(key) ?? { values: v, entries: [] };
    group.entries.push(entry);
    groups.set(key, group);
  }
  return [...groups.values()]
    .sort((a, b) => {
      const index = a.values.findIndex((v, i) => v !== b.values[i]);
      return index === -1 ? 0 : b.values[index]! - a.values[index]!;
    })
    .map((g) => g.entries);
}
