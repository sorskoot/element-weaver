import {formatNumber} from '@sorskoot/wonderland-components';
import {Column, Panel, Text} from '@wonderlandengine/react-ui/components';
import {Align, Justify} from '@wonderlandengine/react-ui';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {useMenuViewModel} from './useMenuViewModel.ts';

const MenuButton = ({label, onClick}: {label: string; onClick: () => void}) => (
    <Panel
        onClick={onClick}
        height={80}
        width={160}
        rounding={1}
        backgroundColor={colorSwatch.MainButton}
        justifyContent={Justify.Center}
        alignItems={Align.Center}
    >
        <Text fontSize={20} text={label} />
    </Panel>
);

export const MainMenu = () => {
    const vm = useMenuViewModel();

    return (
        <Column gap={10} width="100%" height="100%" justifyContent={Justify.Center} alignItems={Align.Center}>
            <Text fontSize={32} color={colorSwatch.Text} text={vm.gameOver ? 'Game over' : '-=[ Element Weaver ]=-'} />
            {vm.gameOver && (
                <Text fontSize={24} color={colorSwatch.Text} text={`Cozy Grove - Score: ${formatNumber(vm.score)}`} />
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
        </Column>
    );
};
