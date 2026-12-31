/**
 * /!\ This file is auto-generated.
 *
 * This is the entry point of your standalone application.
 *
 * There are multiple tags used by the editor to inject code automatically:
 *     - `wle:auto-imports:start` and `wle:auto-imports:end`: The list of import statements
 *     - `wle:auto-register:start` and `wle:auto-register:end`: The list of component to register
 */

import {WonderlandEngine} from '@wonderlandengine/api';
import {challengeService, gameFlowService, registerServices} from './bootstrap-services.ts';
import {enableFoveation} from './utils/foveation.ts';
import {watchInterruptions} from './utils/interruptions.ts';

/* wle:auto-imports:start */
import {AudioListener} from '@wonderlandengine/components';
import {Cursor} from '@wonderlandengine/components';
import {CursorTarget} from '@wonderlandengine/components';
import {FingerCursor} from '@wonderlandengine/components';
import {HandTracking} from '@wonderlandengine/components';
import {MouseLookComponent} from '@wonderlandengine/components';
import {PlayerHeight} from '@wonderlandengine/components';
import {VrModeActiveSwitch} from '@wonderlandengine/components';
import {WasdControlsComponent} from '@wonderlandengine/components';
import {BoardEffects} from './components/board-effects.js';
import {GardenSoundscape} from './components/garden-soundscape.js';
import {GuideExample} from './components/guide-example.js';
import {HexGrid} from './components/hex-grid.js';
import {InputHelper} from './components/input-helper.js';
import {MoveFeedback} from './components/move-feedback.js';
import {PauseButton} from './components/pause-button.js';
import {PlacementCue} from './components/placement-cue.js';
import {TableHeight} from './components/table-height.js';
import {TileInteraction} from './components/tile-interaction.js';
import {TilePrefabs} from './components/tile-prefabs.js';
import {TilePreviewNext} from './components/tile-preview-next.js';
import {TilePreview} from './components/tile-preview.js';
import {MainMenuRootUI} from './ui/root-ui.tsx';
/* wle:auto-imports:end */

export default function (engine: WonderlandEngine) {
    registerServices();
    enableFoveation(engine);
    // Not in bootstrap-services.ts: the editor loads that file too, but has no timers.
    challengeService.watchDate();
    watchInterruptions(
        engine,
        () => gameFlowService.pause(),
        () => gameFlowService.handleReturn()
    );
    /* wle:auto-register:start */
engine.registerComponent(AudioListener);
engine.registerComponent(Cursor);
engine.registerComponent(CursorTarget);
engine.registerComponent(FingerCursor);
engine.registerComponent(HandTracking);
engine.registerComponent(MouseLookComponent);
engine.registerComponent(PlayerHeight);
engine.registerComponent(VrModeActiveSwitch);
engine.registerComponent(WasdControlsComponent);
engine.registerComponent(BoardEffects);
engine.registerComponent(GardenSoundscape);
engine.registerComponent(GuideExample);
engine.registerComponent(HexGrid);
engine.registerComponent(InputHelper);
engine.registerComponent(MoveFeedback);
engine.registerComponent(PauseButton);
engine.registerComponent(PlacementCue);
engine.registerComponent(TableHeight);
engine.registerComponent(TileInteraction);
engine.registerComponent(TilePrefabs);
engine.registerComponent(TilePreviewNext);
engine.registerComponent(TilePreview);
engine.registerComponent(MainMenuRootUI);
/* wle:auto-register:end */
}
