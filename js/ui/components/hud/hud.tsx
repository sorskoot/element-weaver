import {Column, Text} from '@wonderlandengine/react-ui/components';
import {Align, Justify} from '@wonderlandengine/react-ui';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {useHudViewModel} from './useHudViewModel.ts';
import {formatNumber} from '@sorskoot/wonderland-components';

export const Hud = () => {
    const vm = useHudViewModel();

    return (
        <Column
            gap={10}
            width="100%"
            height="100%"
            padding={60}
            justifyContent={Justify.SpaceBetween}
            alignItems={Align.FlexStart}
        >
            <Column gap={10}>
                <Text color={colorSwatch.Text} fontSize={24} textAlign="left" text={`Score: ${formatNumber(vm.score)}`} />
                <Text
                    color={colorSwatch.Text}
                    fontSize={24}
                    textAlign="left"
                    text={`Multiplier: ${formatNumber(vm.multiplier)}`}
                />
            </Column>
            <Column gap={6}>
                {vm.turnLines.map((line) => (
                    <Text key={line} color={colorSwatch.Text} fontSize={18} textAlign="left" text={line} />
                ))}
            </Column>
        </Column>
    );
};
