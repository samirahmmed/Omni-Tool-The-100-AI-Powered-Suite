import React, { useState, useEffect, useMemo, useContext } from 'react';
import { Input, ResultBox } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

const romanMap: { [key: string]: number } = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
const numberMap = Object.entries(romanMap).map(([s, v]) => ({ v, s }));

const toRoman = (num: number): string => {
    if (num < 1 || num > 3999 || !Number.isInteger(num)) return "Invalid number (must be an integer between 1-3999)";
    let roman = '';
    for (const { v, s } of numberMap) {
        while (num >= v) {
            roman += s;
            num -= v;
        }
    }
    return roman;
};

const fromRoman = (roman: string): string => {
    roman = roman.toUpperCase().trim();
    if (!/^[MDCLXVI]+$/.test(roman)) return "Invalid Roman numeral";

    let num = 0;
    for (let i = 0; i < roman.length; i++) {
        const current = romanMap[roman[i]];
        const next = romanMap[roman[i + 1]];
        if (next > current) {
            num -= current;
        } else {
            num += current;
        }
    }
    // Final check to see if the converted number matches back
    if (toRoman(num) !== roman) return "Invalid Roman numeral sequence";
    return String(num);
};

export const RomanNumeralConverter: React.FC = () => {
    const [mode, setMode] = useState<'toRoman' | 'fromRoman'>('toRoman');
    const [input, setInput] = useState('2024');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const result = useMemo(() => {
        if (!input.trim()) return '';
        if (mode === 'toRoman') {
            return toRoman(Number(input));
        } else {
            return fromRoman(input);
        }
    }, [input, mode]);

    const handleSave = () => {
        if(tool && result && !result.toLowerCase().includes('invalid')) {
            const content = `${input} = ${result}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                <button onClick={() => setMode('toRoman')} className={`px-4 py-1 rounded-md transition-colors ${mode === 'toRoman' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Number to Roman</button>
                <button onClick={() => setMode('fromRoman')} className={`px-4 py-1 rounded-md transition-colors ${mode === 'fromRoman' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Roman to Number</button>
            </div>

            <Input 
                value={input} 
                onChange={e => setInput(e.target.value)} 
                placeholder={mode === 'toRoman' ? "Enter a number (1-3999)" : "Enter a Roman numeral (e.g., MMXXIV)"}
                className="text-center"
            />
            <ResultBox className="text-center w-full max-w-md" copyText={result} onSave={handleSave}>
                <p className="text-4xl font-roboto-mono neon-text">{result || '...'}</p>
            </ResultBox>
        </div>
    );
};