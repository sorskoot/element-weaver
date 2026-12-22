# Element Weaver: gameplay and technical review

Reviewed 21 December 2026 at `a79d63e` against the [game design document](GDD.md) (GDD).

**Finish one complete Endless run on Cozy Grove before expanding the layout menu.** The board accepts dominoes and
clears connected groups, but players cannot earn points, finish a run or start another through the UI. There is also
an edge placement that throws instead of rejecting the move. More layouts would multiply these problems, especially
on boards with holes.

This changes the order proposed in the GDD, not the intended scope. Keep the fixed board, type-based matching, no
gravity and no cascades. The most useful next milestone is a scored game that ends correctly and can be replayed
without reloading the page.

## Evidence and boundaries

- **Observed** means exercised in memory using the TypeScript services, not a simulated description of their behavior.
  I bundled the services with esbuild and used Node 24.22.2, controlled pieces for board scenarios, and the installed
  random generator for the distribution check. The project type-check passed with `tsc --noEmit`.
- **Source finding** means the behavior follows from the code or serialized scene. **Runtime risk** means the path
  exists but its frequency or visible effect still needs a browser or headset check. I did not package or play the
  game in Wonderland Editor. No frame-rate, comfort or visual-quality measurements are implied.
- The review covers `js`, the two `.wlp` projects, configuration, dependency behavior and the [backlog](../todo).
  Generated outputs were excluded. The GDD and active game code take precedence over older elemental-card terminology.

**Keep what works.** The empty board has 37 playable cells and 24 blocked border placeholders. Separate placeholder
and occupancy grids let cleared cells become available again. The iterative search starts at the two placed halves,
which is sufficient because only those cells can create new connections. Equal halves are adjacent and need only one
search. All 15 nature prefab names resolve in `Tiles.wlp`. The HUD and its signal subscriptions already exist.

## Fixes for the next playable build

### 1. Reject off-board input safely and make the preview tell the truth

**Observed failure.** On an empty board, point direction 1 from cube cell `(3,-3,0)` toward `(4,-4,0)`.
`getTilePositions` returns two positions, but `placeTile` rejects the pair. Start instead on `(4,-4,0)` facing
`(5,-5,0)` and placement throws while reading `id` from an undefined placeholder.

In [GamePlayService](../js/services/GamePlayService.ts), `canPlace` checks both halves even if the first is blocked.
It assumes every unoccupied position has a placeholder. The outer ring violates this assumption when facing outward.
[HexGrid](../js/components/hex-grid.ts) hides blocked meshes only. The `Placeholder` object in `Tiles.wlp` also has
PhysX, cursor-target and tile-interaction components. Both desktop and XR cursors use PhysX. Invisible targets are
therefore a plausible input route; the exception was reproduced at service level, not via a headset.

**Change:** give gameplay one non-mutating placement query returning the two coordinates, validity and reason
(`outside`, `blocked`, `occupied`). Check existence before accessing IDs. Use it for hover, rotation, click and the
legal-move scan. Recheck at commit time. Disable interaction on decorative border cells; do not rely on hiding meshes.
For in-board obstacles, show a distinct blocked surface. Use an outline or symbol as well as color for invalid moves.

**Accept when:** try both halves against an occupied cell, a hole and the perimeter in all six directions. No invalid
attempt changes the board, score, streak or queue. Each valid preview identifies exactly the two cells committed.

### 2. Resolve the whole move before scoring or notifying observers

**Observed failure.** Seed leaves at `(-2,2,0)` and `(-1,1,0)`, berries at `(2,-2,0)` and `(3,-3,0)`. Place
leaf then berry from the origin in direction 1. Both triples disappear, but the first removal callback sees three
tiles remaining and the second sees zero. The HUD's underlying values remain **score 0, multiplier 1**.

[GamePlayService](../js/services/GamePlayService.ts) calls `handleMatch` before searching the second type. This
does not lose the second group under the current rules, but observers see a partially resolved turn. The injected
[ScoreService](../js/services/ScoreService.ts) is never called, even for reset. Its dormant formula uses 10 points
per matched tile and a `spirit` flag. [StandardGameRules](../js/config/StandardGameRules.ts) instead specifies
10 per placement, 20 per matched tile, a large-group threshold of five, a 50-point bonus rate and 300 for a clear.
The [HUD](../js/ui/components/hud/useHudViewModel.ts) is reading the right signals; changing the view won't fix this.

