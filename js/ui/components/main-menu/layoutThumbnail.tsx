import {Align, Justify} from '@wonderlandengine/react-ui';
import {Column, Panel, Row} from '@wonderlandengine/react-ui/components';
import {LayoutCell, ResolvedLayout} from '../../../types/LayoutDefinition.ts';
import {colorSwatch} from '../../utils/colorSwatch.ts';

const CELL_SIZE = 26;
const CELL_GAP = 4;
const BLOCKED_SIZE = 12;

/** Centered rows of 4 to 7 dots reproduce the hex grid, seen from the player's seat. */
export const LayoutThumbnail = ({layout}: {layout: ResolvedLayout}) => {
    const rows = new Map<number, LayoutCell[]>();
    for (const cell of layout.cells) {
        rows.set(cell.r, [...(rows.get(cell.r) ?? []), cell]);
    }
    return (
        <Column gap={0} alignItems={Align.Center}>
            {[...rows].map(([r, cells]) => (
                <Row key={r} gap={CELL_GAP}>
                    {cells.map((cell) => {
                        // Blocked cells differ in size as well as color, so the shape reads without hue.
                        const size = cell.blocked ? BLOCKED_SIZE : CELL_SIZE;
                        return (
                            <Panel
                                key={`${layout.definition.id}:${cell.q}`}
                                width={size}
                                height={size}
                                margin={(CELL_SIZE - size) / 2}
                                rounding={size / 2}
                                resolution={3}
                                backgroundColor={cell.blocked ? colorSwatch.DisabledButton : layout.definition.accent}
                                justifyContent={Justify.Center}
                            />
                        );
                    })}
                </Row>
            ))}
        </Column>
    );
};
