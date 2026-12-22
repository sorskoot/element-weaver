import {useCallback} from 'react';
import {InputMode} from '../../../services/InputModeService.ts';
import {useGameFlowService, useInputModeService, useSettingsService} from '../../GameServicesProvider.tsx';
import {useSignalValue} from '../../hooks/useSignalValue.ts';

const PLACE: Record<InputMode, string> = {
    mouse: 'Place: click a space.',
    touch: 'Place: tap a space.',
    controllers: 'Place: point at a space and pull the trigger.',
    hands: 'Place: point at a space and pinch.',
};

function getTurnText(mode: InputMode, leftHanded: boolean): string {
    switch (mode) {
        case 'mouse':
            return 'Turn: scroll or press Space.';
        case 'touch':
            return 'Turn: tap the Next tray.';
        case 'controllers':
            return `Turn: push the ${leftHanded ? 'left' : 'right'} stick sideways.`;
        case 'hands':
            return 'Turn: point at the Next tray and pinch.';
    }
}

export function useGuideViewModel() {
    const flow = useGameFlowService();
    const mode = useSignalValue(useInputModeService().inputMode);
    const {leftHandedRotation} = useSignalValue(useSettingsService().settings);
    const play = useCallback(() => flow.startGame(), [flow]);
    const menu = useCallback(() => flow.returnToMenu(), [flow]);
    return {place: PLACE[mode], turn: getTurnText(mode, leftHandedRotation), play, menu};
}
