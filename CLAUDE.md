# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Element Weaver: a cozy VR (also desktop browser) game built with Wonderland Engine. Players place two-hex domino pieces on a hexagonal board; groups of 3+ same-element tiles are removed for points. `docs/GDD.md` is the current design doc (the "Elemental Echoes" description in `.github/instructions/wl.instructions.md` is outdated). Open tasks live in the root `todo` file (todo+ extension format: `☐` pending, `✔` done, `✘` cancelled; lines ending in `:` are projects).

## Commands

- `npm run build` — package the project headlessly via `wonderland-editor` (`ElementWeaver.wlp`). Output goes to `deploy/`.
- `npm run watch` — package and serve with file watching.
- `npx tsc` — type-check only (`noEmit`; covers `js/**/*.ts(x)`). Wonderland's esbuild bundles without type-checking, so run this to validate changes.
- `npm run docs` — regenerate `docs/_sidebar.md` from the Markdown files, then serve the docsify site on port 3000 (theme in `docs/assets/theme.css`).
- `npm run pack-assets` — AssetPack: `art/textures` → `processed/textures` (0.25 resolution).

There are no automated tests and none should be added unless explicitly requested; validate with `npx tsc`, a build, or manual in-editor checks. `.mcp.json` connects to the Wonderland Editor MCP at `localhost:3020` when the editor is running, for inspecting/editing scenes, objects and components.

## Architecture

Layered so game rules stay independent of the engine:

- **Domain** (`js/services/`, `js/models/`, `js/classes/`, `js/types/`, `js/config/`): plain TypeScript, no Wonderland imports. `GameModel` holds the hex grid, a separate placeholder grid (valid drop spots), tile element data and blocked ids. Services own rules and mutations: `GamePlayService` is the central gameplay service (current/next `DominoPiece`, placement, emits `onTilesChanged`, `onTilesRemoved`, `onTileRotated`, `onTilePreviewChanged`, `onPlaceholdersUpdated`, `onNewGame`); `DominoService`/`RulesService` generate pieces; `ScoreService` exposes score as signals; `GameFlowService` holds the `GameState` signal (menu/playing/etc.). Static data (tiles, layouts, rules) lives in `js/config/`.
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
