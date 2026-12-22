import {formatNumber} from '@sorskoot/wonderland-components';
import {Column, Panel, Row, Text} from '@wonderlandengine/react-ui/components';
import {Align, Justify} from '@wonderlandengine/react-ui';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {LayoutThumbnail} from './layoutThumbnail.tsx';
import {useMenuViewModel} from './useMenuViewModel.ts';

const MenuButton = ({label, onClick, width = 160}: {label: string; onClick: () => void; width?: number}) => (
    <Panel
        onClick={onClick}
        height={80}
        width={width}
        rounding={1}
        backgroundColor={colorSwatch.MainButton}
        justifyContent={Justify.Center}
        alignItems={Align.Center}
    >
        <Text fontSize={20} text={label} />
    </Panel>
);

const LayoutPicker = ({vm}: {vm: ReturnType<typeof useMenuViewModel>}) => {
    const {definition, playableCount} = vm.layout;
    return (
        <Column gap={8} alignItems={Align.Center}>
            <Row gap={24} alignItems={Align.Center}>
                <MenuButton label="<" width={80} onClick={vm.previousLayout} />
                <LayoutThumbnail layout={vm.layout} />
                <MenuButton label=">" width={80} onClick={vm.nextLayout} />
            </Row>
            <Text fontSize={26} color={colorSwatch.Text} text={definition.name} />
            <Text
                fontSize={18}
                color={colorSwatch.Text}
                text={`Difficulty ${definition.difficulty} of 5 - ${playableCount} spaces`}
            />
        </Column>
    );
};

export const MainMenu = () => {
    const vm = useMenuViewModel();

    return (
        <Panel
            backgroundColor={colorSwatch.Card}
            rounding={24}
            padding={32}
            gap={14}
            minWidth={480}
            justifyContent={Justify.Center}
            alignItems={Align.Center}
        >
            <Text fontSize={32} color={colorSwatch.Text} text={vm.gameOver ? 'Game over' : '-=[ Element Weaver ]=-'} />
            {vm.gameOver ? (
                <Text
                    fontSize={24}
                    color={colorSwatch.Text}
                    text={`${vm.layout.definition.name} - Score: ${formatNumber(vm.score)}`}
                />
            ) : (
                <LayoutPicker vm={vm} />
            )}
            {vm.tileStatus === 'ready' ? (
                <MenuButton label={vm.gameOver ? 'Replay' : 'Play'} onClick={vm.play} />
            ) : (
                <Text
                    fontSize={20}
                    color={colorSwatch.Text}
                    text={vm.tileStatus === 'failed' ? 'Tiles could not load. Reload to retry.' : 'Loading tiles...'}
                />
            )}
            {vm.gameOver && <MenuButton label="Menu" onClick={vm.menu} />}
        </Panel>
    );
};
