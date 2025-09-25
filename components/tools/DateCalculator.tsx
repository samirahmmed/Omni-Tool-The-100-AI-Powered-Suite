import React, { useState, useMemo } from 'react';

const today = new Date().toISOString().split('T')[0];

export const DateCalculator: React.FC = () => {
    const [startDate, setStartDate] = useState(today);
    const [days, setDays] = useState('30');
    const [operation, setOperation] = useState<'add' | 'subtract'>('add');

    const resultDate = useMemo(() => {
        try {
            const date = new Date(startDate);
            // Handle timezone offset to avoid date shifting
            date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
            
            const numDays = parseInt(days, 10);
            if (isNaN(numDays)) return 'Invalid number of days';
            
            if (operation === 'add') {
                date.setDate(date.getDate() + numDays);
            } else {
                date.setDate(date.getDate() - numDays);
            }
            return date;
        } catch {
            return null;
        }
    }, [startDate, days, operation]);

    return (
        <div className="flex flex-col items-center space-y-6">
             <div className="w-full max-w-md space-y-4">
                <div>
                    <label htmlFor="start-date" className="block text-sm font-medium text-gray-300 mb-1">Start Date</label>
                    <input
                        id="start-date"
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="w-full bg-black/30 border-2 neon-border rounded-lg p-2 text-white font-roboto-mono text-lg text-center"
                        style={{colorScheme: 'dark'}}
                    />
                </div>
                
                <div className="flex items-center justify-center gap-4">
                     <button onClick={() => setOperation('subtract')} className={`px-4 py-2 rounded-lg text-2xl ${operation === 'subtract' ? 'bg-[var(--secondary-color)] text-black' : 'bg-white/10'}`} aria-label="Subtract days">-</button>
                     <input
                        type="number"
                        value={days}
                        onChange={e => setDays(e.target.value)}
                        className="w-24 bg-black/30 border-2 neon-border rounded-lg p-2 text-white font-roboto-mono text-lg text-center"
                        placeholder="Days"
                        aria-label="Number of days to add or subtract"
                    />
                     <button onClick={() => setOperation('add')} className={`px-4 py-2 rounded-lg text-2xl ${operation === 'add' ? 'bg-[var(--primary-color)] text-black' : 'bg-white/10'}`} aria-label="Add days">+</button>
                </div>
             </div>
             
             <div className="text-center bg-black/30 p-6 rounded-lg border-2 neon-border w-full max-w-md">
                <h3 className="text-lg text-gray-300">Resulting Date</h3>
                <p className="text-4xl font-bold font-roboto-mono my-2 neon-text" aria-live="polite">
                    {resultDate instanceof Date
                        ? resultDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                        : (typeof resultDate === 'string' ? resultDate : 'Invalid Date')}
                </p>
            </div>
        </div>
    );
};