**Change:** collect all qualifying groups against the same post-placement board, using the configured `matchSize`
instead of literal `3`. Remove their union, evaluate the clear, score once and publish one completed move. Adapt the
existing [PlacementResult](../js/types/DominoPiece.ts) rather than reconstructing groups from renderer events.
Include the placed types and positions so instantly removed pieces can still animate. Reset score and streak on start.

**Decide before tuning:** does the large bonus apply to every tile in a qualifying group or only tiles from the fifth
onward? Does the multiplier apply to placement and clear bonuses? Do consecutive scoring turns advance it? Under the
current rules two groups always mean two types, so rewarding both independently always stacks those bonuses.
Document that choice explicitly. Do not call the old score method once per group: it would increase the multiplier
between two halves of the same move.

**Accept when:** at starting multiplier, the two triples above give 10 placement + 120 matched + 300 clear = 430
before any new multi-group bonus. They do not qualify as one group of six. Swapping resolution order changes nothing.
Also check a double joining two existing clusters, a five-tile group, a legal miss, an invalid click and a restart.

### 3. End a run when no adjacent free pair remains

**Observed failure.** Starting empty, cycle through `NATURE_TILES` in order, two entries per domino. Start each at
direction 1, take the first free placeholder in model order with a free playable neighbor, and advance the direction
by one modulo six until placement succeeds. After 17 legal moves only `(3,-2,-1)`, `(2,-3,1)` and `(-1,3,-2)`
remain free. None touch. The state is still `playing`. A separate one-free-cell case also stayed in play.

[GameFlowService](../js/services/GameFlowService.ts) declares `GameOver` but only transitions from Menu to Playing.
[Root UI](../js/ui/root-ui.tsx) renders only those two states and enables its collider only in Menu. Simply assigning
`GameOver` would hide the UI rather than present a way out.

**Change:** after all removals, scan playable empty anchors and their six neighbors using the placement query.
At most 222 directed checks are needed on Cozy Grove. Type and current orientation do not constrain placement because
every piece rotates freely. Check once at layout creation too. Let gameplay report the result and flow own the
transition. Freeze board input immediately, show final score, layout, Replay and Menu, and enable the results collider.
Hide previews, clear hover and cancel any pending end delay on restart. Do not draw another piece for a finished run.

**Accept when:** isolated holes end the game; one adjacent pair keeps it alive even if rotation is needed. A move
that fills the last pair but clears a group continues. Replay starts a clean board with fresh previews and one active
set of input handlers. Menu and results accept clicks; the display-only HUD never intercepts board rays.

### 4. Make rotation and preview state consistent

**Source findings.** [InputHelper](../js/components/input-helper.ts) sends Space to the clockwise operation, which
decrements the direction. In [HexagonTile](../js/classes/HexagonTile.ts), direction 1 is right and direction 0 is
upper-right when viewed from above with negative Z up. Space therefore moves the second half counterclockwise.
[EWUtils](../js/utils/EWUtils.ts) also maps direction to mesh yaw. Check the offset and art together, not just method
names.

[TilePreview](../js/components/tile-preview.ts) creates new halves at zero scale. Only hover restores their scale.
Rotation without hover changes the piece but not mesh yaw; re-entering hover updates positions only. After placement,
the interaction service toggles a signal the preview does not consume. With a stationary ray and no new hover event,
the replacement can stay hidden. [TilePreviewNext](../js/components/tile-preview-next.ts) always uses direction 0
geometry even though the queued direction is random.

**Change:** render from the current piece, active anchor and placement query whenever any of them changes. Share
one direction-to-offset mapping across the board and previews. Either show the actual queued orientation or explicitly
present the next pair as an orientation-neutral tray. Restore the desktop cursor on deactivation as well as unhover.

**Accept when:** Space takes right to lower-right, six presses restore the original pose, and wheel and stick agree.
Rotate off-board, re-enter, place without moving the pointer, then rotate again. Check both meshes and occupied cells.

### 5. Correct the double probability before balancing difficulty

