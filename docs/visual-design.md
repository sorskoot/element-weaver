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
| Warm paper | `#FBF6EC` | Score plaque, menu cards and button labels' backing |
| Honey oak | `#B78050` | Table rim and tray |
| Sage felt | `#A6B7A4` | Quiet ground behind the grid |
| Moss | `#1E8875` | Focus border and selected layout |
| Leaf | `#5BB361` | Primary action accent |
| Sunlight | `#F7E476` | Brief highlight on a successful placement or match |

Use a rounded display face for the title and a simpler rounded sans serif for labels and numbers. Fredoka and
Nunito, already paired on the docs site, are good references. Use medium or bold weights, mixed case and steady
digit widths so the score does not shift as it grows. Keep labels in dark ink on warm paper, even on a green
button. Aim for at least 4.5:1 text contrast and check the rendered result under scene lighting.

### Interface on the table

Use the same furniture in every state. The diagram shows placement from the player's seat, not exact dimensions.

```text
                         Far edge
  +------------------------------------------------+
  |  Score  1,240                                  |
  |  Streak    3x          o o o o                 |
  |                       o o o o o                |
  |                      o o o o o o               |
  |                     o o o o o o o              |
  |                      o o o o o o               |
  |                       o o o o o       Next     |
  |                        o o o o       [o o]     |
  +------------------------------------------------+
                         Player
```

- **Menu:** lay a cream card in the center with the title and one prominent Play button. When layouts are
  available, show a miniature board with the actual blocked cells, its name and difficulty above Play.
- **Playing:** make the score the largest number on a small far-left plaque. Put the multiplier below it,
  labeled “Streak” and followed by `x`. Keep both the plaque and the next-piece tray out of board raycasts.
  If the score is hard to read at the far edge, tilt the plaque toward the seat before enlarging the whole UI.
- **Results:** reuse the menu card. Lead with the final score and layout name, then Replay and a quieter Menu
  action. Reserve a personal-best line for when records exist. Avoid a red failure screen or forced countdown.
- **Loading and errors:** keep the title card in place. Replace Play with a short status or a recovery instruction
  instead of presenting a button that cannot work.

### Interaction and motion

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
