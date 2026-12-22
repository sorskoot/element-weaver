import {formatNumber} from '@sorskoot/wonderland-components';
import {Row, Text} from '@wonderlandengine/react-ui/components';
import {useGameFlowService, useSavedRunService, useScoreService} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {Card} from '../main-menu/mainMenu.tsx';
import {MenuButton} from '../menuButton.tsx';

export const PauseMenu = () => {
    const flow = useGameFlowService();
    const score = useSignalValue(useScoreService().score);
    const saved = useSignalValue(useSavedRunService().saved);

    return (
        <Card>
            <Text fontSize={32} color={colorSwatch.Text} text="Paused" />
            <Text fontSize={24} color={colorSwatch.Text} text={`Score: ${formatNumber(score)}`} />
            <MenuButton label="Resume" width={200} onClick={() => flow.resume()} />
            <Row gap={16}>
                <MenuButton label="Restart" onClick={() => flow.restart()} />
                <MenuButton label="Quit" onClick={() => flow.returnToMenu()} />
            </Row>
            <Text fontSize={18} color={colorSwatch.Text} text="Quit keeps this run. Restart does not." />
            {!saved && (
                <Text fontSize={16} color={colorSwatch.Text} text="This run could not be saved on this device." />
            )}
        </Card>
    );
};
