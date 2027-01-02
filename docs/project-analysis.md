# Element Weaver: gameplay and technical review

**22 December 2026 | reviewed at `b57f54b`, status updated at `f310a15` | Standard rules, scoring version 1**

**The core game is playable and saved progress is now protected. Finish the presentation and headset checks next.**
The blockers from the 21 December review are resolved:
players can place and score dominoes, finish a run and replay it. All five layouts, the editor, Daily Challenge,
local records, pause, the garden and its soundscape are now implemented. This review also found that a failed storage
read could replace existing scores or layouts. That has since been fixed, along with two other findings; each is
marked below. See [Path to release](#path-to-release) for what separates the current game from a public 1.0, and the
[release plan](release-plan.md) for itch.io, heyVR and VIVERSE.

**VR playtest:** on 22 December the player reported that the game was good to play and looked good in VR.
Keep the current table, garden and interaction style as the baseline. This is positive evidence for the overall
experience, not a reason to assume every controller combination, accessibility setting or performance target passed.

## What changed and what was checked

This review compares the current source and scenes with the [game design document](GDD.md), the
[visual design guide](visual-design.md) and the previous review at `a79d63e`. The checks below ran in memory
against the current TypeScript services with temporary storage, not the player's browser data. `npm run typecheck`
passed. No fresh browser packaging, headset session or frame-time measurement was performed for this review.

### Gameplay results

For each layout, start a fresh sequence with seed `review-2026-12-22`. Take the first legal anchor in board order
at the current orientation. If none fits, rotate clockwise and try again. Stop when the queue ends. This is a
repeatable check for stalled turns and end conditions, **not a comparison of difficulty**.

| Layout | Playable cells | Legal moves made | Final score | Ended normally |
| --- | ---: | ---: | ---: | --- |
| Cozy Grove | 37 | 17 | 170 | Yes |
| Stream Path | 30 | 14 | 200 | Yes |
| Garden Patch | 25 | 11 | 110 | Yes |
| Stone Circle | 19 | 10 | 160 | Yes |
| Winding Path | 26 | 11 | 110 | Yes |

- **Placement:** on the five empty boards, all 1,110 cell and direction combinations agreed between `getTargets`
  and `getPlacement`. The 560 legal combinations also agreed on the exact two cells. This includes checking
  blocked anchors at service level; it does not measure the accuracy of a physical ray.
- **Scoring:** the original Leaf/Berry example now clears both triples in one move for **480 points**: 10 for
  placement, 120 for six tiles, 50 for the second group and 300 for clearing the board. The run continues.
- **Dealing:** the current seeded dealer produced 24,025 doubles in 100,000 draws with the same review seed,
  consistent with the 24% target. The previous sample used a different generator.
- **Daily and pause:** two runs of the 22 December UTC challenge produced the same Garden Patch moves and score
  (10 moves, 100 points). Paused placement and rotation left the score and queue unchanged. Resume allowed
  rotation, Restart restored the daily opening pair and Quit returned to the menu without recording a result.

### What to preserve

[GamePlayService](../js/services/GamePlayService.ts) resolves both halves before publishing one completed move.
The scene can rebuild from a board snapshot. [GameFlowService](../js/services/GameFlowService.ts)
records a finished run before the results delay and retains its setup for Replay. Keep these boundaries. In
particular, do not move scoring into visual callbacks or regenerate a finished Daily from the current clock.

The table, shelter and backdrop now use baked lighting, repeating surface detail and soft counter shadows.
The scene registers music and garden ambience, and all nine configured MP3s are present. Use the
[garden asset notes](visual-design.md#how-the-garden-is-built) when changing textures or draw order. The current
visuals have positive headset feedback; prioritize specific readability and performance checks over a redesign.

## Fixes, in priority order

### 1. High: a failed read can overwrite saved progress

> **Fixed after this review.** All stores use [JsonStore](../js/utils/JsonStore.ts), which reads before every write.
> Damaged data is copied to a `.damaged-<time>` key before it is replaced, instead of asking the player.

**Reproduced with a storage adapter that throws on read and later permits writes.** This is different from
permanently unavailable storage, where the existing in-memory fallback is useful.

| Starting data | Action | Observed result |
| --- | --- | --- |
| Best of 500 | Fail the read when submitting 100; allow the write | Only 100 remains, marked saved and a new best |
| Two layouts | Fail the startup read, restore access, save a third | Only the new layout remains, marked saved |

[RecordsService](../js/services/RecordsService.ts) and [CustomLayoutStore](../js/services/CustomLayoutStore.ts)
return an empty list on failure. Callers cannot tell a missing key from an unreadable one. The next save replaces
the entire key. [SettingsService](../js/services/SettingsService.ts) has a similar default-then-write pattern.

**Fix:** distinguish missing, loaded and unreadable data. Keep new changes in memory while the stored value is
unknown. Retry the read before replacing it. Merge pending results once using the existing tie rule; reconcile
layouts by design without silently discarding any when the five-slot limit is reached. Preserve malformed data
until the player explicitly chooses recovery or reset. Show a session-only notice without blocking play.

**Acceptance:** after recovery and reload, 500 still ranks ahead of 100, all three distinct layouts survive
and repeated retries do not duplicate a score. If storage stays unavailable, Replay still works and the UI
does not claim persistence. Keep the existing behavior for a genuinely new player with no stored keys.

### 2. Medium: saving a duplicate edit silently removes a layout

> **Fixed after this review.** Merging and deleting ask for confirmation.

**Reproduced.** Save an open board as My Grove 1 and a board with one stone as My Grove 2. Edit My Grove 1 to
match My Grove 2 and save. Only My Grove 2 remains. This does not erase the old score key, but the original
design is no longer available in the picker.

[LayoutService.saveCustom](../js/services/LayoutService.ts) removes the edited entry before checking for a duplicate.
When a match exists, it saves the shorter list. The [editor](../js/ui/components/layout-editor/layoutEditor.tsx)
then closes without explaining the merge. Delete also acts immediately.

**Fix:** distinguish creating an existing design from replacing one. For a duplicate edit, show which saved
layout matches and let the player cancel or explicitly merge. Offer confirmation or undo for Delete. Show a
failed-save notice even after deletion selects a built-in layout; the current warning requires a custom selection.

**Acceptance:** Cancel preserves both designs and their scores. An intentional merge selects the surviving
design. An unchanged edit consumes no extra slot. A failed delete is visibly session-only.

### 3. Medium: unrelated settings freeze the system's reduced-motion preference

> **Fixed after this review.** Only chosen settings are saved, and Reduced motion has a System option.

**Reproduced.** Start with system reduced motion off, change only sound, then reopen with system reduced motion
on. The game still reads `false`. Dismissing the first-run guide can trigger the same write without the player
ever visiting Settings.

[Bootstrap](../js/bootstrap-services.ts) samples the system preference. `SettingsService.set` writes every
resolved value, so the next launch treats an inherited default as an explicit choice. The GDD promises to follow
the system until the player changes the setting.

**Fix:** persist explicit overrides separately from defaults. Provide a way to return to “Use system” because
existing saved booleans do not reveal the player's original intent. Apply system changes while that mode is active.

**Acceptance:** changing audio or dismissing the guide does not pin motion. An explicit override survives reload.
Both preview bobbing and the placement drop follow the effective preference.

### 4. Medium: the Daily label can disagree with the run after UTC midnight

> **Fixed after this review.** `ChallengeService.daily` is the one source for the menu and the run. It changes at UTC
> midnight, on return to the game and when Play daily is chosen.

**Source finding, not a witnessed UI failure.** [The menu](../js/ui/components/main-menu/useMenuViewModel.ts)
reads `getDaily()` during render. The Play daily action asks for the date again. An idle menu has no midnight
refresh. In the current rules, the service changes from Garden Patch on 22 December to Stream Path on 23 December
at 00:00 UTC. A player can see yesterday's layout and best score while starting today's challenge.

**Fix:** refresh the displayed setup and best together at UTC rollover and on returning to the page. Recheck
the displayed date at launch. Keep an already started run and its Replay bound to their original seed and record ID.

**Acceptance:** leave the menu open across midnight, then repeat with the tab hidden. The visible challenge,
opening queue and leaderboard must refer to the same date. Finish yesterday's run after midnight and replay it.

### 5. Lower priority: align visual feedback with input timing

> **Fixed after this review.** Matched tiles go one by one and the last leaves 50 ms before placing unlocks.

**Source finding.** [TilePlayService](../js/services/TilePlayService.ts) locks placement for 380 ms after one
group or 580 ms after two. [HexGrid](../js/components/hex-grid.ts) removes meshes after 200 ms plus 100 ms per
index. The last tile of a triple is scheduled for 400 ms; the last of two triples for 700 ms. The model is
already correct and reuse destroys the old mesh. The risk is that a legal cell still looks occupied.

**Fix:** share a visual deadline or shorten the stagger for larger clears. Keep rotation available during the
placement lock. Do not lengthen every turn to accommodate rare large groups.

**Acceptance:** aim at the last cleared cell as soon as input unlocks. Check a triple, two simultaneous triples
and a larger group with reduced motion both on and off. No departing tile should obscure a legal landing cue.

## What to improve next

### Targeted VR and accessibility checks

The earlier desktop grayscale review found that Berry, Pine Cone, Poppy, Strawberry and Lavender could blur
together on the far row. Rotated Leaf and Feather were also hard to distinguish. That was a desktop approximation,
not a complaint from the headset playtest. Compare these pairs on the current headset before changing all 15 faces.
If confusion persists, try the previously proposed 1.5x symbol size on a few source designs in Substance Designer,
re-export the icon maps and compare at the same distance. Do not enlarge the finished PNGs.

For the next headset pass, record the device, refresh rate and seated or standing setting. Move two rays between
different cells, change rotation hands, use the Next tray, pause with B/Y and resume from the card. Check the
far-right pause target and the edge cross at both table heights. Separately repeat the earlier desktop board-scale
check at 0.075 and 0.3; the height toggle alone does not exercise scaling.

### Audio and performance

[GardenSoundscape](../js/components/garden-soundscape.ts) unlocks audio from pointer or keyboard events.
[SoundscapePlayer](../js/utils/SoundscapePlayer.ts) streams music, decodes ambience and suspends a hidden desktop
page. Verify a controller-first launch, desktop-to-XR transitions and return from a hidden tab. The first failed
ambience download is not retried when Garden sounds is toggled: `ambienceRequested` stays true. Retry only missing
buffers on re-enable and verify that the breeze never doubles up.

After this review, a nearly full board was recorded at about 84 fps on a Quest 3 running at 90 Hz, limited by the
GPU. Maximum [foveation](../js/utils/foveation.ts) brought it back to 90 fps (`25778a7`), and tiles now sample their
color texture once instead of twice (`bc994ec`). There is little headroom, so measure a large clear, a long session
and any new effect on the same headset. Record missed frames with the garden visible and hidden. Keep effects optional and defer additional particles until
there is a measured budget. Good visual feedback does not by itself establish sustained frame rate.

### Balance and additions

The [balance comparison](balance-comparison.md) reports a greedy bot median of 87 moves on Cozy Grove and 21 on
Stream Path. Stone Circle ends sooner than Winding Path (12 versus 15), while Winding Path has more invalid
aims. These are different kinds of difficulty. The bot's invalid-aim measure counts configurations, not player errors.

Ask players to try these layouts in alternating order. Record turns survived, rejected placement attempts and
whether the ending felt predictable. If the gap persists, try labels such as “open”, “divided” and “tight” or
an intermediate layout before changing score values. Increase `scoringVersion` for changes that affect comparability
or the daily sequence. Avoid new special-tile mechanics until the baseline is understood.

Two small additions would address the new features directly: a **Daily result recap** with date, layout, turns
and score, and a **layout preview before replacement** showing which spaces changed. Neither needs an account,
an online leaderboard or a change to the matching rules.

## Path to release

The game has enough features for a 1.0. What is missing is mostly finish: a deliberate title and menu, more
satisfying feedback, an easier first game and the release package itself. These are recommendations, not defects,
except where a row names a finding above.

### Before a public release

| Item | Status | What remains |
| --- | --- | --- |
| Saved scores, layouts and settings | Done | None known |
| Continue an unfinished run | Done | None known |
| Pause on interruption | Built | Check the system menu, headset removal and leaving VR on a headset |
| Headset performance | Partly measured | A large clear and a long session |
| Daily Challenge at midnight | Done | None known |
| Tile readability | Open | Compare the confusing pairs on the far row in VR |
| VR controllers | Open | Replace the Quest 1 era Touch models with a design that fits the garden; see Presentation |
| Loading and errors | Basic | The menu only says ?Loading tiles...? or asks for a reload; add progress and a Retry button |
| AR | Not offered | The packaged page only has a VR button. Keep it that way for 1.0; AR is still a backlog idea |

### Presentation

- **Title and menus:** the title is still the placeholder `-=[ Element Weaver ]=-`. Add a logo, wooden buttons, press
  feedback and short transitions. Follow the [UI design guide](visual-design.md#ui-design-guide) and its two concepts.
- **VR controllers:** the scene shows `oculus-touch-v2` models, which look out of place and do not match current
  headsets. Design something that belongs on the worktable, such as a carved wooden pointer, a twig with a leaf or a
  small garden tool. It should suit either hand, make the pointing direction clear and not hide the board. Compare it
  in VR with showing only the pointer and cursor. Hiding the current models is a good stopgap until the design is ready.
- **Results:** the card shows the score, personal best and local top five. Add dominoes placed, tiles matched, largest
  group and best multiplier once runs record them. Let players look at the final board to see why no move was left.
- **Placing and matching:** refine the existing drop, sounds and removal. Turn the preview smoothly in 100 to 150 ms,
  give larger groups a richer sound and make a board clear or new personal best feel special.
- **Element effects:** done. Every element bursts into its own pieces, matched tiles light up together and a cleared
  board gets its own effect. They share one pool of at most 100 particles. Measure a large clear on a headset.
- **Garden:** refine the bush leaves, which the player does not like in their current form. Then consider a distant
  butterfly, drifting pollen or a visiting bird. Nothing should cross the board, and reduced motion should stop it.

### First game and comfort

- **Interactive tutorial:** the guide explains the rules in text. Offer a short, skippable lesson: place a domino, turn
  the next one, complete a guaranteed match, see a blocked placement, then learn the tray and multiplier.
- **Sound:** replace the on/off switches for effects, music and garden sounds with volume levels.
- **Accessibility:** add high contrast and larger tile symbols, guided by the readability check.
- **VR comfort:** add adjustable table height and recentering beside the seated and standing presets.
- **Data:** offer a confirmed reset of scores and progress.

### Release package

- **Identity:** the packaged page is titled ?ElementWeaver? and described as ?Wonderland Engine based project.? Set the
  name, description, sharing image, icon and loading screen.
- **Loading time:** the `.bin` files are already as small as the content allows, so their size is accepted. Measure a
  cold start on a headset over Wi-Fi and make the wait pleasant with a branded loading screen and progress.
- **Build:** automate a clean release build and decide whether to publish its source maps.
- **Versions:** show a version number, keep a changelog and test that saves survive an update.
- **Credits and privacy:** [audio credits](../static/audio/CREDITS.md) exist. Review fonts, textures and models too, show
  credits in the game and explain that progress is stored only on the device.
- **Store material:** cover art, five to eight screenshots, a short trailer and short and long descriptions.
- **Compatibility:** test the supported desktop browsers and headsets, and check long sessions for memory growth.

### Suggested milestones

| Milestone | Goal |
| --- | --- |
| 0.8 Stability | Close the remaining findings, headset checks and performance measurements |
| 0.9 Presentation | Logo, menus, VR controllers, results, effects and garden foliage |
| 0.95 Playtesting | Tutorial, accessibility, comfort and balance with outside players |
| 1.0 Release | Compatibility, store material and deployment |

Leave AR, multiplayer, accounts, online leaderboards, special tiles, extra modes, themes and seasonal events until after
1.0. Daily history, personal statistics, achievements and layout sharing codes are also good later additions.

## Implementation checklist

Completed items include earlier recorded work as well as this review. Open items are ordered by priority.
Specific headset checks remain open where the general playtest did not establish the result.

- [x] **1. Complete the core game**
    - [x] Validate both halves, handle edges safely and rotate through all six orientations.
    - [x] Resolve simultaneous groups once, award configurable points and show score, streak and turn breakdown.
    - [x] Correct the double rate, preserve weighted distinct draws and assign unique IDs within each run.
    - [x] End only after removals leave no legal pair. Support results, Replay and Menu.
    - [x] Complete two desktop games in the earlier review and finish all five layouts in this service pass.
- [x] **2. Finish the board, progression and run controls**
    - [x] Share the board transform, expose snapshots and publish a single completed move.
    - [x] Validate prefab readiness, restore tile geometry and remove the legacy six-slice prefab.
    - [x] Enable and check all handcrafted layouts.
        - [x] Cozy Grove: 37 playable cells.
        - [x] Stream Path: 30 playable cells; the center is blocked.
        - [x] Garden Patch: 25.
        - [x] Stone Circle: 19.
        - [x] Winding Path: 26.
    - [x] Add five-slot custom layouts, isolated-cell warnings and starting-pair validation.
    - [x] Save local top-five scores by layout, mode and version with earlier ties first.
    - [x] Add replayable UTC challenges with a dedicated seeded dealer.
    - [x] Add Pause, Resume, Restart and Quit without recording abandoned runs.
- [x] **3. Establish the presentation and VR baseline**
    - [x] Add the first-run guide, alternate rotation controls, standing height and reduced motion.
    - [x] Add legal outlines, invalid-placement crosses, input locks, move sounds and haptics.
    - [x] Build the garden worktable, shelter and backdrop with baked lighting and tile shadows.
    - [x] Add independently switchable music and garden ambience.
    - [x] Record the player's positive VR playability and visual assessment on 22 December.
- [x] **4. Protect local progress**
    - [x] Distinguish absent data from failed reads and prevent destructive writes during recovery.
    - [x] Verify score and layout recovery, malformed data, capacity limits and repeated retries.
    - [x] Make duplicate edits and deletion explicit; surface failed saves on every selection.
    - [x] Persist only chosen preferences and restore the option to follow system motion settings.
    - [x] Save the unfinished run and offer Continue in the menu.
    - [x] Pause when the page, headset or XR session is interrupted.
    - [ ] Check the automatic pause on a headset: system menu, headset off and leaving VR.
- [ ] **5. Close remaining interaction and session gaps**
    - [x] Synchronize Daily at UTC rollover and tab return without changing existing runs.
    - [x] Keep removal effects within the input window.
    - [ ] Verify immediate reuse of the last cleared cell on a headset.
    - [x] Retry missing ambience without doubling the breeze; check unlock, mute and a hidden tab on desktop.
    - [ ] Check audio on a headset: entering VR without touching the page first, the system menu and leaving VR.
    - [ ] Check both rays, handedness, tray, pause, results and Replay together on a headset.
    - [ ] Repeat scaled-board ray alignment in VR and check both table heights.
- [ ] **6. Tune only where evidence supports it**
    - [x] Compare layout balance with random and greedy play.
    - [x] Record the desktop grayscale symbol review and scaled-board checks.
    - [ ] Check rotated far-row symbols without color in VR; revise and recheck only confusing faces.
    - [ ] Refine the leaves on the garden bushes. Compare shape, grouping and shading from the player's seat in VR.
    - [x] Measure a nearly full board on Quest 3 and restore 90 fps with foveation.
    - [ ] Measure headset performance during a large clear and a long session.
    - [ ] Compare human runs across layouts before changing difficulty labels, rules or scoring.
    - [x] Reconcile the GDD's implementation order and the root backlog with the completed HUD and game over.
- [ ] **7. Finish the presentation**
    - [x] Tilt the menu cards toward the player and keep the score flat on the table.
    - [ ] Replace the placeholder title and restyle the menus from the UI design guide.
    - [ ] Replace the Quest 1 era VR controllers before release.
        - [ ] Hide the current models as a stopgap and check that pointing still feels clear.
        - [ ] Choose a design that fits the garden and compare it in VR with showing no controller.
        - [ ] Model it for both hands and check the pointer origin, seated and standing.
    - [ ] Record run statistics, show them on the results card and allow a look at the final board.
    - [ ] Refine turning, placement, large-match, board-clear and personal-best feedback.
    - [x] Add element effects, placement dust and a glow on matched tiles. Reduced motion skips the particles and dust.
    - [ ] Add subtle garden life that respects reduced motion.
- [ ] **8. Improve the first game and comfort**
    - [ ] Add a short, skippable interactive tutorial.
    - [ ] Add volume levels, high contrast and larger symbols.
    - [ ] Add adjustable table height, recentering and a confirmed progress reset.
    - [ ] Playtest with people who have not seen the game before.
- [ ] **9. Prepare the release** (see the [release plan](release-plan.md))
    - [ ] Remove WASD movement and make the VR button on the page easy to use from a headset.
    - [x] Offer only VR on the packaged page; leave AR until after 1.0.
    - [ ] Show loading progress and offer Retry after a failed load.
    - [ ] Set the page name, description, icon, sharing image and loading screen.
    - [ ] Measure a cold start on a headset over Wi-Fi.
    - [ ] Automate the release build; add a version number, changelog and save-update check.
    - [ ] Complete the asset license review, in-game credits and privacy note.
    - [ ] Test supported browsers and headsets, including long sessions.
    - [ ] Prepare the cover, screenshots, trailer and store descriptions.
- [ ] **10. Consider optional additions after the fixes**
    - [ ] Show a dated Daily result recap with turns and score.
    - [ ] Preview changes before replacing a saved custom layout.
