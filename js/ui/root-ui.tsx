import {Align, Justify, ReactUiBase} from '@wonderlandengine/react-ui';
import {property} from '@wonderlandengine/api/decorators.js';
import {Panel, MaterialContext, Container} from '@wonderlandengine/react-ui/components';
import {Hud} from './components/hud/hud.tsx';
import {MenuThemeContext, MenuThemeContextValue} from './utils/menu-theme-context.js';
import {colorSwatch} from './utils/colorSwatch.ts';
import {useSignalValue} from './hooks/useSignalValue.ts';
import {GameServicesProvider, useGameFlowService} from './GameServicesProvider.tsx';
import {
    challengeService,
    gameFlowService,
    gamePlayService,
    inputModeService,
    layoutService,
    recordsService,
    savedRunService,
    scoreService,
    settingsService,
} from '../bootstrap-services.ts';
import {Guide} from './components/guide/guide.tsx';
import {MainMenu} from './components/main-menu/mainMenu.tsx';
import {PauseMenu} from './components/pause/pauseMenu.tsx';
import {GameState} from '../services/GameFlowService.ts';
import {CollisionComponent, Component, Object3D, PhysXComponent} from '@wonderlandengine/api';

const App = (props: {comp: MainMenuRootUI}) => {
    const gameFlowService = useGameFlowService();

    const gameState = useSignalValue(gameFlowService.gameState);

    const DefaultTheme: MenuThemeContextValue = {
        panel: {
            rounding: 0,
            borderSize: 0,
            padding: 16,
            backgroundColor: colorSwatch.PanelBackground,
        },
        button: {
            rounding: 0,
            width: 120,
            height: 40,
        },
        mainMenuButtonText: {
            fontSize: 10,
        },
    };

    const comp = props.comp;

    return (
        <MaterialContext.Provider value={comp}>
            <MenuThemeContext.Provider value={DefaultTheme}>
                <Container
                    width={comp.width}
                    height={comp.height}
                    // The bottom edge of the panel rests on the table while tilted, so cards stand on it.
                    justifyContent={Justify.FlexEnd}
                    alignItems={Align.Center}
                >
                    {(gameState === GameState.Menu || gameState === GameState.GameOver) && <MainMenu />}
                    {gameState === GameState.Guide && <Guide />}
                    {gameState === GameState.Playing && <Hud />}
                    {gameState === GameState.Paused && <PauseMenu />}
                </Container>
            </MenuThemeContext.Provider>
        </MaterialContext.Provider>
    );
};

/** Degrees between the table and the menu cards. 0 lies flat, 90 stands upright. */
const MENU_TILT = 55;
/** Size of the menu cards relative to the flat panel. */
const MENU_SCALE = 0.8;
/** Where the bottom edge of the menu cards rests: height above the table and distance behind its center, in meters. */
const MENU_HEIGHT = 0.02;
const MENU_DISTANCE = 0.1;
/** The pause card is lifted above the tiles that stay on the board. */
const PAUSED_HEIGHT = 0.135;

export class MainMenuRootUI extends ReactUiBase {
    static TypeName = 'main-menu-root-ui';
    static InheritProperties = true;

    @property.int(1000)
    public override width = 1000;

    @property.int(1000)
    public override height = 1000;

    private unsubscribeGameState: (() => void) | null = null;
    private hiddenComponents: Map<Component, boolean> | null = null;
    private flatPosition = new Float32Array(3);
    private flatRotation = new Float32Array(4);
    private flatScaling = new Float32Array(3);

    public override async start() {
        await super.start();
        if (this.isDestroyed) {
            return;
        }
        super.update();
        this.object.getPositionLocal(this.flatPosition);
        this.object.getRotationLocal(this.flatRotation);
        this.object.getScalingLocal(this.flatScaling);
        this.unsubscribeGameState = gameFlowService.gameState.subscribe((state) => {
            // Move before enabling the collider, so it is recreated in the new pose.
            this.applyPose(state);
            this.setUiVisible(state === GameState.Playing || this.isMenuVisible());
            this.setUiInteractive(this.isMenuVisible());
        });
    }

    public override onActivate(): void {
        super.onActivate();
        this.setUiInteractive(this.isMenuVisible());
    }

    public override updateLayout(): void {
        super.updateLayout();
        this.setUiInteractive(this.isMenuVisible());
    }

    /** The score lies flat on the table during play. Every other screen tilts toward the player. */
    private applyPose(state: GameState): void {
        if (state === GameState.Playing) {
            this.object.setPositionLocal(this.flatPosition);
            this.object.setRotationLocal(this.flatRotation);
            this.object.setScalingLocal(this.flatScaling);
        } else {
            const tilt = (MENU_TILT * Math.PI) / 180;
            const scaling = this.flatScaling.map((value) => value * MENU_SCALE);
            const width = this.width * this.scaling[0] * scaling[0];
            const height = this.height * this.scaling[1] * scaling[1];
            const bottom = state === GameState.Paused ? PAUSED_HEIGHT : MENU_HEIGHT;
            // The panel's origin is its top left corner.
            this.object.setPositionLocal([
                -width / 2,
                bottom + Math.sin(tilt) * height,
                -MENU_DISTANCE - Math.cos(tilt) * height,
            ]);
            this.object.resetRotation();
            this.object.rotateAxisAngleDegObject([1, 0, 0], MENU_TILT - 90);
            this.object.setScalingLocal(scaling);
        }
        // The collider size depends on the scaling.
        this.needsUpdate = true;
    }

    private isMenuVisible(): boolean {
        const state = gameFlowService.gameState.value;
        return (
            state === GameState.Menu ||
            state === GameState.Guide ||
            state === GameState.Paused ||
            state === GameState.GameOver
        );
    }

    private setUiInteractive(interactive: boolean): void {
        for (const object of this.object.findByNameDirect('UIColliderObject')) {
            const collider = object.getComponent(CollisionComponent) ?? object.getComponent(PhysXComponent);
            if (collider) {
                collider.active = interactive;
            }
        }
    }

    private setUiVisible(visible: boolean): void {
        if (visible) {
            const components = this.hiddenComponents;
            this.hiddenComponents = null;
            components?.forEach((active, component) => {
                if (!component.isDestroyed) {
                    component.active = active;
                }
            });
            return;
        }
        if (this.hiddenComponents) {
            return;
        }
        const components = new Map<Component, boolean>();
        const collectComponents = (object: Object3D): void => {
            for (const component of object.getComponents()) {
                components.set(component, component.active);
            }
            for (const child of object.children) {
                collectComponents(child);
            }
        };
        collectComponents(this.object);
        this.hiddenComponents = components;
        components.forEach((active, component) => {
            if (active && !component.isDestroyed) {
                component.active = false;
            }
        });
    }

    public override onDestroy(): void {
        this.unsubscribeGameState?.();
        this.unsubscribeGameState = null;
        this.hiddenComponents = null;
        super.onDestroy();
    }

    override update(dt: number) {
        super.update();
    }

    //TK: Somehow add an event listener or something to completely disable this UI component when needed.

    render() {
        return (
            <GameServicesProvider
                services={{
                    challengeService,
                    gameFlowService,
                    gamePlayService,
                    inputModeService,
                    layoutService,
                    recordsService,
                    savedRunService,
                    scoreService,
                    settingsService,
                }}
            >
                <App comp={this} />
            </GameServicesProvider>
        );
    }
}
