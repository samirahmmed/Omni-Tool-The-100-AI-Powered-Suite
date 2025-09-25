import React, { useState, useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons } from './common';

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string, state: string, setState: (v: string) => void, undo: () => void, redo: () => void, canUndo: boolean, canRedo: boolean }> = ({ label, state, setState, undo, redo, canUndo, canRedo, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
            <input {...props} value={state} onChange={e => setState(e.target.value)} type="number" className="w-full bg-transparent py-2 px-3 text-white focus:outline-none"/>
            <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
        </div>
    </div>
);


const ResultDisplay: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-center">
        <span className="text-gray-300">{label}</span>
        <span className="text-2xl font-roboto-mono neon-text">{value}</span>
    </div>
);

export const LoanCalculator: React.FC = () => {
    const { state: principal, setState: setPrincipal, undo: uP, redo: rP, canUndo: cuP, canRedo: crP } = useUndoableState('10000');
    const { state: rate, setState: setRate, undo: uR, redo: rR, canUndo: cuR, canRedo: crR } = useUndoableState('5');
    const { state: term, setState: setTerm, undo: uT, redo: rT, canUndo: cuT, canRedo: crT } = useUndoableState('10');
    const [showSchedule, setShowSchedule] = useState(false);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const { monthlyPayment, totalInterest, totalPayment, schedule } = useMemo(() => {
        const p = parseFloat(principal);
        const annualRate = parseFloat(rate);
        const years = parseFloat(term);
        const amortizationSchedule = [];

        if (isNaN(p) || isNaN(annualRate) || isNaN(years) || p <= 0 || annualRate < 0 || years <= 0) {
            return { monthlyPayment: 0, totalInterest: 0, totalPayment: 0, schedule: [] };
        }

        const monthlyRate = annualRate / 100 / 12;
        const numberOfPayments = years * 12;

        if (monthlyRate === 0) {
            const mp = p / numberOfPayments;
            return { monthlyPayment: mp, totalInterest: 0, totalPayment: p, schedule: [] };
        }

        const mp = p * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
        const tp = mp * numberOfPayments;
        const ti = tp - p;
        
        let balance = p;
        for (let i = 1; i <= numberOfPayments; i++) {
            const interestPayment = balance * monthlyRate;
            const principalPayment = mp - interestPayment;
            balance -= principalPayment;
            amortizationSchedule.push({ month: i, interest: interestPayment, principal: principalPayment, balance });
        }

        return { monthlyPayment: mp, totalInterest: ti, totalPayment: tp, schedule: amortizationSchedule };
    }, [principal, rate, term]);

    const formatCurrency = (amount: number) => {
        return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    }

    const handleSave = () => {
        if (tool) {
            const content = `Loan Summary:\n- Monthly Payment: ${formatCurrency(monthlyPayment)}\n- Total Interest: ${formatCurrency(totalInterest)}\n- Total Paid: ${formatCurrency(totalPayment)}`;
            saveItem(tool.id, content);
        }
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <InputField label="Loan Amount ($)" state={principal} setState={setPrincipal} undo={uP} redo={rP} canUndo={cuP} canRedo={crP} placeholder="e.g. 10000" />
                    <InputField label="Annual Interest Rate (%)" state={rate} setState={setRate} undo={uR} redo={rR} canUndo={cuR} canRedo={crR} placeholder="e.g. 5" />
                    <InputField label="Loan Term (Years)" state={term} setState={setTerm} undo={uT} redo={rT} canUndo={cuT} canRedo={crT} placeholder="e.g. 10" />
                </div>
                
                <div className="bg-black/30 p-6 rounded-lg border-2 neon-border flex flex-col justify-center space-y-4 animate-fade-in-up">
                    <ResultDisplay label="Monthly Payment" value={formatCurrency(monthlyPayment)} />
                    <ResultDisplay label="Total Interest Paid" value={formatCurrency(totalInterest)} />
                    <div className="pt-4 mt-4 border-t border-white/20">
                         <ResultDisplay label="Total Payment" value={formatCurrency(totalPayment)} />
                    </div>
                </div>
            </div>
             <div className="flex gap-4">
                <button onClick={() => setShowSchedule(!showSchedule)} className="w-full bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-colors">
                    {showSchedule ? 'Hide' : 'Show'} Amortization Schedule
                </button>
                 <button onClick={handleSave} className="w-full bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-colors">Save Summary</button>
            </div>
             {showSchedule && (
                <div className="h-64 overflow-y-auto border neon-border rounded-lg">
                    <table className="w-full text-sm text-left">
                        <thead className="sticky top-0 bg-[var(--bg-color)]/80 backdrop-blur-sm"><tr>
                            <th className="p-2">Month</th><th className="p-2">Interest</th><th className="p-2">Principal</th><th className="p-2">Balance</th>
                        </tr></thead>
                        <tbody>{schedule.map(s => <tr key={s.month} className="hover:bg-white/5">
                            <td className="p-2">{s.month}</td><td className="p-2">{formatCurrency(s.interest)}</td><td className="p-2">{formatCurrency(s.principal)}</td><td className="p-2">{formatCurrency(s.balance)}</td>
                        </tr>)}</tbody>
                    </table>
                </div>
            )}
        </div>
    );
};