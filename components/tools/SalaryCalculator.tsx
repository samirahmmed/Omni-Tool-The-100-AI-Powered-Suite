import React, { useState, useMemo } from 'react';
import { Input } from './common';

const ResultDisplay: React.FC<{ label: string; value: string; }> = ({ label, value }) => (
    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/10">
        <span className="text-gray-300">{label}</span>
        <span className="font-roboto-mono text-white text-right">{value}</span>
    </div>
);

export const SalaryCalculator: React.FC = () => {
    const [annualSalary, setAnnualSalary] = useState('60000');

    // FIX: Explicitly type the return value of `useMemo` to `Record<string, number>`.
    // This ensures TypeScript correctly infers the `value` from `Object.entries` as a number,
    // resolving the type error when calling `formatCurrency`.
    const results = useMemo((): Record<string, number> => {
        const salary = parseFloat(annualSalary);
        if (isNaN(salary) || salary < 0) return {};
        
        return {
            'Monthly': salary / 12,
            'Bi-Weekly': salary / 26,
            'Weekly': salary / 52,
            'Daily': salary / 260, // Assuming 5 workdays a week
            'Hourly': salary / 2080, // Assuming 40 hour weeks
        };
    }, [annualSalary]);
    
    const formatCurrency = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

    return (
        <div className="space-y-4">
            <Input type="number" value={annualSalary} onChange={e => setAnnualSalary(e.target.value)} placeholder="Annual Salary ($)" />
            <div className="space-y-2">
                {Object.entries(results).map(([label, value]) => (
                    // FIX: Cast `value` to `number` as `Object.entries` returns `unknown` for values.
                    <ResultDisplay key={label} label={label} value={formatCurrency(value as number)} />
                ))}
            </div>
        </div>
    );
};