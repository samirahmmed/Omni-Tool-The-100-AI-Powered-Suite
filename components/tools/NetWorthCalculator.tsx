import React, { useState, useMemo } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Button, Input } from './common';
import { Icons } from '../Icons';

interface Item {
    id: number;
    name: string;
    value: number;
}

const ItemList: React.FC<{ title: string; items: Item[]; onAdd: () => void; onUpdate: (id: number, name: string, value: number) => void; onRemove: (id: number) => void; }> = ({ title, items, onAdd, onUpdate, onRemove }) => (
    <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        {items.map(item => (
            <div key={item.id} className="flex gap-2 items-center">
                <Input value={item.name} onChange={e => onUpdate(item.id, e.target.value, item.value)} placeholder="Item name" />
                <Input type="number" value={item.value} onChange={e => onUpdate(item.id, item.name, Number(e.target.value))} placeholder="Value" />
                <button onClick={() => onRemove(item.id)} className="p-2 text-red-500 hover:text-red-400"><Icons.X className="w-5 h-5"/></button>
            </div>
        ))}
        <Button onClick={onAdd} className="text-sm !w-auto px-4 !py-1">Add {title.slice(0, -1)}</Button>
    </div>
);

export const NetWorthCalculator: React.FC = () => {
    const [assets, setAssets] = useLocalStorage<Item[]>('omnitool-networth-assets', [{ id: 1, name: 'Checking Account', value: 5000 }]);
    const [liabilities, setLiabilities] = useLocalStorage<Item[]>('omnitool-networth-liabilities', [{ id: 1, name: 'Credit Card Debt', value: 1000 }]);

    const updateItem = (setter: (value: Item[] | ((prevState: Item[]) => Item[])) => void) => (id: number, name: string, value: number) => {
        setter(items => items.map(item => item.id === id ? { ...item, name, value } : item));
    };
    
    const addItem = (setter: (value: Item[] | ((prevState: Item[]) => Item[])) => void) => () => {
        setter(items => [...items, { id: Date.now(), name: '', value: 0 }]);
    };

    const removeItem = (setter: (value: Item[] | ((prevState: Item[]) => Item[])) => void) => (id: number) => {
        setter(items => items.filter(item => item.id !== id));
    };

    const { totalAssets, totalLiabilities, netWorth } = useMemo(() => {
        const ta = assets.reduce((sum, item) => sum + item.value, 0);
        const tl = liabilities.reduce((sum, item) => sum + item.value, 0);
        return { totalAssets: ta, totalLiabilities: tl, netWorth: ta - tl };
    }, [assets, liabilities]);
    
    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                <ItemList title="Assets" items={assets} onAdd={addItem(setAssets)} onUpdate={updateItem(setAssets)} onRemove={removeItem(setAssets)} />
                <ItemList title="Liabilities" items={liabilities} onAdd={addItem(setLiabilities)} onUpdate={updateItem(setLiabilities)} onRemove={removeItem(setLiabilities)} />
            </div>
             <div className="text-center bg-black/30 p-6 rounded-lg border-2 neon-border">
                <h3 className="text-lg text-gray-300">Your Net Worth</h3>
                <p className="text-6xl font-bold font-roboto-mono my-2 neon-text">
                    {netWorth.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                </p>
            </div>
        </div>
    );
};
