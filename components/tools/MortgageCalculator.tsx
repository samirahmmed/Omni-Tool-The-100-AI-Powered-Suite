
import React, { useState, useMemo } from 'react';
import { Input } from './common';

const ResultDisplay: React.FC<{ label: string; value: string; isTotal?: boolean }> = ({ label, value, isTotal = false }) => (
    <div className={`flex justify-between items-center ${isTotal ? 'pt-4 mt-4 border-t border-white/20' : ''}`}>
        <span className={`text-gray-300 ${isTotal ? 'text-lg' : ''}`}>{label}</span>
        <span className={`font-roboto-mono neon-text ${isTotal ? 'text-4xl' : 'text-2xl'}`}>{value}</span>
    </div>
);

export const MortgageCalculator: React.FC = () => {
    const [homePrice, setHomePrice] = useState('300000');
    const [downPayment, setDownPayment] = useState('60000');
    const [rate, setRate] = useState('6.5');
    const [term, setTerm] = useState('30');
    const [tax, setTax] = useState('3000');
    const [insurance, setInsurance] = useState('1200');

    const monthlyPayment = useMemo(() => {
        const principal = parseFloat(homePrice) - parseFloat(downPayment);
        const monthlyRate = parseFloat(rate) / 100 / 12;
        const numberOfPayments = parseFloat(term) * 12;
        const monthlyTax = parseFloat(tax) / 12;
        const monthlyInsurance = parseFloat(insurance) / 12;

        if (principal <= 0 || monthlyRate <= 0 || numberOfPayments <= 0) return 0;
        
        const P_I = principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
        
        return P_I + monthlyTax + monthlyInsurance;

    }, [homePrice, downPayment, rate, term, tax, insurance]);
    
    const formatCurrency = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <Input type="number" value={homePrice} onChange={e => setHomePrice(e.target.value)} placeholder="Home Price ($)" />
                <Input type="number" value={downPayment} onChange={e => setDownPayment(e.target.value)} placeholder="Down Payment ($)" />
                <Input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="Interest Rate (%)" />
                <Input type="number" value={term} onChange={e => setTerm(e.target.value)} placeholder="Loan Term (Years)" />
                <Input type="number" value={tax} onChange={e => setTax(e.target.value)} placeholder="Property Tax ($/year)" />
                <Input type="number" value={insurance} onChange={e => setInsurance(e.target.value)} placeholder="Home Insurance ($/year)" />
            </div>
            <div className="bg-black/30 p-6 rounded-lg border-2 neon-border flex flex-col justify-center space-y-4 animate-fade-in-up">
                <ResultDisplay label="Principal & Interest" value={formatCurrency(monthlyPayment - (parseFloat(tax)/12) - (parseFloat(insurance)/12) || 0)} />
                 <ResultDisplay label="Taxes & Insurance" value={formatCurrency((parseFloat(tax)/12) + (parseFloat(insurance)/12) || 0)} />
                <ResultDisplay label="Estimated Monthly Payment" value={formatCurrency(monthlyPayment)} isTotal />
            </div>
        </div>
    );
};