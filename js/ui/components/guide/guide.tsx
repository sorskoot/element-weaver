import {Align, Justify} from '@wonderlandengine/react-ui';
import {Column, Panel, Row, Text} from '@wonderlandengine/react-ui/components';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {MenuButton} from '../menuButton.tsx';
import {useGuideViewModel} from './useGuideViewModel.ts';

export const Guide = () => {
    const vm = useGuideViewModel();
    const lines = [
        'Connect 3 or more matching tiles to clear them.',
        'The raised leaf would complete a group of 3.',
        vm.place,
        vm.turn,
    ];
    return (
        // The card stays low so the example on the board remains visible above it.
        <Column width="100%" height="100%" padding={150} justifyContent={Justify.FlexEnd} alignItems={Align.Center}>
            <Panel
                backgroundColor={colorSwatch.Card}
                rounding={24}
                padding={28}
                gap={12}
                minWidth={520}
                justifyContent={Justify.Center}
                alignItems={Align.Center}
            >
                <Text fontSize={30} color={colorSwatch.Text} text="How to play" />
                {lines.map((line) => (
                    <Text key={line} fontSize={20} color={colorSwatch.Text} text={line} />
                ))}
                <Row gap={16}>
                    <MenuButton label="Play" onClick={vm.play} />
                    <MenuButton label="Menu" onClick={vm.menu} />
                </Row>
            </Panel>
        </Column>
    );
};
