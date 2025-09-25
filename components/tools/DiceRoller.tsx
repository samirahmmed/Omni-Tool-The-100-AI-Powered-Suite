
import React, { useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { Icons } from '../Icons';

const Dice: React.FC<{ value: number }> = ({ value }) => {
    const positions: { [key: number]: string[] } = {
        1: ['justify-center items-center'],
        2: ['justify-start items-start', 'justify-end items-end'],
        3: ['justify-start items-start', 'justify-center items-center', 'justify-end items-end'],
        4: ['justify-start items-start', 'justify-end items-start', 'justify-start items-end', 'justify-end items-end'],
        5: ['justify-start items-start', 'justify-end items-start', 'justify-center items-center', 'justify-start items-end', 'justify-end items-end'],
        6: ['justify-start items-start', 'justify-end items-start', 'justify-start items-center', 'justify-end items-center', 'justify-start items-end', 'justify-end items-end'],
    };

    return (
        <div className="w-24 h-24 bg-black/30 border-2 neon-border rounded-lg p-2 grid grid-cols-3 grid-rows-3">
             {positions[value]?.map((pos, i) => (
                <div key={i} className={`col-span-1 row-span-1 flex ${pos}`}>
                    <div className="w-4 h-4 bg-[var(--primary-color)] rounded-full"></div>
                </div>
            ))}
        </div>
    );
};


export const DiceRoller: React.FC = () => {
    const [diceCount, setDiceCount] = useState(1);
    const [results, setResults] = useLocalStorage<number[]>('omnitool-diceroll-results', []);
    const [isRolling, setIsRolling] = useState(false);
    
    const rollDice = () => {
        setIsRolling(true);
        setResults([]);
        setTimeout(() => {
            const newResults = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);
            setResults(newResults);
            setIsRolling(false);
        }, 1000);
    };

    const total = results.reduce((sum, val) => sum + val, 0);

    return (
        <div className="flex flex-col items-center space-y-6">
            <div className="flex items-center gap-4">
                <label htmlFor="dice-count" className="text-lg font-semibold text-white">Number of Dice:</label>
                <select id="dice-count" value={diceCount} onChange={e => setDiceCount(Number(e.target.value))} className="bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
            </div>
            
            <button onClick={rollDice} disabled={isRolling} className="w-full max-w-xs bg-[var(--primary-color)] text-black font-bold py-3 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all text-lg disabled:opacity-50">
                {isRolling ? 'Rolling...' : 'Roll Dice'}
            </button>
            
            <div className="min-h-[120px] w-full flex flex-wrap justify-center items-center gap-4">
                {isRolling ? (
                     <Icons.Dice className="w-24 h-24 text-[var(--primary-color)] animate-spin" />
                ) : results.length > 0 ? (
                    results.map((res, i) => <div key={i} className="animate-fade-in-up"><Dice value={res} /></div>)
                ) : (
                    <p className="text-gray-500">Click "Roll Dice" to start</p>
                )}
            </div>

            {results.length > 0 && !isRolling && (
                <div className="animate-fade-in-up text-center bg-black/30 p-4 rounded-lg border-2 neon-border">
                    <h3 className="text-lg text-gray-300">Total</h3>
                    <p className="text-6xl font-bold font-roboto-mono neon-text">{total}</p>
                </div>
            )}
        </div>
    );
};