import type {ReactNode} from 'react';
import {formatNumber} from '@sorskoot/wonderland-components';
import {Column, Panel, Row, Text} from '@wonderlandengine/react-ui/components';
import {Align, Justify} from '@wonderlandengine/react-ui';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {MenuButton} from '../menuButton.tsx';
import {LayoutThumbnail} from './layoutThumbnail.tsx';
import {Leaderboard} from './leaderboard.tsx';
import {SettingsPanel} from './settingsPanel.tsx';
import {useMenuViewModel} from './useMenuViewModel.ts';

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
            <Text
                fontSize={18}
                color={colorSwatch.Text}
                text={vm.personalBest === undefined ? 'No score yet' : `Personal best: ${formatNumber(vm.personalBest)}`}
            />
        </Column>
    );
};

const Card = ({children}: {children: ReactNode}) => (
    <Panel
        backgroundColor={colorSwatch.Card}
        rounding={24}
        padding={32}
        gap={14}
        minWidth={480}
        justifyContent={Justify.Center}
        alignItems={Align.Center}
    >
        {children}
    </Panel>
);

export const MainMenu = () => {
    const vm = useMenuViewModel();

    if (vm.settingsOpen) {
        return (
            <Card>
                <Text fontSize={32} color={colorSwatch.Text} text="Settings" />
                <SettingsPanel />
                <MenuButton label="Done" onClick={vm.toggleSettings} />
            </Card>
        );
    }

    return (
        <Card>
            <Text fontSize={32} color={colorSwatch.Text} text={vm.gameOver ? 'Game over' : '-=[ Element Weaver ]=-'} />
            {vm.gameOver ? (
                <>
                    <Text
                        fontSize={24}
                        color={colorSwatch.Text}
                        text={`${vm.layout.definition.name} - Score: ${formatNumber(vm.score)}`}
                    />
                    {vm.lastRun && <Leaderboard run={vm.lastRun} />}
                </>
            ) : (
                <LayoutPicker vm={vm} />
            )}
            {vm.tileStatus === 'ready' ? (
                <Row gap={16}>
                    {!vm.gameOver && <MenuButton label="How to play" onClick={vm.guide} />}
                    <MenuButton label={vm.gameOver ? 'Replay' : 'Play'} onClick={vm.play} />
                    {vm.gameOver ? (
                        <MenuButton label="Menu" onClick={vm.menu} />
                    ) : (
                        <MenuButton label="Settings" onClick={vm.toggleSettings} />
                    )}
                </Row>
            ) : (
                <Text
                    fontSize={20}
                    color={colorSwatch.Text}
                    text={vm.tileStatus === 'failed' ? 'Tiles could not load. Reload to retry.' : 'Loading tiles...'}
                />
            )}
        </Card>
    );
};