**Observed failure.** [DominoService](../js/services/DominoService.ts) forces a double 24% of the time, but otherwise
draws again from all 15 equally weighted types. Another one in 15 of those draws repeats the first. The expected
total is **29.07%, not 24%**. With the installed RNG seeded to `12345`, 100,000 calls to `nextPiece()` produced
29,229 doubles. All pieces also had ID `1`: the counter never advances. Board cells currently use coordinate keys,
so this is an identity problem for history or replay, not evidence of overwritten board cells.

**Change:** on the distinct branch exclude the first type and sample from the remaining positive weights. Reject
an empty pool or an impossible distinct draw at configuration time. Increment IDs per draw or remove the unused
identity contract. Avoid generating two discarded pieces in the gameplay constructor before `newGame`.

**Accept when:** a zero double chance never repeats a type; 100% always repeats it. Repeat the seeded measurement
near 24% and check that a weighted pool preserves relative weights among eligible second types.

## Improvements to reliability and maintainability

### Guard startup and turn boundaries

- **Loading risk:** [TilePrefabs](../js/components/tile-prefabs.ts) inherits asynchronous loading of `Tiles.bin`.
  In `@sorskoot/wonderland-components` 1.6.2, `spawn` returns null before loading or for a missing name. The grid and
  both previews immediately dereference it. Gate Play on `isLoaded` or `onPrefabsLoaded`, validate required names
  once, and surface a load failure with recovery. Try a throttled cold start and a missing prefab in a development
  build. Do not enter Playing with a half-built board.
- **Animation risk:** the model frees cells immediately, while `HexGrid.onTilesRemoved` schedules destruction after
  0.05, 0.15, 0.25 seconds and so on. The renderer drops its references immediately. A quick move can reuse a cell
  while its old mesh remains; a restart cannot clean those meshes through the map. Keep retiring visuals separate
  and cancellable. Align their duration with a bounded resolving phase, or make them clearly non-occupying effects.
  The alternate replacement path passes `delay: 500`; the installed `SelfDestruct` uses `lifeTime` in seconds.
- **Input ownership:** [TilePlayService](../js/services/TilePlayService.ts) ignores the placement result, and rotation
  bypasses flow entirely. Gate both commands at the same boundary for menu, resolving, pause and results. Use the
  configured timing values only where needed; a delayed callback must not affect a later run.
- **Two XR rays:** scene objects 126 and 212 provide separate cursors, but
  [TileInteraction](../js/components/tile-interaction.ts) discards cursor identity. Either hand's unhover clears
  the shared preview, and a click can target a different anchor
  from the one shown. Track the active pointer and ignore unrelated exits. Verify with both rays over different cells,
  then move one away. Allow rotation-hand selection; only the right stick is currently read.

### Make layouts data-driven before exposing them

[GameDefinition](../js/config/GameDefinition.ts) describes a default layout and mode, but the
[menu](../js/ui/components/main-menu/mainMenu.tsx) only starts a game. `newGame` expands three open rings and
one blocked ring regardless of that definition.
[RulesService](../js/services/RulesService.ts) exposes only the pool and double chance. Uncommenting the layouts
will not change gameplay, and Stone Circle refers to a missing `cellsInRadius` helper.

Resolve a layout and mode once at start. Enumerate cells within the configured radius, map axial `q, r` to cube
`x = q, z = r, y = -q - r`, then apply unique in-bounds blocked cells. Keep decorative borders out of playable counts.
Use the same enumeration for the menu thumbnail, actual board and eventual editor. Reject invalid definitions with
the layout ID and offending cell. Start with Stream Path: blocking the center exposes assumptions in center-first
generation. Its disconnected halves are intentional terrain, not a reason to reject the board.

Expected counts from the [draft definitions](../js/config/LayoutDefinitions.ts), not currently selectable content:

| Layout | Blocked inside radius 3 | Playable | Specific check |
| --- | ---: | ---: | --- |
| Cozy Grove | 0 | 37 | Preserve the current open board |
| Stream Path | 7 | 30 | No placement bridges the diagonal |
| Garden Patch | 12 | 25 | All four corner clusters are excluded |
| Stone Circle | 18 | 19 | Only radius 2 remains playable |
| Winding Path | 11 | 26 | Validate narrow gaps in all orientations |

