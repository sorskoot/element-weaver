# Balance comparison

Simulated on 22 December 2026 with scoring version 1, before any tuning. Two bots played the real rules: **random**
places anywhere legal (120 runs per layout) and **greedy** picks the placement with the largest immediate groups
(60 runs). Greedy looks at the current domino only. These are bots, not players, so use the numbers to compare layouts
rather than to predict real scores.

| Greedy bot | Difficulty | Spaces | Moves (10% / median / 90%) | Median score | Points per turn | Turns with a match |
| --- | --- | --- | --- | --- | --- | --- |
| Cozy Grove | 1 | 37 | 35 / 87 / 150 | 6,800 | 77.0 | 49% |
| Stream Path | 2 | 30 | 15 / 21 / 32 | 650 | 35.9 | 27% |
| Garden Patch | 3 | 25 | 11 / 15 / 20 | 330 | 26.4 | 20% |
| Stone Circle | 4 | 19 | 8 / 12 / 17 | 240 | 27.1 | 20% |
| Winding Path | 5 | 26 | 11 / 15 / 20 | 320 | 22.9 | 17% |

| Random bot | Moves (10% / median / 90%) | Median score | Points per turn | Turns with a match |
| --- | --- | --- | --- | --- |
| Cozy Grove | 16 / 18 / 22 | 240 | 16.2 | 8% |
| Stream Path | 12 / 14 / 17 | 140 | 13.9 | 6% |
| Garden Patch | 10 / 12 / 14 | 120 | 14.0 | 6% |
| Stone Circle | 8 / 9 / 11 | 90 | 14.8 | 7% |
| Winding Path | 11 / 12 / 14 | 120 | 12.5 | 4% |

| Greedy bot | Doubles dealt | Groups of 3 / 4 / 5+ | Matches with 2+ groups | Illegal aims |
| --- | --- | --- | --- | --- |
| Cozy Grove | 25% | 85 / 14 / 1% | 5% | 53% |
| Stream Path | 23% | 91 / 9 / 0% | 2% | 57% |
| Garden Patch | 23% | 92 / 8 / 0% | 3% | 57% |
| Stone Circle | 24% | 92 / 8 / 0% | 2% | 51% |
| Winding Path | 23% | 85 / 15 / 0% | 0% | 65% |

"Illegal aims" is the share of empty-cell and rotation combinations that do not fit. It stands in for invalid attempts,
which need real players to measure.

## What stands out

- **Cozy Grove is in a class of its own.** Greedy runs last four times as long as on Stream Path and score ten times
  as much. The step from difficulty 1 to 2 is far larger than any other.
- **Stone Circle ends sooner than Winding Path**, although it is rated easier. Winding Path has the most illegal aims.
- **Large-group and board-clear bonuses barely matter.** Greedy makes groups of five or more in at most 1% of matches, and the
  board was cleared 4 times in 300 greedy runs.

Playtest before changing values, and raise `scoringVersion` with any change that affects scores.
