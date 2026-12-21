import {Component} from '@wonderlandengine/api';
import {property} from '@wonderlandengine/api/decorators.js';

/** Links a spawned board object to the cell it represents. */
export class TileData extends Component {
    public static TypeName = 'tile-data';

    @property.string()
    public cell: string = '';
}
