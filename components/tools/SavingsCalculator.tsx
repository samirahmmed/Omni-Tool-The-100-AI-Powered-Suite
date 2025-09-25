import React, { useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons, Charts, Button } from './common';

const InputField: React.FC<{ label: string, state: string, setState: (v: string) => void, undo: () => void, redo: () => void, canUndo: boolean, canRedo: boolean }> = ({ label, state, setState, undo, redo, canUndo, canRedo }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
             <input type="number" value={state} onChange={e => setState(e.target.value)} className="w-full bg-transparent py-2 px-3 text-white focus:outline-none" />
            <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
        </div>
    </div>
);


export const SavingsCalculator: React.FC = () => {
    const { state: goal, setState: setGoal, undo: uG, redo: rG, canUndo: cuG, canRedo: crG } = useUndoableState('10000');
    const { state: monthly, setState: setMonthly, undo: uM, redo: rM, canUndo: cuM, canRedo: crM } = useUndoableState('500');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const { months, chartData } = useMemo(() => {
        const g = parseFloat(goal);
        const m = parseFloat(monthly);
        if (g <= 0 || m <= 0 || isNaN(g) || isNaN(m)) return { months: 0, chartData: [] };
        
        const numMonths = Math.ceil(g / m);
        const data = Array.from({ length: numMonths + 1 }, (_, i) => ({ x: i, y: Math.min(i * m, g) }));
        return { months: numMonths, chartData: data };

    }, [goal, monthly]);

    const handleSave = () => {
        if (tool && months > 0) {
            const content = `Savings Goal: ${parseFloat(goal).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}\nMonthly Contribution: ${parseFloat(monthly).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}\nTime to Goal: ${months} months`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="Savings Goal ($)" state={goal} setState={setGoal} undo={uG} redo={rG} canUndo={cuG} canRedo={crG} />
                <InputField label="Monthly Contribution ($)" state={monthly} setState={setMonthly} undo={uM} redo={rM} canUndo={cuM} canRedo={crM} />
            </div>
             <div key={months} className="animate-fade-in-up bg-black/30 p-4 rounded-lg border-2 neon-border text-center">
                <h4 className="text-gray-400">Time to reach goal</h4>
                <p className="text-4xl font-roboto-mono neon-text">{months} months</p>
                <p>or about {(months / 12).toFixed(1)} years</p>
                 <Button onClick={handleSave} className="!w-auto text-sm !py-1 px-4 mt-4 !bg-white/10 !text-white hover:!bg-white/20">Save Plan</Button>
            </div>
            <div>
                <h3 className="text-lg font-semibold mb-2">Progress Towards Goal</h3>
                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                     <Charts.LineChart data={chartData} color="var(--primary-color)" />
                </div>
            </div>
        </div>
    );
};