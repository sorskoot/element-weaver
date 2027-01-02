# Release plan: itch.io, heyVR and VIVERSE

**2 January 2027 | reviewed at `f310a15`**

**The game itself is complete enough for a 1.0. What is missing is release work: a proper page and loading screen, a
title and menu that look finished, VR controllers, headset checks and store material.** None of the three platforms
requires its SDK, so online features can wait.

**VR is the focus.** Desktop is mainly for testing: it is a bonus if it works, and it needs no movement or looking
around. Desktop and phone work therefore does not hold up the release.

The open work is in the root `todo` file. The wider review, with the reasoning per feature, is in the [project
analysis](project-analysis.md).

## What was checked

The packaged build of 2 January was served from a subfolder and opened in the desktop app's browser, on its own and
inside a page from another origin, as the platforms do. Phone sizes were emulated. `npm run typecheck` passes. Nothing
was tested on a headset, a real phone or the platforms themselves.

| Check | Result |
| --- | --- |
| Runs from a subfolder | Yes, no missing game files |
| Runs in a cross-origin frame | Yes, up to the guide |
| First download | About 42 MB before Play is available, plus up to 5 MB of music and ambience |
| Upload size | About 51 MB without `.map` and `.gz` files; `deploy/` is 62 MB in total |
| Phone, landscape | The nearest cells and part of the Next tray fall outside the view |
| Phone, portrait | The board is small and the menu text cannot be read |

## Problems found

1. **The page scrolls while turning a domino.** Desktop only, optional. In a frame, the mouse wheel also scrolls the
   page around the game. `onMouseScroll` in [input-helper.ts](../js/components/input-helper.ts) does not call
   `preventDefault()`.
2. **The camera can leave the table.** Movement is not wanted, so remove it. W, A, S, D and the arrow keys move the
   desktop player, and W goes straight into the table. The `wasd-controls` component on `Player` looks like a leftover
   from the template.
3. **The VR button covers the board.** Desktop only, optional. It always shows, faded when VR is not supported, and
   still takes clicks. In a low window it sits on top of cells.
4. **The page is still the default.** The title is "ElementWeaver", the description "Wonderland Engine based project.",
   there is no icon or sharing image, and the engine version is shown while loading.
5. **The runtime tries to open a live-reload connection** (`ws-wle`) and logs an error when that fails. This was seen on
   a local address. Check the console of a hosted build, because heyVR asks developers to do so before review.
6. **`deploy/` is not a clean upload.** It holds source maps and compressed copies, and can keep files from earlier
   builds. Build the upload in an empty folder.

## What each platform asks for

| | itch.io | heyVR | VIVERSE |
| --- | --- | --- | --- |
| Upload | ZIP with `index.html` | ZIP with `index.html` at the root | ZIP with `index.html` at the root, CLI or Wonderland plugin |
| Limits | 1,000 files, 500 MB extracted, 200 MB per file | 300 MB, no executable files | No limit found in the docs |
| Review | None for the page; a new seller's first project is queued for indexing | Manual review of every build | 24 to 72 hours to be listed; 1 to 3 weeks for curation |
| Performance | No rule | No number given | Quest 3: 60 fps average to be listed, 72 for curation. Loaded within 30 s, or 15 s for curation, at 50 Mbps |
| Page needs | Cover image, description, tags, AI disclosure | Thumbnail, excerpt, description, category | Name, thumbnail, categories, age rating, supported devices |
| VR in the frame | Not documented; test it | Made for WebXR | Turn on `xr-spatial-tracking` in Studio |
| SDK | None | Optional | Optional; login and cloud save are "a plus" for curation |

The current build is well within every stated limit. At 50 Mbps, 42 MB takes about 7 seconds to download. Starting up on
a headset comes on top of that and has not been measured.

**Platform details to watch**

- **itch.io:** hosting is case-sensitive. Leave "Mobile friendly" off until phones work. The disclosure asks about
  material made with generative AI, so decide what applies to the artwork, text and code. Community guides give 630 x
  500 pixels for the cover; the upload form shows the current size.
- **heyVR:** ZIP files made by some Windows tools store paths with backslashes, which breaks them on the server. Paths
  must not start with `./`. Games may not collect user data. The docs give no thumbnail size, so check the dashboard.
- **VIVERSE:** declare VR, and add desktop only if a quick check goes well. Devices that fail are dropped from the list.
  A loading indicator has to appear within 3 seconds. The publishing docs warn against folders that contain
  `node_modules`, and Wonderland puts one in its output. Test that early. Outside servers and analytics need approval.

## Connecting the platforms with UPSDK