### Reduce competing sources of state

- Keep [GameModel](../js/models/GameModel.ts) responsible for occupancy. Hide mutable `tileData` and `blockedIds`;
  distinguish cell keys, tile kinds and piece IDs. `TileId` currently means both a coordinate and a nature type.
  Do not build undo on `HexagonGrid.clone()`; it returns the original grid. Remove that unused contract or implement
  an independent snapshot containing the queue, board, score and random state.
- Keep signals for current state and events for completed actions. Expose a read-only board and queue snapshot so a
  reactivated component can render without waiting for another move. Keep the existing constructor wiring in
  [bootstrap](../js/bootstrap-services.ts); no new service framework is needed.
- Centralize prefab lookup and spawn validation for grid and previews. Destroy only owned preview meshes, not every
  child of the next-piece root. In `ElementWeaver.wlp`, Grid and TilePreview independently repeat scale 0.15 and
  height 0.5. Give them a common board transform before adding table adjustment. Verify ray alignment at each scale.
- Retire the unused six-element distribution and spirit scoring path once their legacy status is confirmed. Align
  the `vr-template` package description, Domino Grove naming and backlog with Element Weaver. Split the HUD task
  into existing presentation and missing score behavior. Add a documented type-check command alongside packaging.

## What to add, in order

1. **Local records (GDD requirement).** Save one result at game over, keyed by layout, mode and scoring version.
   Show personal best and a bounded local ranking. Define ties and keep previous rule versions separate. Verify
   reload, lower scores, duplicate finish notifications and unavailable storage. A failed save must not block Replay.
2. **First-run guidance and comfort.** Show a dismissible example of joining three matching symbols and the active
   input's rotate control. Offer reduced preview bobbing, left-handed rotation and seated table height. Check that
   all 15 symbols remain distinguishable without color at headset viewing distance.
      Grayscale icons are distinct on a monitor at 48 px per tile; the headset check is still open.
3. **Feedback and balancing.** Use the completed move result for a short score breakdown, optional haptics and
   distinct placement and clear cues. During playtesting compare turns survived, invalid attempts, doubles, matched
   group sizes and points per turn by layout. Tune one rule at a time after fixing the generator. Avoid adding
   special tiles to compensate for an unmeasured difficulty curve.
4. **Layout editor and repeatable challenges.** Reuse the board enumerator and legal-pair check. Preview playable
   count, warn about permanently isolated cells, and prohibit starts with no legal pair. For comparable challenges,
   give gameplay its own seeded generator so cosmetic randomness cannot alter the queue. Save the rules version too.

**Release order:** first make placement safe and resolve one scored turn. Then finish game over, replay and preview
consistency on Cozy Grove. Correct distribution before collecting balance data. Validate startup and both XR rays
on device before widening the layout selection. Add records only once layout IDs and scoring semantics are stable.

## Implementation checklist

The review above describes the original build. This checklist reflects the working tree after the Cozy Grove fixes
and the board model refactor on 21 December 2026. Work through the numbered phases in order. **Next: verify startup and
input on a headset, then check the shared board transform in the editor.**

- [x] **1. Make placement and scoring reliable**
    - [x] Generate 37 playable cells without invisible border targets.
    - [x] Use the same legality check for previews, placement and the search for an available move.
    - [x] Reject occupied, blocked and off-board pairs without changing the score, streak or queue.
    - [x] Resolve both halves together, count connected doubles once and remove all qualifying groups together.
    - [x] Apply configurable scoring once per turn. Multiply match points and group bonuses only.
    - [x] Update the HUD, cap the streak at 10x and reset it on a legal miss.
- [x] **2. Complete the Cozy Grove gameplay loop**
    - [x] Correct clockwise rotation and refresh the current preview on hover, rotation and piece changes.
    - [x] Show the queued domino in its actual starting orientation.
    - [x] Check all six directions after removals. Continue if a clear reopens space; end on isolated gaps.
    - [x] Stop board input and piece generation at game over, then show the final score, Replay and Menu.
    - [x] Reset the board, previews, score, multiplier and pending results timer for a new run.
    - [x] Complete two desktop games, including Replay and a return to the menu.
