import React, { useState, useContext } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';

// A simple but safer evaluation function than eval()
const safeEval = (expr: string): number => {
    // This is a simplified and not fully secure parser.
    // For a production app, a robust library like math.js is recommended.
    // It replaces functions with their Math object equivalents.
    const sanitizedExpr = expr
        .replace(/\b(sin|cos|tan|log|ln|sqrt)\b/g, 'Math.$1')
        .replace(/\^/g, '**');
    
    // Check for invalid characters
    if (/[^0-9+\-*/().,Mathsincotlgqrte\s]/.test(sanitizedExpr)) {
        throw new Error("Invalid characters in expression");
    }
    
    return new Function('return ' + sanitizedExpr)();
};

export const Calculator: React.FC = () => {
    const [display, setDisplay] = useLocalStorage('omnitool-calculator-display', '0');
    const [history, setHistory] = useLocalStorage<string[]>('omnitool-calculator-history', []);
    const [memory, setMemory] = useLocalStorage('omnitool-calculator-memory', 0);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleButtonClick = (value: string) => {
        if (display === 'Invalid Expression') {
            setDisplay('0');
            return;
        }

        switch (value) {
            case 'C': setDisplay('0'); break;
            case '=':
                try {
                    if (display === '0') return;
                    const result = safeEval(display);
                    setHistory(h => [`${display} = ${result}`, ...h].slice(0, 20));
                    setDisplay(String(result));
                } catch (error) { setDisplay('Invalid Expression'); }
                break;
            case '⌫': setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0'); break;
            case 'sin': case 'cos': case 'tan': case 'log': case 'ln': case 'sqrt':
                setDisplay(d => d === '0' ? `${value}(` : `${d}${value}(`);
                break;
            case 'π': setDisplay(d => d === '0' ? String(Math.PI) : d + String(Math.PI)); break;
            case 'M+': setMemory(m => m + (safeEval(display) || 0)); break;
            case 'M-': setMemory(m => m - (safeEval(display) || 0)); break;
            case 'MR': setDisplay(String(memory)); break;
            case 'MC': setMemory(0); break;
            default: setDisplay(d => (d === '0' ? value : d + value)); break;
        }
    };
    
    const buttons = [
        'sin', 'cos', 'tan', 'log', 'ln',
        '(', ')', 'sqrt', '^', 'π',
        'MC', 'MR', 'M-', 'M+',  'C',
        '7', '8', '9', '÷', '×',
        '4', '5', '6', '-', '+',
        '1', '2', '3', '0', '=',
        '.',
    ];
    
    const specialButtons = ['C', '⌫', '÷', '×', '-', '+', '=', 'M+', 'M-', 'MR', 'MC'];
    
    const handleSaveHistory = () => {
        if (tool && history.length > 0) {
            saveItem(tool.id, `Calculator History:\n${history.join('\n')}`);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="w-full max-w-md mx-auto bg-black/20 rounded-lg border border-white/10">
                <div className="bg-black/50 rounded p-4 text-right text-4xl font-roboto-mono neon-text break-all h-20 flex items-center justify-end">
                    {display}
                </div>
                <div className="grid grid-cols-5 gap-1 p-2">
                    {buttons.map((btn) => (
                        <button
                            key={btn}
                            onClick={() => handleButtonClick(btn)}
                            className={`
                                p-3 text-lg font-bold rounded-lg transition-all
                                ${specialButtons.includes(btn) ? 'bg-[var(--primary-color)]/80 text-black' : 'bg-white/10 text-white'}
                                ${btn === 'C' ? '!bg-red-500/80 text-white' : ''}
                                ${btn === '=' ? 'row-span-2 flex items-center justify-center' : ''}
                                ${btn === '0' ? 'col-span-2' : ''}
                                hover:brightness-125 hover:scale-105
                            `}
                        >
                            {btn}
                        </button>
                    ))}
                </div>
            </div>
            <div className="bg-black/20 rounded-lg border border-white/10 p-2 flex flex-col">
                 <div className="flex justify-between items-center p-2">
                    <h3 className="font-bold text-white">History</h3>
                    <div className="flex gap-1">
                        <button onClick={handleSaveHistory} title="Save History"><Icons.Save className="w-5 h-5"/></button>
                        <button onClick={() => setHistory([])} title="Clear History"><Icons.Trash className="w-5 h-5"/></button>
                    </div>
                </div>
                <div className="flex-grow overflow-y-auto space-y-1">
                    {history.map((item, i) => (
                        <div key={i} onClick={() => setDisplay(item.split(' = ')[0])} className="p-2 bg-black/30 rounded text-sm font-roboto-mono cursor-pointer hover:bg-white/10">
                            {item}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