[UPSDK](https://github.com/WonderlandEngine/upsdk) is the right way to add platform features. The package is already in
`package.json`, but no code uses it. The providers do not cover everything yet:

| Feature | itch.io | heyVR provider 0.2.0 | VIVERSE provider 0.2.0 |
| --- | --- | --- | --- |
| Login | None | Yes | Yes, but fails for a player without an active avatar |
| Leaderboards | None | Yes | **Missing**; the VIVERSE SDK has them |
| Cloud saves | None | Yes | **Missing**; the VIVERSE SDK has them |

Read from the provider source, not tested on the platforms:

- **heyVR guests:** the provider throws an unhandled error when nobody is logged in. Reading scores then waits forever,
  although the heyVR SDK can show the board to guests. Handle this in the game or fix it in the provider.
- **Loading:** the VIVERSE provider downloads its SDK as soon as it is created. Create only the provider of the platform
  the build is for.
- **Saves:** keep `JsonStore`. It merges before writing and survives failed reads. UPSDK's `saveGame` writes one object
  without merging, and mixes providers that answer at once with providers that answer later.

**How to add it:** one `PlatformService`, wired in `bootstrap-services.ts`, that receives finished runs from
`RecordsService` and offers a list of online scores. The game rules and local records stay as they are, and a platform
that is slow or offline never holds up the results card. Choose the platform when packaging.

**Boards to create:** one per built-in layout and one for the Daily with a daily reset. heyVR boards support a reset
interval. Put the `scoringVersion` in the name. Custom layouts stay local.

**Decided:** 1.0 ships with local scores only. Online scores come in 1.1, starting with the Daily on heyVR.

## Before 1.0

### Must have

| Work | Why |
| --- | --- |
| Fix problems 2, 4, 5 and 6 above | They are visible to every player, or to a reviewer |
| A clear VR button on the page | It is the first thing a headset player has to find |
| Own page: name, description, icon, sharing image, loading screen with progress | First impression, and a VIVERSE rule |
| Retry after a failed download | The menu now asks for a reload, which is awkward in a headset |
| Title and menu in the garden style | `-=[ Element Weaver ]=-` and flat green buttons look unfinished. Buttons also lack hover and press feedback |
| Replace or hide the Quest 1 controllers | Already marked high priority; hiding them is enough for 1.0 |
| Headset pass on a Quest 3 | Pause, sound, both hands, hand tracking, both table heights, far-row symbols, large clear, long session |
| Credits and licenses | Sounds are credited. Fonts, the particle runtime, libraries and older icons in `art/` are not recorded yet |
| Version number and release script | Needed to handle bug reports and to upload the same build three times |
| Store material | Cover, thumbnail, five or more screenshots, a 30 to 60 second VR trailer, short and long description |
| Playtest with a few new players | Nobody outside the project has tested the rules explanation or the difficulty |

### Should have

- A short interactive tutorial. The guide is text with one example.
- Volume levels instead of on and off.
- Richer results: dominoes placed, largest group, best multiplier.
- Smooth turning of the preview, and something special for a new personal best.

### After 1.0

Online scores and login, cloud saves, the remaining desktop fixes, phone support, AR, achievements, layout sharing,
themes, special tiles and more game modes.

## Order of release

1. **Fix and finish** the must-have list. Hide the controllers first and do the headset pass early, because it can still
   change the plan.
2. **itch.io as a draft.** It has no review, so it is the quickest place to test a real upload: the frame, VR entry in
   the Quest browser, saved scores after a reload, and sound.
3. **heyVR preview.** Upload the same build, test it with the Preview button and submit it for review.
4. **VIVERSE staging.** Test the upload and the frame permissions with a guest preview, then submit it.
5. **Publish on all three** once the reviews pass. Build 1.1 with online scores from what players say.

## Sources

Read on 2 January 2027; platforms change their rules, so check again before submitting.

- itch.io: [HTML5 games](https://itch.io/docs/creators/html5),
  [indexing](https://itch.io/docs/creators/getting-indexed), [quality
  guidelines](https://itch.io/docs/creators/quality-guidelines), [cover size (community
  guide)](https://hedgiespresso.itch.io/itch-page-image-templates)
- heyVR: [requirements](https://docs.heyvr.io/en/game-development/requirements),
  [publishing](https://docs.heyvr.io/en/developer-area/publish-a-game), [common
  issues](https://docs.heyvr.io/en/game-development/common-issues),
  [leaderboards](https://docs.heyvr.io/en/game-development/sdk/gameplay/leaderboard)
- VIVERSE: [publishing](https://docs.viverse.com/how-to-publish), [Wonderland
  Engine](https://docs.viverse.com/standalone-app-publishing/wonderland-engine),
  [review](https://docs.viverse.com/content-review.md), [listing
  requirements](https://docs.viverse.com/content-review/indexed-requirements.md),
  [optimization](https://docs.viverse.com/optimization/optimization-recommendations-and-requirements.md)
- [UPSDK](https://github.com/WonderlandEngine/upsdk)
