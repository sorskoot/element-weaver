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
                    justifyContent={Justify.Center}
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

/** The UI lies on the table, so the pause card is lifted above the tiles that stay on the board. */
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
    private restingHeight = 0;

    public override async start() {
        await super.start();
        if (this.isDestroyed) {
            return;
        }
        super.update();
        this.restingHeight = this.object.getPositionLocal()[1];
        this.unsubscribeGameState = gameFlowService.gameState.subscribe((state) => {
            // Move before enabling the collider, so it is recreated at the new height.
            const [x, , z] = this.object.getPositionLocal();
            this.object.setPositionLocal([x, state === GameState.Paused ? PAUSED_HEIGHT : this.restingHeight, z]);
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
