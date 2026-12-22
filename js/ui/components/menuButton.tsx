import {Align, Justify} from '@wonderlandengine/react-ui';
import {Panel, Text} from '@wonderlandengine/react-ui/components';
import {colorSwatch} from '../utils/colorSwatch.ts';

export interface MenuButtonProps {
    label: string;
    onClick: () => void;
    width?: number;
    height?: number;
    color?: string;
}

export const MenuButton = (props: MenuButtonProps) => (
    <Panel
        onClick={props.onClick}
        height={props.height ?? 80}
        width={props.width ?? 160}
        rounding={1}
        backgroundColor={props.color ?? colorSwatch.MainButton}
        justifyContent={Justify.Center}
        alignItems={Align.Center}
    >
        <Text fontSize={20} text={props.label} />
    </Panel>
);
