# Element Weaver

## Core Concept

Element Weaver is a cozy VR tile-matching game that combines domino placement with match-3 gameplay on a hexagonal
board.

Players place domino-shaped pieces made from two hexagonal tiles, each with a nature-themed type. Creating groups of
three or more connected tiles of the same type removes the entire group and awards points.

The goal is to survive as long as possible and achieve the highest score.

## Platform

- Primary platform: VR
- Also playable in a desktop browser, with a mouse or by touch
- Built with Wonderland Engine

`npm run build` and `npm run watch` package `Tiles.wlp` before the main scene. Both `Tiles.bin` and the main
game files are required. After changing tile assets, restart the watcher to rebuild the prefab.

### Controls

| Input | Place | Turn the domino 60° | Pause |
| --- | --- | --- | --- |
| Mouse and keyboard | Click a space | Mouse wheel, either way; Space, clockwise | Escape or the pause button |
| Touch | Tap a space | Tap the Next tray, clockwise | Tap the pause button |
| VR controllers | Point and pull the trigger | Push the right stick sideways, either way | B, Y or the pause button |
| Hand tracking | Point and pinch | Pinch the Next tray, clockwise | Pinch the pause button |

A setting moves turning to the left stick. The Next tray works with every input. Escape, B and Y also resume.

## Core Design Pillars

1. Relaxing VR interaction.
2. Easy to learn, difficult to master.
3. Meaningful placement decisions.
4. Rewarding large matches.
5. Cozy presentation.

## Core Gameplay Loop

1. Preview the current domino.
2. Preview the next domino.
3. Rotate the domino.
4. Place it on the board.
5. Resolve all matches.
6. Score removed groups.
7. Receive the next domino.
8. Continue until no valid placements remain.

## Board

- Fixed-size hexagonal board.
- Radius 3.
- 37 playable cells before layout modifications.
- The board starts empty.

### Layouts

- Players select a layout from the menu before starting a game.
- Layouts block specific cells on the board. A blocked cell holds a low gray stone.
- The built-in layouts are handcrafted.
- Layouts create different strategic challenges.
- Players can design their own layouts in the layout editor.
- The menu shows a thumbnail, the number of spaces, the difficulty and the personal best of the selected layout.

| Built-in layout | Playable cells | Difficulty (of 5) |
| --- | --- | --- |
| Cozy Grove | 37 | 1 |
| Stream Path | 30 | 2 |
| Garden Patch | 25 | 3 |
| Stone Circle | 19 | 4 |
| Winding Path | 26 | 5 |

### End Condition

The game ends when no valid domino placement remains.

Examples:

- No adjacent empty cells remain.
- Only isolated single-cell openings remain.

## Dominoes

- Every piece consists of two connected hexagons.
- Dominoes may face any of the six hex-grid directions. Each one is dealt in a random direction.
- Both hexes must fit on empty cells.
- Overlapping existing tiles is not allowed.

### Tile Types

- 15 nature-themed tile types: mushroom, leaf, raindrop, sunflower, berry, acorn, pine cone, feather, strawberry,
  carrot, clover, lavender, pumpkin, daisy and poppy.
- Every type is equally likely.
- Tile types, rather than visual colors, determine matches.
- No wildcard type.
- Duplicate-type dominoes are allowed.
- 76% of generated dominoes contain two different tile types.
- 24% of generated dominoes contain two identical tile types.

## Matching Rules

- A match is a connected group of 3 or more tiles of the same type.
- Connections use hex-grid adjacency.
- The entire connected group is removed.
- All valid groups are removed simultaneously.
- Multiple groups may be removed by a single placement.
- Removed tiles become empty cells again.
- Empty holes inside the board are valid.
- No gravity.
- No refill mechanics.
- No cascades.

## Scoring

Scoring rewards efficient placements and large groups.

Factors:

- Number of tiles removed.
- Group size.
- Multiple groups removed in a single placement.
- Multiple types matched in a single placement.

Standard scoring is configured in `js/config/StandardGameRules.ts`:

- Each legal placement earns 10 points. Clearing the board adds 300. Neither award is multiplied.
- Each matched tile earns 20 points, plus 50 per tile from the fifth onward within each group.
- Completing a second group of a different type in the same turn adds 50 points once.
- Apply the current multiplier to the combined match points and group bonuses once per turn. A matching turn
  raises the next multiplier by one, up to 10x. A legal non-match resets it to 1x. Invalid attempts change nothing.

