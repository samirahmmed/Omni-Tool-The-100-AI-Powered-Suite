import React from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { InvoiceItem } from '../../types';
import { Button, Input, TextArea } from './common';
import { Icons } from '../Icons';

export const InvoiceGenerator: React.FC = () => {
    const [items, setItems] = useLocalStorage<InvoiceItem[]>('omnitool-invoice-items', [{ id: 1, description: 'Service/Product Name', quantity: 1, price: 100 }]);
    const [from, setFrom] = useLocalStorage<string>('omnitool-invoice-from', 'Your Company\n123 Street Name\nCity, State, 12345');
    const [to, setTo] = useLocalStorage<string>('omnitool-invoice-to', 'Client Company\n456 Street Name\nCity, State, 67890');

    const handleItemChange = (id: number, field: keyof Omit<InvoiceItem, 'id'>, value: string | number) => {
        setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
    };
    
    const addItem = () => setItems([...items, { id: Date.now(), description: '', quantity: 1, price: 0 }]);
    const removeItem = (id: number) => setItems(items.filter(item => item.id !== id));
    
    const total = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            <div className="no-print grid md:grid-cols-2 gap-4">
                <TextArea value={from} onChange={e => setFrom(e.target.value)} placeholder="From (Your Info)" className="h-24"/>
                <TextArea value={to} onChange={e => setTo(e.target.value)} placeholder="To (Client Info)" className="h-24"/>
            </div>
            <div id="invoice" className="invoice-printable bg-black/20 p-6 rounded-lg border border-white/10 space-y-4">
                <h2 className="text-3xl font-bold neon-text text-center">INVOICE</h2>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <pre className="whitespace-pre-wrap font-sans text-white">{from}</pre>
                    <pre className="whitespace-pre-wrap font-sans text-white">{to}</pre>
                </div>
                {/* Items Table */}
                <div className="space-y-2">
                    {items.map(item => (
                        <div key={item.id} className="no-print flex gap-2 items-center">
                            <Input value={item.description} onChange={e => handleItemChange(item.id, 'description', e.target.value)} placeholder="Description" className="flex-grow"/>
                            <Input type="number" value={item.quantity} onChange={e => handleItemChange(item.id, 'quantity', Number(e.target.value))} className="w-20"/>
                            <Input type="number" value={item.price} onChange={e => handleItemChange(item.id, 'price', Number(e.target.value))} className="w-24"/>
                            <button onClick={() => removeItem(item.id)} className="p-2 text-red-500 hover:text-red-400"><Icons.X className="w-5 h-5"/></button>
                        </div>
                    ))}
                    <div className="print-only">
                        {items.map(item => (
                            <div key={item.id} className="hidden print:flex justify-between border-b py-1">
                                <span>{item.description} (x{item.quantity})</span>
                                <span>${(item.quantity * item.price).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <Button onClick={addItem} className="no-print text-sm !w-auto px-4 !py-1">Add Item</Button>
                <div className="flex justify-end pt-4 border-t border-white/10">
                    <p className="text-2xl font-bold"><span className="text-gray-300">Total: </span><span className="neon-text">${total.toFixed(2)}</span></p>
                </div>
            </div>
            <Button onClick={handlePrint} className="no-print">Print Invoice</Button>
        </div>
    );
};