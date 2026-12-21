import {CellKey} from '../types/HexTile.ts';
import {GamePlayService} from './GamePlayService.ts';
import {TileInteractionService} from './TileInteractionService.ts';

export class TilePlayService {
    public constructor(
        private readonly gamePlayService: GamePlayService,
        private readonly tileInteractionService: TileInteractionService
    ) {
        this.tileInteractionService.onCellClick.add(this.onCellClick);
    }

    private onCellClick = (cell: CellKey): void => {
        this.gamePlayService.placePiece(cell);
    };
}
