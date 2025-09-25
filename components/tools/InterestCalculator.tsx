import React, { useState, useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons, Charts } from './common';

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string, state: string, setState: (v: string) => void, undo: () => void, redo: () => void, canUndo: boolean, canRedo: boolean }> = ({ label, state, setState, undo, redo, canUndo, canRedo, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
            <input {...props} value={state} onChange={e => setState(e.target.value)} type="number" className="w-full bg-transparent py-2 px-3 text-white focus:outline-none"/>
            <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
        </div>
    </div>
);


const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: {value: string, label: string}[] }> = ({ label, options, ...props }) => (
    <div>
         <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select {...props} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
);

export const InterestCalculator: React.FC = () => {
    const { state: principal, setState: setPrincipal, undo: uP, redo: rP, canUndo: cuP, canRedo: crP } = useUndoableState('1000');
    const { state: rate, setState: setRate, undo: uR, redo: rR, canUndo: cuR, canRedo: crR } = useUndoableState('5');
    const { state: term, setState: setTerm, undo: uT, redo: rT, canUndo: cuT, canRedo: crT } = useUndoableState('10');
    const [type, setType] = useState<'simple' | 'compound'>('compound');
    const [compoundFrequency, setCompoundFrequency] = useState('12'); // Monthly
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const { totalInterest, finalAmount, chartData } = useMemo(() => {
        const p = parseFloat(principal);
        const r = parseFloat(rate) / 100;
        const t = parseFloat(term);
        const data = [{x: 0, y: p}];

        if (isNaN(p) || isNaN(r) || isNaN(t) || p < 0 || r < 0 || t < 0) {
            return { totalInterest: 0, finalAmount: 0, chartData: [] };
        }

        if (type === 'simple') {
            const interest = p * r * t;
            for(let i = 1; i <= t; i++) data.push({x: i, y: p + (p * r * i)});
            return { totalInterest: interest, finalAmount: p + interest, chartData: data };
        } else {
            const n = parseInt(compoundFrequency, 10);
            for(let i = 1; i <= t; i++) data.push({x: i, y: p * Math.pow((1 + r / n), n * i)});
            const amount = p * Math.pow((1 + r / n), n * t);
            return { totalInterest: amount - p, finalAmount: amount, chartData: data };
        }

    }, [principal, rate, term, type, compoundFrequency]);

    const formatCurrency = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    
    const handleSave = () => {
        if(tool) {
            const content = `Interest Calculation:\n- Principal: ${formatCurrency(parseFloat(principal))}\n- Final Amount: ${formatCurrency(finalAmount)}\n- Total Interest: ${formatCurrency(totalInterest)}`;
            saveItem(tool.id, content);
        }
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                        <button onClick={() => setType('simple')} className={`w-full py-1 rounded-md transition-colors ${type === 'simple' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Simple</button>
                        <button onClick={() => setType('compound')} className={`w-full py-1 rounded-md transition-colors ${type === 'compound' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Compound</button>
                    </div>
                    <InputField label="Principal Amount ($)" state={principal} setState={setPrincipal} undo={uP} redo={rP} canUndo={cuP} canRedo={crP} />
                    <InputField label="Annual Interest Rate (%)" state={rate} setState={setRate} undo={uR} redo={rR} canUndo={cuR} canRedo={crR} />
                    <InputField label="Time Period (Years)" state={term} setState={setTerm} undo={uT} redo={rT} canUndo={cuT} canRedo={crT} />
                    {type === 'compound' && (
                        <SelectInput 
                            label="Compound Frequency"
                            value={compoundFrequency}
                            onChange={e => setCompoundFrequency(e.target.value)}
                            options={[
                                { value: '1', label: 'Annually' },
                                { value: '2', label: 'Semi-Annually' },
                                { value: '4', label: 'Quarterly' },
                                { value: '12', label: 'Monthly' },
                                { value: '365', label: 'Daily' },
                            ]}
                        />
                    )}
                </div>
                <div className="bg-black/30 p-6 rounded-lg border-2 neon-border flex flex-col justify-center space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-300">Principal</span>
                        <span className="text-2xl font-roboto-mono text-white">{formatCurrency(parseFloat(principal) || 0)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-300">Total Interest</span>
                        <span className="text-2xl font-roboto-mono neon-text">{formatCurrency(totalInterest)}</span>
                    </div>
                    <div className="pt-4 mt-4 border-t border-white/20">
                         <div className="flex justify-between items-center">
                            <span className="text-lg text-gray-300">Final Amount</span>
                            <span className="text-4xl font-roboto-mono neon-text">{formatCurrency(finalAmount)}</span>
                        </div>
                    </div>
                     <button onClick={handleSave} className="w-full bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-colors mt-4">Save Result</button>
                </div>
            </div>
            <div>
                <h3 className="text-lg font-semibold mb-2">Projected Growth (by year)</h3>
                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                     <Charts.LineChart data={chartData} color="var(--primary-color)" />
                </div>
            </div>
        </div>
    );
};