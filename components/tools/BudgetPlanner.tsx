import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { BudgetItem } from '../../types';
import { Button, Input } from './common';
import { Icons } from '../Icons';

export const BudgetPlanner: React.FC = () => {
    const [items, setItems] = useLocalStorage<BudgetItem[]>('omnitool-budget', []);
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');
    
    const addItem = (type: 'income' | 'expense') => {
        if (!desc || !amount) return;
        // FIX: Add the required `categoryId` property to the new BudgetItem.
        // A default value of 1 is used as there is no category management UI.
        setItems([...items, { id: Date.now(), type, description: desc, amount: parseFloat(amount), categoryId: 1 }]);
        setDesc(''); setAmount('');
    };

    const deleteItem = (id: number) => {
        setItems(items.filter(item => item.id !== id));
    };
    
    const { income, expenses, balance } = useMemo(() => {
        const inc = items.filter(i => i.type === 'income').reduce((sum, i) => sum + i.amount, 0);
        const exp = items.filter(i => i.type === 'expense').reduce((sum, i) => sum + i.amount, 0);
        return { income: inc, expenses: exp, balance: inc - exp };
    }, [items]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-green-800/50 p-2 rounded-lg"><h4>Income: ${income.toFixed(2)}</h4></div>
                <div className="bg-red-800/50 p-2 rounded-lg"><h4>Expenses: ${expenses.toFixed(2)}</h4></div>
                <div className="bg-blue-800/50 p-2 rounded-lg"><h4>Balance: ${balance.toFixed(2)}</h4></div>
            </div>
            <div className="flex gap-2">
                <Input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description" />
                <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" />
            </div>
             <div className="flex gap-2">
                <Button onClick={() => addItem('income')} className="text-base !bg-green-600">Add Income</Button>
                <Button onClick={() => addItem('expense')} className="text-base !bg-red-600">Add Expense</Button>
            </div>
            <div className="h-48 overflow-y-auto space-y-2 pr-2">
                {items.map(item => (
                    <div key={item.id} className={`p-2 rounded flex justify-between items-center ${item.type === 'income' ? 'bg-green-900/50' : 'bg-red-900/50'}`}>
                        <span>{item.description}</span>
                        <div className="flex items-center gap-2">
                           <span>${item.amount.toFixed(2)}</span>
                           <button onClick={() => deleteItem(item.id)} className="text-red-400 hover:text-white"><Icons.X className="w-4 h-4" /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};