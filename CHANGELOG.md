# Changelog

## 1.5.1

- Viewer: on a phone, a bracket where nothing is played yet opens on its first round, no longer on the final.

## 1.5.0

- New `buchholz_median` tiebreaker (Median-Buchholz, the Harkness system): the opponents' scores without the highest and the lowest one, nothing dropped with fewer than three opponents. Accepted by Swiss standings and Swiss pairing, like `buchholz`.
- `recomputeBuchholz` also fills `buchholzMedian` (hundredths), read from the new optional `buchholzMedian` of standings and Swiss pairing entries (treated as 0 when omitted).
- New `head_to_head_points` tiebreaker (Toornament's head to head): the points each tied team took in its matches against the other tied teams, a win 2 and a loss 0 (`HEAD_TO_HEAD_POINTS`). Unlike `head_to_head`, teams that have not all met equally often are compared too. Accepted by round robin and Swiss standings. `head_to_head` is unchanged.

## 1.4.0

- Viewer: a match view with `forfeit` marks the losing side (labels `forfeitMark` and `forfeitName`).

## 1.3.0

- New `tiebreakerReset` option of `rankEntries`, Swiss and round robin standings. On by default (teams still tied after a split start the chain again), off they carry on with the next rule.

## 1.2.1

- Editor: the cross that removes a link is no longer hidden behind a match.
- Viewer: a small bracket is no longer zoomed past its real size, and the zoom hint no longer covers a match.

## 1.2.0

- Ties are broken group by group: when a rule splits a tie, the teams still tied start the chain again between themselves.
- New head to head input `meetings` (match wins and losses, map and round difference per opponent). `headToHead` is deprecated.
- `head_to_head` compares the match score between all tied teams, and is now accepted by Swiss standings.
- New `h2h_map_diff` and `h2h_round_diff` tiebreakers for two team ties, and the `GAME_CHANGERS_TIEBREAKERS` chain.
- With the same number of wins, fewer losses now rank first.
- `assignRanks` is removed, use `rankEntries`.

## 1.1.1

- Swiss and round robin tiebreakers accept `map_diff` (maps won minus maps lost), read from the new optional `mapDiff` of standings and Swiss pairing entries.

## 1.1.0

- Sets: `buildTree`, `subtreeOf`, `setChain`, `checkMove`, `placeAmongSiblings`, `aggregateStatus` and `resolveStatuses` handle containers nested in a set. Stages without sets are unchanged.

## 1.0.0

First standalone release, extracted from the GC Stats repositories.

### Engine
- Generators: single, double and triple elimination, round robin, GSL group, Swiss pairing.
- `finalBestOf` (single elimination) and `lowerFinalBestOf` (double and triple elimination) set the best of of the last match of a bracket.
- Swiss and round robin tiebreakers accept `points` (hidden points of the group).
- Graph validation, match resolution, standings, bracket layout.
- Stage structure validation (`validateStageGraph`), editor grid layout, seeding and distribution helpers, generated match label keys.

### React (`@osthelia/bracket-engine/react`)
- `BracketCanvas`: read only bracket viewer with lanes, elbow links, qualifier nodes and touch support.
- `StageEditor`: structure editor, form controls and texts are provided by the host.
- `labels` prop on both, English by default.
