import {Component, Object3D, PhysXComponent} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';
import {SettingsService} from '../services/SettingsService.ts';
import {serviceLocator} from '../utils/ServiceLocator.ts';

/** Raises the table and its UI for standing players. Applies in XR only; the desktop camera is framed for the default. */
export class TableHeight extends Component {
    public static TypeName = 'table-height';

    /** Extra height in meters for standing play. */
    @property.float(0.3)
    public standingOffset = 0.3;

    private unsubscribe?: () => void;

    public onActivate(): void {
        this.engine.onXRSessionStart.add(this.apply);
        this.engine.onXRSessionEnd.add(this.apply);
        this.unsubscribe = serviceLocator.get(SettingsService).settings.subscribe(this.apply);
    }

    public onDeactivate(): void {
        this.engine.onXRSessionStart.remove(this.apply);
        this.engine.onXRSessionEnd.remove(this.apply);
        this.unsubscribe?.();
    }

    private apply = (): void => {
        const raised = !!this.engine.xr && serviceLocator.get(SettingsService).settings.value.standingTable;
        const height = raised ? this.standingOffset : 0;
        if (Math.abs(this.object.getPositionLocal()[1] - height) < 0.001) {
            return;
        }
        this.object.setPositionLocal([0, height, 0]);
        this.refreshStaticColliders(this.object);
    };

    /** Static PhysX actors keep their old pose when a parent moves, so recreate them. */
    private refreshStaticColliders(object: Object3D): void {
        for (const collider of object.getComponents(PhysXComponent)) {
            if (collider.static && collider.active) {
                collider.active = false;
                collider.active = true;
            }
        }
        for (const child of object.children) {
            this.refreshStaticColliders(child);
        }
    }
}
