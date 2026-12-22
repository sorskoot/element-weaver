import {useCallback, useMemo, useState} from 'react';
import {analyzeLayout} from '../../../services/LayoutService.ts';
import {LayoutAnalysis, LayoutCell} from '../../../types/LayoutDefinition.ts';
import {useLayoutService} from '../../GameServicesProvider.tsx';

function getHint({hasStartingMove, isolated}: LayoutAnalysis): string {
    if (!hasStartingMove) {
        return 'Leave two open spaces side by side for a first move.';
    }
    if (isolated.length) {
        const spaces = isolated.length === 1 ? '1 space' : `${isolated.length} spaces`;
        return `${spaces} marked ! can never be filled.`;
    }
    return 'Select a space to add or remove a stone.';
}

type Question = 'merge' | 'delete';

function getQuestion(question: Question, name: string, duplicateName?: string): {text: string; confirm: string} {
    return question === 'merge'
        ? {text: `Keep ${duplicateName} and remove ${name}?`, confirm: 'Merge'}
        : {text: `Delete ${name}?`, confirm: 'Delete'};
}

/** Edits a copy of the selected layout. A built-in layout serves as the starting point for a new one. */
export function useLayoutEditorViewModel(onClose: () => void) {
    const layouts = useLayoutService();
    const [source] = useState(() => layouts.selectedLayout.value);
    const [cells, setCells] = useState<readonly LayoutCell[]>(source.cells);
    const analysis = useMemo(() => analyzeLayout(cells), [cells]);
    const editedId = source.definition.custom ? source.definition.id : undefined;

    /** Set while the player is asked to confirm something that removes a layout. */
    const [question, setQuestion] = useState<Question>();

    const toggleCell = useCallback((target: LayoutCell) => {
        setCells((current) =>
            current.map((cell) =>
                cell.q === target.q && cell.r === target.r ? {...cell, blocked: !cell.blocked} : cell
            )
        );
    }, []);
    const clear = useCallback(() => setCells((current) => current.map((cell) => ({...cell, blocked: false}))), []);
    const duplicate = useMemo(() => layouts.findDuplicate(cells, editedId), [layouts, cells, editedId]);
    const commit = useCallback(() => {
        layouts.saveCustom(cells, editedId);
        onClose();
    }, [layouts, cells, editedId, onClose]);
    const save = useCallback(() => {
        if (editedId && duplicate) {
            setQuestion('merge');
        } else {
            commit();
        }
    }, [editedId, duplicate, commit]);
    const askRemove = useCallback(() => setQuestion('delete'), []);
    const confirm = useCallback(() => {
        if (question === 'merge') {
            commit();
        } else if (editedId) {
            layouts.deleteCustom(editedId);
            onClose();
        }
    }, [question, commit, layouts, editedId, onClose]);
    const back = useCallback(() => setQuestion(undefined), []);

    return {
        title: editedId ? `Edit ${source.definition.name}` : 'New layout',
        cells,
        isolated: new Set(analysis.isolated),
        playableCount: analysis.playableCount,
        hint: duplicate ? `This is the same as ${duplicate.definition.name}.` : getHint(analysis),
        question: question && getQuestion(question, source.definition.name, duplicate?.definition.name),
        canSave: analysis.hasStartingMove,
        canDelete: !!editedId,
        toggleCell,
        clear,
        save,
        askRemove,
        confirm,
        back,
    };
}
