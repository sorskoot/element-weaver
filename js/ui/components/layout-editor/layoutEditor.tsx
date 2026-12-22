import {Align, Justify} from '@wonderlandengine/react-ui';
import {Column, Panel, Row, Text} from '@wonderlandengine/react-ui/components';
import {LayoutCell} from '../../../types/LayoutDefinition.ts';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {MenuButton} from '../menuButton.tsx';
import {useLayoutEditorViewModel} from './useLayoutEditorViewModel.ts';

const CELL_SIZE = 60;
const CELL_GAP = 6;
const STONE_SIZE = 32;

interface EditorCellProps {
    blocked: boolean;
    isolated: boolean;
    onClick: () => void;
}

/** The whole cell stays selectable; a stone is a smaller, darker disc inside it. */
const EditorCell = ({blocked, isolated, onClick}: EditorCellProps) => (
    <Panel
        onClick={onClick}
        width={CELL_SIZE}
        height={CELL_SIZE}
        rounding={CELL_SIZE / 2}
        resolution={4}
        backgroundColor={isolated ? colorSwatch.Warning : colorSwatch.EditorSpace}
        justifyContent={Justify.Center}
        alignItems={Align.Center}
    >
        {blocked && (
            <Panel
                width={STONE_SIZE}
                height={STONE_SIZE}
                rounding={STONE_SIZE / 2}
                resolution={4}
                backgroundColor={colorSwatch.DisabledButton}
            />
        )}
        {isolated && <Text fontSize={28} color={colorSwatch.Text} text="!" />}
    </Panel>
);

export const LayoutEditor = ({onClose}: {onClose: () => void}) => {
    const vm = useLayoutEditorViewModel(onClose);
    const rows = new Map<number, LayoutCell[]>();
    for (const cell of vm.cells) {
        rows.set(cell.r, [...(rows.get(cell.r) ?? []), cell]);
    }
    return (
        <>
            <Text fontSize={28} color={colorSwatch.Text} text={`${vm.title} - ${vm.playableCount} spaces`} />
            <Column gap={0} alignItems={Align.Center}>
                {[...rows].map(([r, cells]) => (
                    <Row key={r} gap={CELL_GAP}>
                        {cells.map((cell) => (
                            <EditorCell
                                key={cell.q}
                                blocked={cell.blocked}
                                isolated={vm.isolated.has(cell)}
                                onClick={() => !vm.question && vm.toggleCell(cell)}
                            />
                        ))}
                    </Row>
                ))}
            </Column>
            <Text fontSize={20} color={colorSwatch.Text} text={vm.question?.text ?? vm.hint} />
            {vm.question ? (
                <Row key="question" gap={12}>
                    <MenuButton label="Back" width={120} onClick={vm.back} />
                    <MenuButton label={vm.question.confirm} width={120} onClick={vm.confirm} />
                </Row>
            ) : (
                <Row key="actions" gap={12}>
                    <MenuButton
                        label="Save"
                        width={120}
                        color={vm.canSave ? colorSwatch.MainButton : colorSwatch.DisabledButton}
                        onClick={() => vm.canSave && vm.save()}
                    />
                    <MenuButton label="Clear" width={120} onClick={vm.clear} />
                    {vm.canDelete && <MenuButton label="Delete" width={120} onClick={vm.askRemove} />}
                    <MenuButton label="Cancel" width={120} onClick={onClose} />
                </Row>
            )}
        </>
    );
};
