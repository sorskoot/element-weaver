import {formatNumber} from '@sorskoot/wonderland-components';
import {Align, Justify} from '@wonderlandengine/react-ui';
import {Column, Row, Text} from '@wonderlandengine/react-ui/components';
import {RunRecord} from '../../../types/ScoreRecord.ts';
import {colorSwatch} from '../../utils/colorSwatch.ts';

const formatDate = (playedAt: string): string =>
    new Date(playedAt).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'});

function getHeading({isPersonalBest, historyKnown, leaderboard}: RunRecord): string {
    if (!historyKnown) {
        return 'Earlier scores could not be read.';
    }
    return isPersonalBest ? 'New personal best!' : `Personal best: ${formatNumber(leaderboard[0].score)}`;
}

export const Leaderboard = ({run}: {run: RunRecord}) => (
    <Column gap={8} width={360} alignItems={Align.Center}>
        <Text
            fontSize={20}
            color={colorSwatch.Text}
            text={getHeading(run)}
        />
        {run.leaderboard.map((record, index) => {
            const isThisRun = record === run.entry;
            const color = isThisRun ? colorSwatch.MainButtonHover : colorSwatch.Text;
            return (
                <Row key={`${record.playedAt}:${index}`} width="100%" justifyContent={Justify.SpaceBetween}>
                    <Text fontSize={18} color={color} text={`${index + 1}.  ${formatNumber(record.score)}`} />
                    <Text fontSize={18} color={color} text={isThisRun ? 'This game' : formatDate(record.playedAt)} />
                </Row>
            );
        })}
        {!run.saved && (
            <Text fontSize={16} color={colorSwatch.Text} text="This score could not be saved on this device." />
        )}
    </Column>
);
