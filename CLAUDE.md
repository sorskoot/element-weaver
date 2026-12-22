# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Element Weaver: a cozy VR (also desktop browser) game built with Wonderland Engine. Players place two-hex domino pieces on a hexagonal board; groups of 3+ same-element tiles are removed for points. `docs/GDD.md` is the current design doc; `docs/project-analysis.md` holds the review and phased implementation checklist. Open tasks live in the root `todo` file (todo+ extension format: `☐` pending, `✔` done, `✘` cancelled; lines ending in `:` are projects).

## Commands

- `npm run build` — package the project headlessly via `wonderland-editor` (`ElementWeaver.wlp`). Output goes to `deploy/`.
- `npm run watch` — package and serve with file watching.
- `npm run typecheck` — type-check only (`noEmit`; covers `js/**/*.ts(x)`). Wonderland's esbuild bundles without type-checking, so run this to validate changes.
- `npm run docs` — regenerate `docs/_sidebar.md` from the Markdown files, then serve the docsify site on port 3000 (theme in `docs/assets/theme.css`).
- `npm run pack-assets` — AssetPack: `art/textures` → `processed/textures` (0.25 resolution).

There are no automated tests and none should be added unless explicitly requested; validate with `npm run typecheck`, a build, or manual in-editor checks. `.mcp.json` connects to the Wonderland Editor MCP at `localhost:3020` when the editor is running, for inspecting/editing scenes, objects and components.

## Architecture

Layered so game rules stay independent of the engine:

- **Domain** (`js/services/`, `js/models/`, `js/classes/`, `js/types/`, `js/config/`): plain TypeScript, no Wonderland imports. `GameModel` owns board cells, blocked cells and occupancy (`PlacedTile` per `CellKey`) and hands out read-only `BoardSnapshot`s. Keep the identity types distinct: `CellKey` (cube coordinate key), `TileKind` (nature type) and `PieceId` (drawn domino). Services own rules and mutations: `GamePlayService` is the central gameplay service (the `PieceQueue` of current/next `DominoPiece`, placement, legal-move check) and emits `onBoardCreated`, `onBoardCleared`, `onMoveCompleted` (one `PlacementResult` per move with placed tiles, matched groups, score breakdown and end state), `onQueueChanged` and `onPieceRotated`. Components render from `getBoard()`/`queue` on activation so they never wait for the next event; `DominoService`/`RulesService` generate pieces; `LayoutService` validates the layouts in `js/config/LayoutDefinitions.ts` at startup, manages the player's own layouts (persisted by `CustomLayoutStore`) and holds the selected one (its `ResolvedLayout.cells` feeds both the board and the menu thumbnail); `ScoreService` exposes score as signals; `ChallengeService` derives the seeded daily run (`RunSetup`); gameplay randomness must come from the `Random` passed to `DominoService.startSequence`, never a shared generator; `RecordsService` keeps the local top five per layout, mode and `scoringVersion` (bump that in `StandardGameRules.ts` when rules, dealing or built-in layouts change so scores become incomparable); `TilePlayService` is the single entry point for player input (placing and rotating, with the post-move lock from `timing`); `SettingsService` exposes the settings as one signal and saves only what the player chose; `SavedRunService` keeps the one unfinished run as seed plus moves, which `GamePlayService.restoreGame` replays silently (so dealing and scoring must not change within a `scoringVersion`); everything persisted goes through `JsonStore` (`js/utils/JsonStore.ts`), which reads and merges before each write so a failed read never overwrites data; `InputModeService` tracks the active input kind for instructions; `GameFlowService` holds the `GameState` signal (menu/playing/etc.). Static data (tiles, layouts, rules) lives in `js/config/`.
- **Composition root** (`js/bootstrap-services.ts`): constructs every service with explicit constructor injection, registers them as singletons in `serviceLocator` (`js/utils/ServiceLocator.ts`, keyed by class constructor), and also exports instances directly for the React UI. New services must be wired here. `registerServices()` is called from `js/index.ts` before component registration.
- **Engine adapters** (`js/components/`): Wonderland `Component`s that resolve services via `serviceLocator.get(ServiceClass)`, subscribe to service `EventEmitter`s (`js/utils/Events.ts`) and render/forward input. Keep them thin; no game rules here.
- **UI** (`js/ui/`): `@wonderlandengine/react-ui` (vendored as `lib/wonderlandengine-react-ui-0.3.0.tgz`). `root-ui.tsx` (`MainMenuRootUI` component) wraps the app in `GameServicesProvider` (React context of services). Screens follow a view-model hook pattern (`useHudViewModel`, `useMenuViewModel`) that reads `@preact/signals-core` signals through `useSignalValue`.

Two notification mechanisms coexist: `EventEmitter` for discrete domain events consumed by components, and preact signals for state consumed by UI.

`js/index.ts` and `app.js` are editor-generated: the editor rewrites content between `wle:auto-*:start/end` markers, so only edit outside those blocks. `Tiles.wlp` is a second Wonderland project (tile assets) alongside the main `ElementWeaver.wlp`.

## Generated / non-source paths

Do not hand-edit or review `cache/` (committed `.basis` texture cache), `deploy/`, or `processed/`.

## Coding rules

The repo-wide rules in `.github/copilot-instructions.md` override the Wonderland style guide (`.github/agents/coding-guidelines.md`) where they conflict:

- 120-column width (Prettier config), 4-space indent, single quotes, no bracket spacing.
- Private members and backing fields use lowerCamelCase **without** `_` prefix (contrary to the WL guide).
- Explicit `public`/`protected`/`private` on all class members, including constructors and statics.
- Apply to new/modified code only; no unrelated reformatting or renaming.

Other conventions from the project instructions:

- Always use braces, `===`/`!==`, `const` over `let`, template strings; avoid `any`.
- Components: validate required properties in `start()` and throw with the component name; add/remove event handlers in `onActivate`/`onDeactivate` using arrow-function properties; never reference children by index (use `@property.object()` or `findByName`); prefer `getComponent(MeshComponent)` over string names.
- Put rule validation and state transitions in services/models, not components or UI. Prefer the reusable architecture over game-specific shortcuts unless asked.
- Preserve existing `TK` comments and address them when relevant. Add comments only for non-obvious intent.
- Commit messages: short, imperative, capitalized subject, no trailing period.
