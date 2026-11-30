/**
 * GC-Stats — Standings ranking test
 *
 * @copyright Copyright (c) 2026 Osthelia — Bracket-Engine
 * @license   https://github.com/Osthelia/Bracket-Engine/blob/main/LICENSE.md MIT
 * @link      https://github.com/Osthelia/Bracket-Engine
 */

import { describe, expect, it } from "vitest";
import { GAME_CHANGERS_TIEBREAKERS, rankEntries } from "./rank";
import type { HeadToHeadRecord, StandingsEntry } from "./types";

function entry(id: string, over: Partial<StandingsEntry> = {}): StandingsEntry {
  return { id, seed: 0, wins: 2, losses: 1, buchholz: 0, roundDiff: 0, mapDiff: 0, meetings: new Map(), ...over };
}

/** Records one match won by `winner` on both entries. */
function beat(winner: StandingsEntry, loser: StandingsEntry, mapDiff = 1, roundDiff = 1) {
  const add = (from: StandingsEntry, to: StandingsEntry, r: HeadToHeadRecord) => {
    const prev = from.meetings!.get(to.id) ?? { wins: 0, losses: 0, mapDiff: 0, roundDiff: 0 };
    from.meetings!.set(to.id, { wins: prev.wins + r.wins, losses: prev.losses + r.losses, mapDiff: prev.mapDiff + r.mapDiff, roundDiff: prev.roundDiff + r.roundDiff });
  };
  add(winner, loser, { wins: 1, losses: 0, mapDiff, roundDiff });
  add(loser, winner, { wins: 0, losses: 1, mapDiff: -mapDiff, roundDiff: -roundDiff });
}

const rank = (entries: StandingsEntry[]) => rankEntries(entries, GAME_CHANGERS_TIEBREAKERS).map((e) => `${e.rank}${e.id}`);

describe("rankEntries, Game Changers chain", () => {
  it("gives a two team tie to the head to head winner, before the differences", () => {
    const a = entry("a", { mapDiff: 5 });
    const b = entry("b");
    beat(b, a);
    expect(rank([a, b])).toEqual(["1b", "2a"]);
  });

  it("uses the head to head map difference on a split series", () => {
    const a = entry("a", { mapDiff: 5 });
    const b = entry("b");
    beat(a, b, 1, 1);
    beat(b, a, 2, 1);
    expect(rank([a, b])).toEqual(["1b", "2a"]);
  });

  it("uses the head to head round difference when the head to head maps are even", () => {
    const a = entry("a", { roundDiff: 50 });
    const b = entry("b");
    beat(a, b, 1, 2);
    beat(b, a, 1, 8);
    expect(rank([a, b])).toEqual(["1b", "2a"]);
  });

  it("falls back to the event differences for two teams that never met", () => {
    expect(rank([entry("a", { mapDiff: 1 }), entry("b", { mapDiff: 2 })])).toEqual(["1b", "2a"]);
    expect(rank([entry("a", { roundDiff: 1 }), entry("b", { roundDiff: 2 })])).toEqual(["1b", "2a"]);
  });

  it("restarts with the head to head once a three way tie is partly broken", () => {
    // Circle, then c is last on map difference: a and b are settled by their own match.
    const a = entry("a", { mapDiff: 3 });
    const b = entry("b", { mapDiff: 3, roundDiff: 40 });
    const c = entry("c", { mapDiff: -1 });
    beat(a, b);
    beat(b, c);
    beat(c, a);
    expect(rank([a, b, c])).toEqual(["1a", "2b", "3c"]);
  });

  it("carries on with the next rule after a split when the reset is off", () => {
    const a = entry("a", { mapDiff: 3 });
    const b = entry("b", { mapDiff: 3, roundDiff: 40 });
    const c = entry("c", { mapDiff: -1 });
    beat(a, b);
    beat(b, c);
    beat(c, a);
    expect(rankEntries([a, b, c], GAME_CHANGERS_TIEBREAKERS, { tiebreakerReset: false }).map((e) => `${e.rank}${e.id}`)).toEqual(["1b", "2a", "3c"]);
  });

  it("gives first place to the head to head leader, then restarts for the others", () => {
    const a = entry("a", { mapDiff: -5 });
    const b = entry("b", { mapDiff: 9 });
    const c = entry("c");
    beat(a, b);
    beat(a, c);
    beat(c, b);
    expect(rank([b, c, a])).toEqual(["1a", "2c", "3b"]);
  });

  it("ignores the head to head map difference between three teams", () => {
    const a = entry("a", { mapDiff: 1 });
    const b = entry("b", { mapDiff: 2 });
    const c = entry("c", { mapDiff: 3 });
    beat(a, b, 2);
    beat(b, c, 1);
    beat(c, a, 1);
    expect(rank([a, b, c])).toEqual(["1c", "2b", "3a"]);
  });

  it("rewards a sweep when the tied teams have not all met", () => {
    const a = entry("a");
    const b = entry("b", { mapDiff: 9 });
    const c = entry("c");
    beat(a, b);
    beat(a, c);
    expect(rank([a, b, c])).toEqual(["1a", "2b", "3c"]);
  });

  it("skips an incomplete head to head without a sweep", () => {
    const a = entry("a");
    const b = entry("b");
    const c = entry("c", { mapDiff: 9 });
    beat(a, b);
    expect(rank([a, b, c])).toEqual(["1c", "2a", "3b"]);
  });

  it("shares the rank when only a decider match can separate the teams", () => {
    expect(rank([entry("a", { seed: 2 }), entry("b", { seed: 1 }), entry("c", { wins: 0, losses: 3 })])).toEqual(["1b", "1a", "3c"]);
  });

  it("ranks fewer losses first on the same number of wins", () => {
    expect(rank([entry("a", { losses: 2, mapDiff: 9 }), entry("b", { losses: 0 })])).toEqual(["1b", "2a"]);
  });
});
