
import React, { useState, useMemo } from 'react';
import { Input } from './common';

const ResultDisplay: React.FC<{ label: string; value: string; isTotal?: boolean }> = ({ label, value, isTotal = false }) => (
    <div className={`flex justify-between items-center ${isTotal ? 'pt-4 mt-4 border-t border-white/20' : ''}`}>
        <span className={`text-gray-300 ${isTotal ? 'text-lg' : ''}`}>{label}</span>
        <span className={`font-roboto-mono neon-text ${isTotal ? 'text-4xl' : 'text-2xl'}`}>{value}</span>
    </div>
);

export const InvestmentCalculator: React.FC = () => {
    const [initial, setInitial] = useState('1000');
    const [monthly, setMonthly] = useState('100');
    const [rate, setRate] = useState('7');
    const [term, setTerm] = useState('10');

    const { finalAmount, totalContribution, totalInterest } = useMemo(() => {
        const P = parseFloat(initial);
        const PMT = parseFloat(monthly);
        const r = parseFloat(rate) / 100 / 12;
        const n = parseFloat(term) * 12;
        
        if (isNaN(P) || isNaN(PMT) || isNaN(r) || isNaN(n)) {
            return { finalAmount: 0, totalContribution: 0, totalInterest: 0 };
        }

        const futureValue = P * Math.pow(1 + r, n) + PMT * ( (Math.pow(1 + r, n) - 1) / r );
        const totalCont = P + (PMT * n);
        const totalInt = futureValue - totalCont;

        return { finalAmount: futureValue, totalContribution: totalCont, totalInterest: totalInt };

    }, [initial, monthly, rate, term]);

    const formatCurrency = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <Input type="number" value={initial} onChange={e => setInitial(e.target.value)} placeholder="Initial Investment ($)" />
                <Input type="number" value={monthly} onChange={e => setMonthly(e.target.value)} placeholder="Monthly Contribution ($)" />
                <Input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="Est. Annual Return (%)" />
                <Input type="number" value={term} onChange={e => setTerm(e.target.value)} placeholder="Investment Period (Years)" />
            </div>
             <div className="bg-black/30 p-6 rounded-lg border-2 neon-border flex flex-col justify-center space-y-4">
                <ResultDisplay label="Total Contribution" value={formatCurrency(totalContribution)} />
                <ResultDisplay label="Total Interest" value={formatCurrency(totalInterest)} />
                <ResultDisplay label="Future Value" value={formatCurrency(finalAmount)} isTotal />
            </div>
        </div>
    );
};