## Balancing

The core game should remain simple.

If the game proves too easy during playtesting, difficulty should primarily be adjusted through:

- Board size.
- Board layouts.
- Number of tile types.
- Distribution of tile types over the dominoes.

The game should not rely on gravity, automatic board growth, refill mechanics, or cascading systems.

The [balance comparison](balance-comparison.md) records how simulated players fare on each layout. A simple bot lasts a
median of 87 moves on Cozy Grove and 21 on Stream Path, and matches of five or more tiles are rare. Compare human runs
before changing difficulty labels, rules or scoring.

Potential future additions include special tiles, but these are not part of the core design.

Examples:

- Bomb tiles.
- Locked tiles.
- Type-clearing tiles.
- Blockers that appear during play, unlike the fixed stones of a layout.

These should only be explored after the core game has been thoroughly tested.

## Game Modes

### Endless

- Primary game mode, started with Play.
- Continue until no adjacent empty pair remains after resolving all matches, regardless of the current rotation.
- The score is recorded at once. A second later the results card shows the layout, the final score and the local top
  five with this run marked, plus Replay and Menu.
- Replay keeps the layout and resets the score, multiplier, board and both pieces.
- Highest score wins.

### Daily Challenge

- Everyone gets the same built-in layout and the same dominoes on a given UTC date. Replay deals them again.
- Each day has its own local leaderboard. Scores stay on the device; there is no online ranking.
- The seed combines the date, mode and `scoringVersion`. Increase the version when rules, dealing or built-in layouts
  change, so a new version gets a new challenge. The domino dealer has its own generator, so visual effects cannot
  change the sequence.

## Layout Editor

- "New layout" starts from a copy of the selected layout. Selecting a space adds or removes a stone.
- The editor counts playable spaces and marks spaces that no domino can ever reach. Those are allowed.
- Saving requires two open spaces side by side.
- Up to five layouts are saved in the browser, named "My Grove" with a number. They can be edited and deleted; deleting
  asks for confirmation. With five saved, "New layout" is hidden until one is deleted.
- Saving a new design that already exists selects the saved one. When an edit matches another saved layout, the editor
  asks before removing the edited one.
- Scores belong to the exact design, so an edited layout starts a new leaderboard.

## Progression

### High Scores

- Record best scores.
- Track scores per layout.
- Support local leaderboards: the best five runs per layout, mode and scoring version, stored in the browser.
- Equal scores rank by age, so the earlier run stays ahead and a tie is not a new personal best.
- Increase `scoringVersion` when a rule or balance change makes scores incomparable. Older records are kept apart.

## Input Rules

- When a domino fits, a gold line traces both landing cells and the pair floats above them.
- When a domino does not fit, a cross and a broken rim mark each obstructed half. A closed rim marks a half that would
  fit. Beyond the board, only a cross appears on the edge. The cue stays hidden after a move until the aim changes.
- Matched tiles disappear one by one and are gone before placing unlocks.
- Placing is locked for a moment after each move: 160 ms, or 380 ms plus 200 ms per extra group after a match, up to
  900 ms. Rotating stays available. Input outside a running game is ignored.

## Pause

A run can be paused with Escape, B or Y on a controller, or the button in the far-right corner of the table, which
also serves touch and hand tracking. The pause card offers Resume, Restart and Quit. Restart abandons the run without
recording its score. Quit keeps it for later. A finished run cannot be paused.

The game pauses by itself when the player is interrupted: the browser tab is hidden, a system menu covers the game, the
headset is taken off or the VR session ends. It never resumes by itself.

## Save and Continue

- An unfinished run is saved in the browser after every move and when it is paused. The menu then offers Continue, which
  restores the board, both dominoes, score and multiplier, also after a reload.
- One run is kept. A new game replaces it after its first move; finishing or restarting the run removes it.
- A daily challenge can be continued on a later day and still counts for its own date.
- The run is stored as its seed and moves. Dealing and scoring must therefore stay the same within a `scoringVersion`;
  a run of an older version is not offered.

## Guide and Settings

The guide opens before the first run and stays available from the menu as "How to play". It shows an example match on
the board and names the controls for the active input: mouse, touch, controllers or hands.

Selecting the Next tray turns the current domino one step. This gives touch and hand tracking a way to rotate.

