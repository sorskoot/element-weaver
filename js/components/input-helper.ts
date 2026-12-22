import {Component, InputComponent, Object3D} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {serviceLocator} from '../utils/ServiceLocator.ts';
import {GameFlowService, GameState} from '../services/GameFlowService.ts';
import {InputMode, InputModeService} from '../services/InputModeService.ts';
import {SettingsService} from '../services/SettingsService.ts';
import {TilePlayService} from '../services/TilePlayService.ts';
import {vec3} from 'gl-matrix';

export class InputHelper extends Component {
    static TypeName = 'input-helper';

    @property.object({required: true})
    leftControllerObject!: Object3D;

    @property.object({required: true})
    rightControllerObject!: Object3D;

    declare private leftInput: InputComponent;
    declare private rightInput: InputComponent;

    @property.float(0.1)
    stickDeadzoneThreshold = 0.1;

    @property.float(0.8)
    stickTriggerThreshold = 0.8;

    @property.float(1)
    mouseTriggerThreshold = 1;

    private rotation: vec3 = vec3.create();
    private canRotateFromStick = true;
    private pauseButtonHeld = false;
    private readonly coarsePointer = window.matchMedia('(pointer: coarse)');

    start() {
        this.leftInput = this.leftControllerObject.getComponent(InputComponent)!;
        this.rightInput = this.rightControllerObject.getComponent(InputComponent)!;
    }

    update(dt: number) {
        serviceLocator.get(InputModeService).setInputMode(this.detectInputMode());
        vec3.zero(this.rotation);

        const {leftHandedRotation} = serviceLocator.get(SettingsService).settings.value;
        const input = leftHandedRotation ? this.leftInput : this.rightInput;
        const axes = input.xrInputSource?.gamepad?.axes;
        if (
            axes &&
            (Math.abs(axes[2]) > this.stickDeadzoneThreshold || Math.abs(axes[3]) > this.stickDeadzoneThreshold)
        ) {
            this.rotation[0] = axes[2];
            this.rotation[2] = axes[3];
        }

        this.handleStickRotation(this.rotation[0]);
        this.handlePauseButton();
    }

    onActivate() {
        // Add scroll event listener to the canvas to handle mouse scroll events for rotating the tile preview
        this.engine.canvas.addEventListener('wheel', this.onMouseScroll);
        window.addEventListener('keydown', this.onKeyDown);
    }

    onDeactivate() {
        // remove the scroll event listener when the component is deactivated
        this.engine.canvas.removeEventListener('wheel', this.onMouseScroll);
        window.removeEventListener('keydown', this.onKeyDown);
    }

    private detectInputMode(): InputMode {
        const session = this.engine.xr?.session;
        if (session) {
            return [...session.inputSources].some((source) => source.hand) ? 'hands' : 'controllers';
        }
        return this.coarsePointer.matches ? 'touch' : 'mouse';
    }

    /** B or Y on either controller pauses and resumes. */
    private handlePauseButton(): void {
        const pressed = [this.leftInput, this.rightInput].some(
            (input) => input.xrInputSource?.gamepad?.buttons[5]?.pressed
        );
        if (pressed && !this.pauseButtonHeld) {
            serviceLocator.get(GameFlowService).togglePause();
        }
        this.pauseButtonHeld = pressed;
    }

    private handleStickRotation(rotationValue: number): void {
        if (Math.abs(rotationValue) <= this.stickDeadzoneThreshold) {
            this.canRotateFromStick = true;
            return;
        }

        if (!this.canRotateFromStick || Math.abs(rotationValue) < this.stickTriggerThreshold) {
            return;
        }

        this.rotate(rotationValue < 0);
        this.canRotateFromStick = false;
    }

    private rotate(counterClockwise: boolean): void {
        serviceLocator.get(TilePlayService).rotate(!counterClockwise);
    }

    private onKeyDown = (event: KeyboardEvent): void => {
        if (event.code === 'Escape' && !event.repeat) {
            serviceLocator.get(GameFlowService).togglePause();
            return;
        }

        if (
            event.code !== 'Space' ||
            event.defaultPrevented ||
            serviceLocator.get(GameFlowService).gameState.value !== GameState.Playing
        ) {
            return;
        }

        const target = event.target;
        if (
            target instanceof HTMLElement &&
            (target.isContentEditable || target.closest('input, textarea, select'))
        ) {
            return;
        }

        event.preventDefault();
        if (event.repeat) {
            return;
        }

        this.rotate(false);
    };

    // Maybe something like this
    private onMouseScroll = (event: WheelEvent) => {
        if (Math.abs(event.deltaY) < this.mouseTriggerThreshold) {
            return;
        }

        this.rotate(event.deltaY < 0);
    };
}
