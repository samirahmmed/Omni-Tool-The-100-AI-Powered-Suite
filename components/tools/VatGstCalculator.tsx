
import React, { useState, useMemo } from 'react';
import { Input } from './common';

const ResultDisplay: React.FC<{ label: string; value: string; }> = ({ label, value }) => (
    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/10">
        <span className="text-gray-300">{label}</span>
        <span className="font-roboto-mono text-white text-right text-lg">{value}</span>
    </div>
);

export const VatGstCalculator: React.FC = () => {
    const [amount, setAmount] = useState('100');
    const [rate, setRate] = useState('20');
    
    const { taxAmount, totalAmount } = useMemo(() => {
        const base = parseFloat(amount);
        const taxRate = parseFloat(rate);
        if (isNaN(base) || isNaN(taxRate)) return { taxAmount: 0, totalAmount: 0 };
        
        const tax = base * (taxRate / 100);
        return { taxAmount: tax, totalAmount: base + tax };
    }, [amount, rate]);

    const formatCurrency = (num: number) => num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    
    return (
        <div className="space-y-4">
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount (before tax)" />
            <Input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="VAT/GST Rate (%)" />
            <div className="space-y-2">
                <ResultDisplay label="VAT/GST Amount" value={formatCurrency(taxAmount)} />
                <ResultDisplay label="Total Amount" value={formatCurrency(totalAmount)} />
            </div>
        </div>
    );
};