Settings are saved in the browser. Only choices the player made are stored; the rest follows the defaults:

- Reduced motion: steady previews without bobbing and no drop when a domino lands. It can be on, off or follow the
  system, which is the default.
- Sound effects: a knock for a placement, rising notes for a match and a chord for a cleared board.
- Music: two quiet tracks, piano and ambient, with a pause between them.
- Garden sounds: a soft breeze with occasional birdsong. Sources are in `static/audio/CREDITS.md`.
- VR only: turn with the left stick, standing table height (30 cm higher; the default suits seated play) and vibration.

Sound effects, music, garden sounds and vibration start on. The left stick and standing height start off.

## User Interface

Visible during gameplay:

- Current score and multiplier, in the far-left corner.
- Current domino, floating over a legal pair.
- Next domino preview, in the tray at the near right.
- Points earned by the last move, itemized in the near-left corner. Only the parts that earned points are listed.
- Pause button, in the far-right corner.

All screens share one world-space UI panel. During play it lies flat on the table for the score. For every other screen
it tilts to 55° and stands on the table, facing the player. The HUD is display-only: the panel's raycast collider is off
during play, so hover and placement input reaches the board beneath it. It is on for the menu, guide, pause card, layout
editor and results. The next preview shows the queued domino in its starting orientation.

The main menu offers Continue when a run is saved, Play, Play daily, How to play, New layout or Edit layout, and
Settings. It also reports when the tiles are loading or fail to load, and when the browser cannot save scores.

Feedback in the game:

- A placed domino drops onto the board with a knock.
- Matched tiles disappear one after another, with rising notes.
- Landing tiles raise a little dust, and each matched tile bursts into pieces of its element.
- VR controllers vibrate briefly on a placement and longer on a match.

Optional polish, not built:

- Floating score popups.
- Layout-specific presentation.

## Visual Direction

This section is the art target. The garden and table are in the game; the
[visual design guide](visual-design.md) describes how they are built. The game still differs from the target in these
places:

| Part | In the game now | Target |
| --- | --- | --- |
| Menu, pause and results | Plain cream cards | Oak frame, woven trim and distinct focus and press states |
| Multiplier label | `Multiplier:` | `Streak` |
| Score plaque | Lies flat on the table | Angled toward the player |
| Match | Tiles disappear one after another | All groups light up together and fade; one score gain is shown |
| Shelter | First version of the garden bushes | Refined leaf shapes, grouping and shading |

### Cozy Grove: the garden worktable

The art target is a handmade wooden puzzle set out under an open garden shelter on a sunny morning. The player
should feel close enough to see the grain in a counter and the soft edge of a pressed felt cell. Looking up from
the puzzle reveals a path through the trees. The garden gives the player somewhere to rest their eyes between
moves; nothing in it needs their attention to play.

