import {Component, Material} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';

/**
 * Legacy component kept only so the unused six-slice `Tile` prefab in Tiles.wlp still loads.
 * TK: delete the `Tile` prefab in the editor, then remove this component.
 */
export class TileMaterials extends Component {
    public static TypeName = 'tile-materials';

    @property.material()
    public fireMaterial?: Material;

    @property.material()
    public waterMaterial?: Material;

    @property.material()
    public earthMaterial?: Material;

    @property.material()
    public airMaterial?: Material;

    @property.material()
    public spiritMaterial?: Material;
}
