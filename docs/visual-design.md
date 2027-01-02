# Element Weaver visual design guide

**A handmade wooden puzzle on a shaded garden table.** The player should notice the two tiles in hand first, the
open spaces and possible matches second, and the garden when they look up. Give the tiles the richest color, the
sharpest outlines and the smallest details. Let everything else get quieter with distance from the board.

The first section describes the current game. The rest is the direction it follows, not a list of finished
assets. See the [game design document](GDD.md) for rules and interaction requirements.

## What the game looks like today

![All 15 nature symbols on their stained wood backgrounds, arranged in three rows](assets/tile-faces.webp)

*Source artwork, not a render. Each square is the base-color texture applied to a hexagonal top face. Left to right:*

| Row | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Top | Acorn | Berry | Carrot | Clover | Daisy |
| Middle | Feather | Lavender | Leaf | Mushroom | Pine cone |
| Bottom | Poppy | Pumpkin | Raindrop | Strawberry | Sunflower |

The pieces look like **thick wooden counters with printed illustrations**. Each has a flat hexagonal face, a narrow
beveled edge and enough depth to see its sides from a seated angle. The grain shows through the colored stain.
The top carries one centered symbol; the sides continue the wood finish without repeating the picture.

The illustrations use dark outlines, rounded shapes, small highlights and a few interior marks. The acorn's
crosshatched cap, the mushroom's cream spots and the raindrop's curved reflection give each a recognizable detail.
The face color is a second clue, never the matching rule. Berry and strawberry both sit on reddish wood, but one
is a cluster of purple circles and the other is a single pointed fruit.

The worktable stands under an open shelter that looks out over a stone path, ferns and shrubs to a hazy forest. A
legal pair floats over the board above two gold outlines; the smaller next pair sits in the near-right tray. The score and multiplier
occupy the far-left corner. Play and results use the center of the same world-space surface.

**Asset references:** `js/config/TileDefinitions.ts` lists the playable types. `Tiles.wlp` pairs the wooden mesh
in `assets/models/tile_wood.fbx` with `*_icon_*` face maps and `*_clean_*` side maps in `assets/textures`.
Each set includes base color, normal and packed occlusion/roughness/metallic maps. Rock is separate from the
15 playable types. The reference sheet uses only the playable face maps.

### How the garden is built

All light on the garden and table is baked in Blender, so the headset draws them unlit, without shadows or
transparency. Only the counters use real-time light. They bring their own soft contact shadow.

| Model | Contents | Material |
| --- | --- | --- |
| `models/garden-worktable.glb` | Table, felt, tray and score plaque | 4096 px lightmap x repeating oak and felt |
| `models/garden-shelter.glb` | Shelter, bench, path, rocks and planting to about 10 m | 2048 px lightmap x repeating timber, stone and ground; leaves use vertex colors |
| `models/garden-backdrop.glb` | Everything farther away, painted on a dome | 4096 x 1024 px panorama |

The table, shelter and ground use two textures, multiplied by `shaders/Lightmapped.frag`:

- **Lightmap, first UV set:** light, shadow, haze, and the color of each plank or stone. It is unique per surface.
- **Repeating texture, second UV set:** wood grain, felt fibers, stone and grass. These are the
  `assets/textures/garden/garden_*.png` files, shared by every surface of that material.

The lightmap has to be on the first UV set: Wonderland's texture streaming only looks at that set to decide what to load,
so a lightmap on the second set stays blurry. For the same reason, keep the compression of the repeating textures on
`none`. Phong's own lightmap feature is not used because it adds the real-time lights on top of the baked light.

Pipelines draw in ID order. Keep `Lightmapped` (41) below every transparent pipeline, or the tiles' contact shadows are
drawn before the table and show the page behind the game.

Tiles use `shaders/Physical.frag`, which overrides the engine shader of the same name. It samples a texture once when a
material uses it for both albedo and emissive, so keep those two the same on tile materials. Compare it with the original
after a Wonderland Engine update.

To replace a repeating texture, overwrite its PNG with one that tiles, then run the `export` stage below. That stage
divides the texture's average color out of the lightmap, so the overall look stays the same. `art/garden/tiles.py`
generates the current textures and sets how many meters each one covers. After changing those sizes, bake `solids` and
`table` again.

