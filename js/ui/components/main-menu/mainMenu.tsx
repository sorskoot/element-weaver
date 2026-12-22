import type {ReactNode} from 'react';
import {formatNumber} from '@sorskoot/wonderland-components';
import {Column, Panel, Row, Text} from '@wonderlandengine/react-ui/components';
import {Align, Justify} from '@wonderlandengine/react-ui';
import {colorSwatch} from '../../utils/colorSwatch.ts';
import {LayoutEditor} from '../layout-editor/layoutEditor.tsx';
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
                text={
                    definition.difficulty === undefined
                        ? `Your layout - ${playableCount} spaces`
                        : `Difficulty ${definition.difficulty} of 5 - ${playableCount} spaces`
                }
            />
            <Text
                fontSize={18}
                color={colorSwatch.Text}
                text={vm.personalBest === undefined ? 'No score yet' : `Personal best: ${formatNumber(vm.personalBest)}`}
            />
        </Column>
    );
};

const HomeButtons = ({vm}: {vm: ReturnType<typeof useMenuViewModel>}) => (
    <>
        {vm.savedRun && (
            <>
                <MenuButton label="Continue" width={412} onClick={vm.continueRun} />
                <Text
                    fontSize={18}
                    color={colorSwatch.Text}
                    text={`${vm.savedRun.name} - Score: ${formatNumber(vm.savedRun.score)}`}
                />
            </>
        )}
        <Row gap={12}>
            <MenuButton label="Play" width={200} onClick={vm.play} />
            <MenuButton label="Play daily" width={200} onClick={vm.playDaily} />
        </Row>
        <Text
            fontSize={18}
            color={colorSwatch.Text}
            text={`${vm.daily.name}${vm.dailyBest === undefined ? '' : ` - Best: ${formatNumber(vm.dailyBest)}`}`}
        />
        <Row gap={12}>
            <MenuButton label="How to play" width={150} height={60} onClick={vm.guide} />
            {vm.canEdit && (
                <MenuButton
                    label={vm.layout.definition.custom ? 'Edit layout' : 'New layout'}
                    width={150}
                    height={60}
                    onClick={vm.openEditor}
                />
            )}
            <MenuButton label="Settings" width={150} height={60} onClick={vm.openSettings} />
        </Row>
        {vm.savedRun && (
            <Text fontSize={16} color={colorSwatch.Text} text="A new game replaces this one after its first move." />
        )}
        {!vm.allSaved && (
            <Text fontSize={16} color={colorSwatch.Text} text="Storage is unavailable. Changes last until you leave." />
        )}
    </>
);

export const Card = ({children}: {children: ReactNode}) => (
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

    if (vm.screen === 'settings') {
        return (
            <Card>
                <Text fontSize={32} color={colorSwatch.Text} text="Settings" />
                <SettingsPanel />
                <MenuButton label="Done" onClick={vm.showHome} />
            </Card>
        );
    }
    if (vm.screen === 'editor') {
        return (
            <Card>
                <LayoutEditor onClose={vm.showHome} />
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
                        text={`${vm.runName} - Score: ${formatNumber(vm.score)}`}
                    />
                    {vm.lastRun && <Leaderboard run={vm.lastRun} />}
                </>
            ) : (
                <LayoutPicker vm={vm} />
            )}
            {vm.tileStatus === 'ready' ? (
                vm.gameOver ? (
                    <Row gap={16}>
                        <MenuButton label="Replay" onClick={vm.replay} />
                        <MenuButton label="Menu" onClick={vm.menu} />
                    </Row>
                ) : (
                    <HomeButtons vm={vm} />
                )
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