![Player's view across the oak table toward a sunlit woodland path](assets/garden-worktable.webp)

*Environment reference.* Use this painting for the player's sightline, the balance of light and shade, and the
relationship between the board, score plaque and tray. Use the actual game grid for cell count, spacing and
placement. The paintings describe the intended artwork, not a screenshot or a dimensioned model.

### Composition from the player's seat

For the first desktop composition, let the table fill roughly the lower two thirds of the view. Keep the nearest
rim visible so the player can judge depth. Leave a band of garden above the far edge, framed by two timber posts.
Offset the path slightly to the right and balance it with a watering can and potted herbs on the left.

In VR, use the same arrangement without locking the player's view. From a comfortable seated position, the player
should see the whole grid, score and next piece with a glance. Keep the space between the seat and the table open
for hands and controllers. Model the underside, legs and backs of the props so the scene holds up when the player
leans over the edge or turns around.

The order of attention during a move is **active domino, landing cells, neighboring symbols, score and next piece,
then garden**. Reserve the strongest local contrast for the tile illustrations and the brightest accent on the
table for the current landing cue.

### Build the table around the grid

Start with the existing radius-three grid. From the player's seat, the seven staggered rows contain **4, 5, 6,
7, 6, 5 and 4** point-up hexagons. A horizontal pair shares a vertical edge. Use one cell's flat-to-flat width as
the modeling unit. The widest row spans seven of these units. Fit the table around the grid and corner props
rather than shrinking or stretching individual cells to match the painting.

| Part | Modeling and material brief |
| --- | --- |
| Frame | A broad honey-oak rim with large rounded corners, a rolled outer edge and a shallow inner bevel. |
| Joinery | Run the grain along each rail. Add a few knots and worn highlights where hands would rest. |
| Woven trim | Inset a narrow braid of cream, ochre and deep teal between the wood and felt. Turn it around corners. |
| Playing surface | Stretch matte sage felt across one inset. Use fine, low-contrast fibers without sparkles. |
| Empty cells | Press shallow hex seams into the felt. Give each lip a soft highlight and a darker inner edge. |
| Blocked cells | Fit a low gray stone into the recess. Give it no printed symbol or landing glow. |

Keep the pattern inside the playable footprint. There is no decorative ring of empty hexagons beyond the board.
Derive the seams, landing outlines and hit areas from the same cell centers. Keep the board, previews, plaque
and tray under a common table transform so changing table height or scale keeps them aligned. Leave the felt
unmarked in the corners where the plaque and tray sit.

### Counters and the active domino

![Lifted Raindrop and Mushroom counters above two illuminated cells beside the Next tray](assets/domino-preview.webp)

*Material and interaction reference.* Compare the soft shadow under the floating pair with the tight contact
shadows under the resting leaves. The gold line sits on the felt. It marks the destination, not the tile type.

Use the existing wooden tile mesh and [15 illustrated faces](visual-design.md) as the starting point. Each counter
is a solid piece of stained wood with a broad flat face, a narrow bevel that catches the light and a darker side
wall. Leave just enough clearance to read the seam between adjacent counters. A domino is two touching counters
that move together, with no bar or outline permanently joining them.

Keep the grain visible through the stain. Print one centered illustration on the top, leaving a band of wood
around it. Carry the stain onto the sides without repeating the icon. Use rounded silhouettes, a dark contour and
one or two defining details: the cream spots on Mushroom, the curved reflection on Raindrop or the crosshatching
on Acorn. These marks should read as ink on wood, not separate objects standing on the surface. Check similar
symbols such as Daisy and Sunflower in grayscale, at the far row and at the smaller tray scale.

| Moment | What the player sees |
| --- | --- |
| Aim at a legal pair | Both counters lift together. A thin warm-gold line traces the two cells, including their seam. |
| Rotate | Keep the anchor still. Turn the other counter 60 degrees around it and update the outline. |
| Aim at an invalid pair | Break the outline and mark the obstructed half with a cross. Keep occupied tiles readable. |
| Point beyond the edge | Put the cross on the perimeter. Never draw a target on the bare felt outside the grid. |
| Place | Lower both counters until the shadows tighten beneath them, then extinguish the outline. |
| Match | Light all qualifying groups together, fade the counters and show one score gain for the whole move. |

The exaggerated lift in the close-up explains the action. In play, keep it low enough that both landing cells
remain obvious from a seated angle. The outline must always agree with the cells a click or trigger will commit.
Offer a steady outline without bobbing for reduced motion. Never move the camera or shake the table for feedback.

### Tabletop interface

Treat the UI as part of the puzzle set. Use the same rounded corners, pale inserts and dark lettering on every
piece. Keep the information on the table rather than attaching it to the player's head.

- **Score plaque:** stand a small wedge of pale wood just inside the far-left rim, angled toward the player.
  Use two left-aligned lines, for example `Score  480` and `Streak  2x`. Streak displays the scoring multiplier,
  not a separate counter. Give the score the larger numerals. Leave room for six digits without moving the labels.
  A small engraved sprig can finish each end, away from the text.
- **Next tray:** place a shallow oak dish at the near right with a raised rounded lip and a cream tab marked `Next`.
  Center two smaller counters in the dish in their upcoming orientation. Size the recess for all six rotations.
  The pieces rest flat and never glow. Selecting the tray turns the active domino. Neither the tray nor the plaque
  should intercept a ray aimed at a cell.
- **Menu and results:** use a cream card centered on the cleared table, with the woven trim repeated along one
  edge. Give Play or Replay the largest raised button. On results, lead with the final score and layout name;
  make Menu a quieter secondary action. Use a visible outline and slight lift for focus, a shallow press for
  activation. Keep the card in place while loading and show recovery instructions there if loading fails.

Start with honey oak `#B78050`, sage felt `#A6B7A4`, warm paper `#FBF6EC`, ink `#393457`, deep teal `#1E8875`
and sunlight `#F7E476`. Treat these as swatches, not final lit pixel values. Use rounded, medium-weight lettering
with steady-width numerals. Aim for at least 4.5:1 text contrast after lighting. See the
[visual design guide](visual-design.md) for typography, color roles and the tabletop layout diagram.

### Shelter, garden and lighting

Build the view in three layers so the environment still has depth without competing with the board.

1. **Shelter:** weathered timber posts at the sides, climbing ivy near the upper corners and a side bench on the
   left. Place a terracotta herb pot and a faded teal watering can on the bench. Keep their silhouettes distinct
   from the playing pieces and leave the entire tabletop free of loose props.
2. **Garden edge:** group fern fronds, mossy stones and grasses around the posts. Let an irregular flagstone path
   start beyond the far rim and curve into the clearing. Keep flower clusters small and away from the board edge.
3. **Woodland:** layer broad tree crowns and increasingly pale blue-green trunks behind the path. Let warm light
   through a break in the canopy. Soften distant detail with color and atmosphere rather than blurring the VR view.

Bring broad morning light from the upper left. Let patches of sun touch the garden, posts and oak rim, while the
felt stays in even, open shade. Use soft sky fill so dark tile sides retain their color. Bake light and shadow on
the stationary shelter and garden where practical. Give moving counters short, soft shadows that change with lift.
Keep leaf movement at the edge of the canopy; no moving shadows, falling leaves or particles should cross the grid.

### Artwork build order and acceptance

1. **Block out the view.** Fit the 37 cells, plaque and tray on a plain table. Check the far row, near rim and all
   six tray orientations on desktop and from a seated headset before detailing the furniture.
2. **Finish one playable corner.** Recreate the close-up with Raindrop and Mushroom above the felt and Daisy and
   Berry in the tray. Review the lift, bevels, grain, shadows and landing cue at actual play scale.
3. **Complete the table and UI.** Compare empty, half-full and nearly full boards. Confirm that a player can spot
   an open pair, read a six-digit score and distinguish a blocked space from an occupied one without relying on hue.
4. **Dress and light the garden.** Compare the same move with the garden visible and hidden. If the symbols become
   harder to read, simplify the surroundings first. Check a large clear on the target headset before adding effects.

Future skins, including a neon cyberpunk theme, can replace materials, scenery and UI styling. Preserve the grid,
type recognition, placement cues and gameplay rules across themes.

## Architecture

The project follows a lightweight MVVM-inspired architecture.

`js/bootstrap-services.ts` constructs all services and registers them for the components and UI. Events announce
discrete changes, such as a completed move. Signals hold state that the UI displays, such as the score.

### Models

- `GameModel`: the board cells, blocked cells and placed tiles.
- Plain types for dominoes, layouts, placement results and saved runs, in `js/types/`.
- Static rules, layouts and tile definitions, in `js/config/`.

### Services

| Service | Responsibility |
| --- | --- |
| `GamePlayService` | Current and next domino, placement, match resolution and the legal-move check |
| `TilePlayService` | Entry point for player input, including the lock after a move |
| `GameFlowService` | Game state: menu, playing, paused and results |
| `DominoService`, `RulesService` | Domino generation |
| `ScoreService` | Score and multiplier |
| `LayoutService` | Built-in and custom layouts, and the selected one |
| `ChallengeService` | Seed and layout of the daily challenge |
| `RecordsService` | Local high scores |
| `SavedRunService` | The unfinished run |
| `SettingsService` | Player settings |
| `InputModeService` | Active input, for the instructions |

Everything saved in the browser goes through `JsonStore`, which reads and merges before each write.

### ViewModels

React hooks turn service state into data for the HUD, menu, guide and layout editor, for example `useHudViewModel`.

### Wonderland Components

- Rendering.
- Input.
- Visual feedback.
- VR interaction.

Components should not contain core gameplay logic.

## Status

The game is playable from start to finish. The core rules, five layouts, layout editor, daily challenge, high scores,
save and continue, pause, guide, settings, sound and garden scene are in place.

Still open:

1. Check the complete game on a headset: automatic pause, both hands, both table heights, symbol readability in the far
   row, sound when entering and leaving VR, and performance on a full board and during a large clear.
2. Bring the menus and match feedback closer to the art target.
3. Compare human runs across layouts before tuning the balance.

The [implementation checklist](project-analysis.md) tracks these in detail.