To change the garden, edit `art/garden/build_garden.py`, or edit `art/garden-environment.blend` directly and skip the
first command. Running the first command overwrites that file, and the second overwrites the repeating textures, so skip
it if you replaced any. Then rebuild the models:

```powershell
blender --background --factory-startup --python art/garden/build_garden.py
blender -b --factory-startup -P art/garden/tiles.py
blender -b art/garden-environment.blend -P art/garden/bake_garden.py -- panorama
blender -b art/garden-environment.blend -P art/garden/bake_garden.py -- solids
blender -b art/garden-environment.blend -P art/garden/bake_garden.py -- foliage
blender -b art/garden-environment.blend -P art/garden/bake_garden.py -- table
blender -b art/garden-environment.blend -P art/garden/bake_garden.py -- export
```

Add `0.25` after a stage name for a fast draft. The bake expects an NVIDIA GPU with OptiX. Colors and haze are set
in `art/garden/grade.py`. The table itself still comes from `art/garden-worktable.blend`.

## Proposed direction: the garden worktable

![Player's view of a wooden puzzle table under a shelter facing a sunlit woodland path](assets/garden-worktable.webp)

*Concept art: Cozy Grove from the player's seat.* The bright clearing draws the eye up during a pause. During a
turn, the shaded felt keeps the colored pieces easy to spot. Use this view for lighting and composition; the
37-cell layout in the [game design document](GDD.md) defines the playable grid.

Imagine a gardener has set out a favorite puzzle under a tree. The table has a worn honey-colored rim, a muted
sage playing surface and two small recesses for the score and spare domino. A narrow woven band around the edge
ties the design to *Element Weaver*. Repeat that band on the title card and nowhere inside the playable grid.

### Table and board

Keep the existing footprint and camera framing for the first art pass. Give the table broad rounded corners,
a softly chamfered lip and simple legs visible when the player leans sideways in VR. Run the grain along the long
edge. Put knots, repairs and tool marks on the outer rim, away from the symbols.

| Part | Treatment | What the player should understand |
| --- | --- | --- |
| Playing surface | Matte sage felt inset into wood, with a shallow seam around the perimeter | This is the play area. |
| Empty cell | A fine pressed hex outline with a slightly darker floor | A tile can sit here. |
| Occupied cell | Existing stained counter with a short contact shadow | The tile is resting on the board. |
| Blocked cell | Low, cool-gray stone fitted into the recess; no printed symbol | This space is unavailable. |
| Board edge | End the pattern cleanly after the final playable row | There is no invisible extra row. |
| Next piece | Small wooden tray marked “Next”, outside the grid | This is a forecast, not a second piece to grab. |

Keep the felt visibly different from green Leaf and Clover tiles. If a full board looks busy, reduce the contrast
of the empty-cell lines before desaturating any counter. Leave enough room in the tray for all six orientations.

### Surroundings and light

Set the table beneath an open-sided garden shelter. Keep the view over the far edge open, with a curved path
leading toward a sunlit clearing. Put a watering can and a pot of herbs on a side bench, not on the playing surface.
They give the scene scale without looking like controls.

- **Near the player:** keep the space above, beneath and immediately around the table clear for hands, rays and
  seated play. Finish the underside and rear of the table; VR players can look there.
- **Beyond the table:** group ferns, grasses and stones into broad shapes. Avoid bright flowers that duplicate
  the size and color of the tile symbols. Keep the ground and horizon stable.
- **In the distance:** use softer blue-green tree silhouettes and a warm patch of sky. A slow movement in the
  outer canopy is enough. Nothing should drift between the player and the board.

Use broad daylight from the upper left with soft sky fill. Show the bevel and separation between neighboring
tiles without putting half the grid in shadow. Keep moving leaf shadows off the felt. Prefer baked lighting for
the shelter and garden, and small contact shadows for moving pieces. Check highlights from both eyes and at low
viewing angles; a reflection must never erase the white petals of Daisy or the center of Sunflower.

### Palette and typography

Start with the existing ink, leaf and moss colors from `js/ui/utils/colorSwatch.ts` and the paper tones from
`docs/assets/theme.css`. The wood and felt values below are proposed material references, not sampled tile colors.

| Role | Starting color | Use |
| --- | --- | --- |
| Ink | `#393457` | Text, symbols and button outlines |
| Warm paper | `#FBF6EC` | Score plaque, menu cards and lettering on dark buttons |
| Honey oak | `#B78050` | Table rim and tray |
| Sage felt | `#A6B7A4` | Quiet ground behind the grid |
| Moss | `#1E8875` | Focus border and selected layout |
| Leaf | `#5BB361` | Primary action accent |
| Sunlight | `#F7E476` | Brief highlight on a successful placement or match |

Use a rounded display face for the title and a simpler rounded sans serif for labels and numbers. Fredoka and
Nunito, already paired on the docs site, are good references. Use medium or bold weights, mixed case and steady
digit widths so the score does not shift as it grows. Use dark ink on pale surfaces and ivory on deep teal.
Aim for at least 4.5:1 text contrast and check the rendered result under scene lighting.

### Garden Weaver logo

![Garden Weaver in stacked lettering beside overlapping Mushroom and Leaf tiles](assets/garden-weaver.svg)

The **Garden Pair** logo uses Fredoka SemiBold in dark ink on warm paper. Keep the tiles and lettering together
and scale them as a unit. Use this artwork in place of the earlier title shown in the menu painting below.

## UI design guide

**Make the menus feel like a scorekeeper's board that came in the puzzle box.** The oak frame stays in place
while the player turns from one card to another. Raised pieces invite a press. Printed information sits flat.
That distinction should still be clear in grayscale, before the player points at anything.

The two paintings below are design targets, not screenshots. Use them for materials, proportions and hierarchy.
Draw the layout, scores, labels and hit targets from game state rather than baking the paintings into the UI.

### Main menu

![Oak-framed menu with a layout picker on the left and Play and Play daily on the right](assets/ui-main-menu.webp)

The first glance should answer **“What will I play?”** and **“Where do I start?”** Divide the card into three
horizontal bands. As a starting proportion, give the title a quarter of the usable height, the choices half and
the utility row the remaining quarter. Adjust for legibility at the table rather than matching the image pixel for
pixel.

- **Title:** center the Garden Weaver logo in the top band. The Mushroom and Leaf tiles are decorative, not selectable.
- **Left column:** center the layout thumbnail between two round oak arrow buttons. Build it from the same cells
  as the board, including stones. Cozy Grove must show 37 spaces in rows of 4, 5, 6, 7, 6, 5 and 4, even where
  the painted example differs. Under it, show the name, difficulty where applicable, playable count and best.
  Change them together when the selection changes. Use “No score yet” rather than a zero for an unplayed layout.
- **Right column:** put the largest button, **Play**, at the top. It starts the selection on the left. Give
  **Play daily** a calendar icon and its own date, layout and best underneath. Changing the layout picker must
  not make the daily challenge appear to change.
- **Bottom row:** use a book for How to play, three hexagons for New layout or Edit layout, and a gear for
  Settings. Keep their labels. At the custom layout limit, explain how to free a slot without hiding Edit layout.

While tiles load, keep the title and layout visible. Replace unavailable actions with “Loading tiles...” or a
short recovery instruction such as “Tiles couldn't load. Reload to retry.” Do not show a raised, working-looking
Play button until the board is ready.

### Results card

![Cozy Grove scorecard with a sunflower award, run statistics and five local scores](assets/ui-results.webp)

Lead with the **layout and final score**, not a failure message. Replace the title artwork with the layout name
and one large, centered number. For Daily, include the challenge date. Keep the action row in the same place
whether the player sets a record or not.

| Result | Treatment |
| --- | --- |
| New personal best | Show the ochre ribbon, sunflower medallion and a few small gold glints once. |
| Tied or lower score | Omit the medal. Show the standing best in the same space; earlier ties stay ahead. |
| Ranked run | Mark its row with a pale sage strip, leaf and “This run”. Never rely on green alone. |
| Outside the top five | Keep the final score prominent. Do not highlight another run or add a fictitious sixth rank. |
| Save failed | Show “Score kept for this session only” above the buttons. Keep replay available. |

The **Local bests** column uses aligned ranks, scores and short dates. Display only the entries that exist.
The **This run** column is a proposed addition: count accepted moves, tiles removed, the largest single connected
group and the highest multiplier reached. Until those totals are available, center the leaderboard and omit the
statistics rather than filling in sample values. The numbers in the painting are illustrative.

Use **Play again** with a circular arrow for the existing Replay action and **Menu** with a house for returning
to layout selection. Play again keeps the layout; a daily replay also keeps the original deal.

### Shared materials and controls

Use one rounded oak frame with a narrow woven inset, a warm paper face and fine recessed divider lines. Keep
grain and paper fibers faint behind lettering. Use small leaf prints to frame a heading, not to fill every gap.
Reserve the three-dimensional sunflower medal for a personal best so it stays special.

| Control | Surface and lettering | Examples |
| --- | --- | --- |
| Primary | Deep teal `#174E43`, ivory icon and label, raised oak edge | Play, Play again, Resume, Save |
| Daily | Ochre `#E9B449`, dark ink, calendar icon | Play daily |
| Secondary | Light maple `#EAC79B`, dark ink and a shallow bevel | Menu, Settings, Cancel |
| Directional | Round oak button with one bold recessed chevron | Previous or next layout |
| Destructive | Plain maple with explicit wording, separated from the primary action | Delete layout, Quit run |
| Unavailable | Flat, muted surface without a cast shadow; explain why nearby | Save with no legal pair |

These are starting UI swatches, not replacements for the tile palette. Give each card one dominant action.
Use the title lettering only for the wordmark. For the rest, use a rounded sans serif with distinct `1`, `7`,
`0` and `8`. Start with body text at one unit, button labels at 1.25, headings at 1.5 and the final score at 3.
Keep text and icons separate from the wood artwork so longer names and six-digit scores fit without distortion.

**Interaction states:** a resting button casts a short shadow. On pointer or ray focus, add a high-contrast
outline and lift the face slightly. On press, seat the face against the card and shorten its shadow. Keep the
hit area fixed throughout. A disabled control must not lift or play a click. For reduced motion, use only the
outline and shadow change. Touch and pinch must work without a preceding hover.

### Pause, settings, guide and layout editor

| Screen | Composition | Behavior |
| --- | --- | --- |
| Pause | Small card with the score and a wide Resume button | Keep Restart and Quit apart from Resume. |
| Settings | Labels on the left, toggles on the right, one Done button | Show On or Off in words and by position. |
| How to play | Tilted card with the example domino visible in front of it | Show the current device's place and turn controls. |
| Layout editor | Centered grid, count above, actions below | Mark stones with discs and isolated cells with `!`. |

Pause must leave the board recognizable without letting tiles poke through the card. Explain that Restart and
Quit abandon the run. Group settings by motion, audio and VR controls. In the editor, keep Save and Cancel easy
to reach, separate Delete from Clear, and ask before deleting or merging a saved design. An isolated cell is a
warning; disable Save only when no adjacent pair remains.

### Gameplay HUD and table controls

Use the same furniture in every state. The diagram shows placement from the player's seat, not exact dimensions.

```text
                         Far edge
  +------------------------------------------------+
  |  Score  1,240                         [Pause]  |
  |  Streak    3x          o o o o                 |
  |                       o o o o o                |
  |                      o o o o o o               |
  |                     o o o o o o o              |
  |                      o o o o o o               |
  |                       o o o o o       Next     |
  |  Last move +70         o o o o       [o o]     |
  +------------------------------------------------+
                         Player
```

- **Far left:** make the score the largest number on the plaque. “Streak” is the proposed short label for the
  current multiplier, not a separate count. If the digits are hard to read, tilt the plaque toward the seat.
- **Near left:** keep the latest move breakdown separate from the running total. Allow space for match points,
  group bonuses, the multiplier applied to that move and a board clear without covering any playable hex.
- **Far right:** use a round ivory pause button with two dark bars. Keep it distinct from a playable counter.
- **Near right:** show the queued pair in its starting orientation. Selecting the tray rotates the **current**
  domino, not the pair in the tray. Put a small turn arrow on the tray lip, not on either preview tile.

The score and breakdown are display-only. The tray and pause button have their own targets outside the grid.
When a menu is open, only its controls should respond. Keep the UI anchored to the table at both seated and
standing heights, never to the player's head.

### UI production and review

1. Build one reusable frame, paper inset, divider, button face and icon set. Keep static ornament in the artwork
   and render live text, layouts and focus states separately. Reuse `MenuButton` and `Card` across screens.
2. Check the main menu with a long layout name, an unplayed board, a full custom list and a daily best.
   On narrow displays, stack the picker above the actions before shrinking labels below readable size.
3. Compare a first score, a tied best, an unranked game and a failed save. The player should always see their
   final total and know which button starts another run.
4. In VR, point at adjacent buttons with each hand, then use the tray and Pause at both heights. Check that
   focus stays on the intended target and that all controls work with sound, vibration and motion turned off.

## Board interaction and motion

![Raindrop and Mushroom hover over two gold outlines beside the wooden Next tray](assets/domino-preview.webp)

*Concept art: previewing a move.* The shadow under the lifted pair shows which domino the player controls.
The gold outlines mark where it will land. The smaller Daisy and Berry sit in a separate tray with no highlight.

| State | Visual response |
| --- | --- |
| Legal hover | Lift both counters together. Trace their two landing cells with a continuous light rim. |
| Invalid hover | Mark the failing half with a broken rim and a small cross. Keep existing symbols visible. |
| Rotation | Keep the anchor still. Move the other half one sixth-turn and update the landing cue immediately. |
| Placement | Settle both halves with a short downward movement and tighten their shadows. |
| Match | Highlight all qualifying groups together, then fade the counters and show one score increment. |
| Button focus | Add a thick outline and a slight lift. On press, return the button to the card surface. |

For an off-board half, place the cross at the perimeter rather than drawing a new cell outside the board.
Do not rely on the desktop cursor to explain an invalid move in VR. Keep the preview aligned with the cells
that a click will commit, even during rapid rotation. A reduced-motion option should replace bobbing and travel
with a steady outline. Never shake the camera or move the table to celebrate a match.

## Effects

**Small bits of garden, not fireworks.** An effect confirms what the player just did, then leaves the board readable.
Bigger moments get more pieces and a longer finish, not brighter flashes. This is a wish list: only the rows marked
*In game* exist today. Build **Must** first, then **Should**; **Later** is optional.

### Board effects

| Effect | Trigger | Look | Reduced motion | Priority |
| --- | --- | --- | --- | --- |
| Landing outline | Legal hover | Gold rim on both cells | Same | In game |
| Invalid cue | Invalid hover | Broken rim and cross | Same | In game |
| Placement drop | Domino placed | Both halves settle onto the felt in 0.15 s | No drop | In game |
| Placement puff | Tiles touch the felt | A soft ring of pale felt dust around each half, about 0.35 s | None | In game |
| Match glow | Match found | All qualifying groups light up together in soft Sunlight within 0.1 s, before the first tile goes. Light falls on the felt around them and faintly on the tiles, which keep their own color | Same, steady | In game |
| Tile removal | Each matched tile goes | Tile shrinks away in 0.08 s while its element burst starts | Disappears at once, no burst | In game |
| Element burst | Each matched tile goes | A few pieces of that element; see the table below | None | In game |
| Smooth turn | Domino rotated | The moving half swings one sixth-turn in 0.10 to 0.15 s; the landing cue updates at once | Instant turn | Should |
| Large match | Group of 5 or more | Fuller element burst (in game) and a soft Sunlight glow that spreads once from the group | Glow, no spread | Should |
| Multiple groups | Two or more groups in one move | Each group bursts in its own element, with a few shared gold glints | Match glow only | In game |
| Board clear | Last tile removed | A ring of mixed petals and leaves rises at the board edge and settles outside the grid | Steady gold board edge | In game |
| New game | Board created | Stones and empty cells settle in from the center outward, under 0.5 s | Appear at once | Later |
| No moves left | Game over | Remaining tiles dim slightly before the results card opens | Same, no transition | Later |

### Element bursts

Four reusable particle effects cover all 15 types. Change the sprite and color per type, not the motion.

| Family | Motion | Types and pieces |
| --- | --- | --- |
| Petals | Open outward, then flutter down | Sunflower: yellow petals. Daisy: white petals. Poppy: red petals. Lavender: small purple florets. |
| Leaves | Rise a little and rock from side to side | Leaf: green leaves. Clover: three-lobed leaves. Carrot: feathery green tops. Feather: pale violet barbs. |
| Droplets | Short arc with a quick fall | Raindrop: blue drops. Berry: purple drops. Strawberry: red drops and pale seeds. |
| Spores and crumbs | Soft puff with a few heavier bits | Mushroom: cream spores. Acorn: brown cap crumbs. Pine cone: woody scales. Pumpkin: orange crumbs and flat seeds. |

Shape matters as much as color: Berry and Strawberry, or Daisy and Sunflower, should still differ in grayscale. Paint the
pieces like the garden, not like the tile symbols: natural outlines, soft light, fine veins and no ink line. A petal or leaf
is about three quarters of a cell radius long, so it stays readable from the seat.

### Score and UI effects

| Effect | Trigger | Look | Reduced motion | Priority |
| --- | --- | --- | --- | --- |
| Button focus and press | Pointer or ray | Outline and lift, then seat against the card | Outline and shadow only | Must |
| Score gain | Points earned | The score counts up once on the plaque; no number floats over the grid | New score at once | Should |
| Streak up | Multiplier rises | Short Sunlight highlight behind the streak; stronger at `10x` | Highlight without scaling | Should |
| Streak lost | Multiplier resets | The number changes quietly; no red flash or penalty effect | Same | Should |
| Personal best | Results open with a new best | Ribbon and medal settle in with a few gold glints, once | Medal in place, no glints | Should |
| Card change | Menu, pause or results opens | Short fade or turn on the fixed oak frame | Instant change | Should |
| Next piece | Queue advances | The new pair settles into the tray | Appears in place | Later |

### Garden effects

These stay beyond the table and never cross the grid or the view of it. Reduced motion stops all of them.

| Effect | Look | Priority |
| --- | --- | --- |
| Canopy sway | Slow movement at the outer edge of the leaves | Later |
| Pollen | A few slow motes in the sunlit clearing | Later |
| Garden visitor | A distant butterfly or bird, rarely | Later |

### Rules for every effect

- **Keep cells readable.** Particles start at the tile, stay low and drift toward the edge of their own cell. Nothing
  flies at the player, covers a neighboring symbol or uses the gold landing outline's shape.
- **Never wait for an effect.** The post-move lock is 160 ms, or 380 to 900 ms after a match. Every matched tile must be
  gone before it ends. The last particles may outlive the lock by about 0.3 s, but must not look like a tile.
- **Support, never explain.** Glow and particles add to the shape cues, sound and vibration. Play works without them.
- **Stay comfortable.** No camera shake, full-view flashes, strobing or bloom.
- **Protect the frame rate.** A nearly full board already uses most of the Quest 3's 90 fps budget. Reuse pooled
  particles, one shared sprite sheet and unlit materials, and keep overlapping transparency small. Start with at most
  8 pieces per tile and 100 in total, then adjust after measuring a large clear on the headset.

**Next step:** measure a large clear on a Quest 3.

### How the particles are built

`art/particles/sprites.mjs` draws the sprites and `art/particles/effects.mjs` describes the motion of each family. With
Sorskoot Studio running, `node art/particles/build_particles.mjs` compiles them through its particle MCP into
`static/particles.webp` and `js/config/ParticleEffects.ts`. `js/config/ParticleDefinitions.ts` links each tile type to an effect
and its sprites, and holds the limit of 100 particles. A tile gets 4 pieces, or 8 in a group of 5 or more.

The `board-effects` component on the `Grid` object fires them. Each type reuses one effect, drawn in one or two draw calls;
idle effects are switched off. The placement dust is not made of particles: `js/utils/DustRings.ts` draws it as flat puffs
on the felt, because pieces that face the camera show a straight cut where they lean into a neighboring tile. `js/vendor/p13k-fx-wonderland.js`
is the runtime from Studio: replace it, do not edit it.
It needs the `P13K Alpha` pipeline and material in `ElementWeaver.wlp`.

## Art review checklist

1. **Start with the table.** Compare an empty grid, a half-full grid and a nearly full grid from the desktop
   camera and a seated headset. Open pairs should be easy to find without counting outlines.
2. **Check the tiles.** View all 15 at the farthest playable row and in the smaller tray. In grayscale, compare
   Berry with Strawberry, Leaf with Clover, and Daisy with Sunflower. Rotate each through all six directions.
3. **Check interaction.** Try both hands, an occupied neighbor and an outward-facing edge. Confirm the player
   can tell why a move is invalid without color, sound or a mouse pointer.
4. **Check the UI.** Read a six-digit score and a `10x` streak without leaning forward. Confirm the HUD never
   blocks a placement and that Play, Replay and Menu remain reachable on a narrow desktop window.
5. **Add the garden last.** Compare the scene with and without foliage. If the background draws attention during
   a turn, simplify it. Profile a full board and a large clear on the target headset before adding more effects.