- [x] **3. Correct domino generation before balancing**
    - [x] Exclude the first type on distinct draws and preserve the remaining weights.
    - [x] Assign unique piece IDs and avoid drawing unused pieces before a game starts.
    - [x] Check the 24% target with 100,000 seeded draws (24,194 doubles).
- [ ] **4. Verify startup, feedback and input on desktop and VR**
    - [x] Restore wooden tile geometry, center Poppy and package the tile prefab with PhysX before the main scene.
    - [x] Gate Play on prefab readiness, validate names and show a loading failure message.
    - [x] Cancel outgoing tile visuals when a cell is reused or the board resets.
    - [x] Track cursor identity so one hand leaving a cell does not erase the other hand's preview.
    - [x] Check a throttled cold start, a missing prefab and recovery after reload.
    - [ ] Play a full headset game with both rays. Verify hover handoff, stick rotation, results and Replay.
    - [x] Add a non-color invalid-placement cue visible in VR and check all six orientations at edges and holes.
      Checked on desktop; confirm its size and depth during the headset game.
    - [x] Check rapid placement during removal animations and prevent input during any locked or paused phase.
    - [x] Check 0% and 100% doubles and an unevenly weighted tile pool.
- [ ] **5. Prepare the board model and renderer for more layouts**
    - [x] Centralize tile spawning and destroy only the meshes owned by each preview.
    - [x] Separate cell keys, tile kinds and piece IDs; keep mutable occupancy and blocked cells inside the model.
    - [x] Replace or remove the grid clone that returns itself. Expose read-only state for reactivated views.
    - [x] Publish one completed move result with placed cells, matched groups, score breakdown and end state.
    - [x] Share a board transform between grid and preview (`Board` object in `ElementWeaver.wlp`).
    - [x] Verify ray alignment and preview height after scaling `Board` in the project (desktop, 0.075 to 0.3).
    - [ ] Repeat the scaled `Board` check with both rays on a headset.
    - [x] Retire unused elemental rules, align project naming and update the backlog and build instructions.
    - [x] Delete the legacy six-slice `Tile` prefab in `Tiles.wlp`, then remove the `tile-materials` stub.
- [x] **6. Enable handcrafted layouts**
    - [x] Resolve layout and mode at startup. Share cell generation between the board and menu thumbnails.
    - [x] Reject duplicate or out-of-bounds blockers and layouts with no legal starting pair.
    - [x] Show blocked terrain and verify playable counts for each layout.
        - [x] Cozy Grove: 37 cells.
        - [x] Stream Path: 30 cells, with the center blocked.
        - [x] Garden Patch: 25 cells, with four blocked corners.
        - [x] Stone Circle: 19 cells, with the outer ring blocked.
        - [x] Winding Path: 26 cells, with narrow gaps checked in all six directions.
    - [x] Add menu selection, show the selected layout on results and preserve it on Replay.
- [x] **7. Save local records**
    - [x] Save each finished run once, keyed by layout, mode and scoring version.
    - [x] Show personal bests and a bounded leaderboard with a documented tie rule.
    - [x] Check reloads, lower scores, duplicate results and unavailable storage without blocking Replay.
- [ ] **8. Improve onboarding, comfort and balance**
    - [x] Teach matching and rotation with a dismissible example for the active input device.
    - [x] Offer left-handed rotation, reduced bobbing and seated table height.
    - [x] Check all 15 symbols without color in a desktop render at approximate headset resolution (seated).
      Clear mid-board and in the tray. In the far row, berry, pine cone, poppy, strawberry and lavender blur together,
      most of all when turned; a turned leaf and feather also look alike.
    - [ ] Enlarge the symbols about 1.5 times in Substance Designer (not by scaling the PNGs, to keep them crisp),
      re-export the icon textures, then repeat the far-row check.
    - [ ] Confirm symbol readability without color on a headset.
    - [x] Add score breakdowns, placement and clear cues, and optional haptics.
    - [x] Compare survival, invalid attempts, doubles, group sizes and points per turn by layout before tuning.
      See [balance comparison](balance-comparison.md).
- [x] **9. Add creative and repeatable play options**
    - [x] Build a layout editor with playable counts, isolated-cell warnings and starting-move validation.
    - [x] Add seeded challenges with a versioned ruleset and gameplay randomness independent of visual effects.
