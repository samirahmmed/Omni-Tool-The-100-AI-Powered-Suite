import React, { useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons } from './common';

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string, state: string, setState: (v: string) => void, undo: () => void, redo: () => void, canUndo: boolean, canRedo: boolean }> = ({ label, state, setState, undo, redo, canUndo, canRedo, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
             <input
                {...props}
                value={state}
                onChange={(e) => setState(e.target.value)}
                type="number"
                className="w-full bg-transparent py-2 px-3 text-white focus:outline-none"
            />
            <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
        </div>
    </div>
);

export const TipCalculator: React.FC = () => {
    const { state: bill, setState: setBill, undo: undoBill, redo: redoBill, canUndo: canUndoBill, canRedo: canRedoBill } = useUndoableState('100');
    const { state: tipPercent, setState: setTipPercent, undo: undoTip, redo: redoTip, canUndo: canUndoTip, canRedo: canRedoTip } = useUndoableState('15');
    const { state: people, setState: setPeople, undo: undoPeople, redo: redoPeople, canUndo: canUndoPeople, canRedo: canRedoPeople } = useUndoableState('1');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    
    const tipOptions = [10, 15, 20, 25];

    const { tipAmount, total, perPerson } = useMemo(() => {
        const billAmount = parseFloat(bill);
        const tip = parseFloat(tipPercent);
        const numPeople = parseInt(people, 10);
        
        if (isNaN(billAmount) || isNaN(tip) || isNaN(numPeople) || numPeople < 1 || billAmount <= 0) {
            return { tipAmount: 0, total: 0, perPerson: 0 };
        }
        
        const tipValue = billAmount * (tip / 100);
        const totalValue = billAmount + tipValue;
        const perPersonValue = totalValue / numPeople;
        
        return { tipAmount: tipValue, total: totalValue, perPerson: perPersonValue };
    }, [bill, tipPercent, people]);
    
    const formatCurrency = (amount: number) => {
        return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    }
    
    const handleSave = () => {
        if(tool) {
            const content = `Bill: ${formatCurrency(parseFloat(bill))}\nTip: ${formatCurrency(tipAmount)} (${tipPercent}%)\nTotal: ${formatCurrency(total)}\nPer Person: ${formatCurrency(perPerson)} for ${people} people.`;
            saveItem(tool.id, content);
        }
    }

    const handleClear = () => {
        setBill('0');
        setTipPercent('15');
        setPeople('1');
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <InputField label="Bill Amount" state={bill} setState={setBill} undo={undoBill} redo={redoBill} canUndo={canUndoBill} canRedo={canRedoBill} placeholder="0.00" />
                
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Select Tip %</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                        {tipOptions.map(p => (
                             <button key={p} onClick={() => setTipPercent(String(p))} className={`py-2 rounded-lg text-lg font-bold transition-colors ${tipPercent === String(p) ? 'bg-[var(--primary-color)] text-black' : 'bg-white/10 text-white'}`}>
                                {p}%
                            </button>
                        ))}
                    </div>
                </div>
                
                <InputField label="Custom Tip %" state={tipPercent} setState={setTipPercent} undo={undoTip} redo={redoTip} canUndo={canUndoTip} canRedo={canRedoTip} />
                <InputField label="Number of People" state={people} setState={setPeople} undo={undoPeople} redo={redoPeople} canUndo={canUndoPeople} canRedo={canRedoPeople} min="1" step="1" />
                 <button onClick={handleClear} className="w-full bg-red-800/50 text-red-300 font-bold py-2 px-6 rounded-lg hover:bg-red-700/50 transition-colors">Clear</button>
            </div>
            
            <div className="bg-black/30 p-6 rounded-lg border-2 neon-border flex flex-col justify-between animate-fade-in-up">
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-300">Tip Amount</span>
                        <span className="text-2xl font-roboto-mono neon-text">{formatCurrency(tipAmount)}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <span className="text-gray-300">Total</span>
                        <span className="text-2xl font-roboto-mono neon-text">{formatCurrency(total)}</span>
                    </div>
                </div>
                <div className="mt-6 pt-6 border-t border-white/20">
                     <div className="flex justify-between items-center">
                        <span className="text-gray-300 text-lg">Total Per Person</span>
                        <span className="text-4xl font-roboto-mono neon-text">{formatCurrency(perPerson)}</span>
                    </div>
                </div>
                 <button onClick={handleSave} className="w-full bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-colors mt-6">Save Result</button>
            </div>
        </div>
    );
};