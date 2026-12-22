import {Align, Justify} from '@wonderlandengine/react-ui';
import {Column, Row, Text} from '@wonderlandengine/react-ui/components';
import {Settings} from '../../../types/Settings.ts';
import {useSettingsService} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {MenuButton} from '../menuButton.tsx';

const OPTIONS: readonly {key: keyof Settings; label: string}[] = [
    {key: 'reducedMotion', label: 'Reduced motion'},
    {key: 'sound', label: 'Sound effects'},
    {key: 'music', label: 'Music'},
    {key: 'ambience', label: 'Garden sounds'},
    {key: 'leftHandedRotation', label: 'VR: turn with left stick'},
    {key: 'standingTable', label: 'VR: standing table height'},
    {key: 'haptics', label: 'VR: vibration'},
];

export const SettingsPanel = () => {
    const service = useSettingsService();
    const settings = useSignalValue(service.settings);
    return (
        <Column gap={8} width={420}>
            {OPTIONS.map(({key, label}) => (
                <Row key={key} width="100%" justifyContent={Justify.SpaceBetween} alignItems={Align.Center}>
                    <Text fontSize={20} color={colorSwatch.Text} text={label} />
                    <MenuButton
                        label={settings[key] ? 'On' : 'Off'}
                        width={90}
                        height={52}
                        color={settings[key] ? colorSwatch.MainButton : colorSwatch.DisabledButton}
                        onClick={() => service.toggle(key)}
                    />
                </Row>
            ))}
        </Column>
    );
};
