import React, { useState, useContext } from 'react';
import { Button, Input, ResultBox } from './common';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';

export const RandomNumberGenerator: React.FC = () => {
    const { state: min, setState: setMin, undo: uMin, redo: rMin, canUndo: cuMin, canRedo: crMin } = useUndoableState('1');
    const { state: max, setState: setMax, undo: uMax, redo: rMax, canUndo: cuMax, canRedo: crMax } = useUndoableState('100');
    const [count, setCount] = useState(1);
    const [results, setResults] = useState<number[]>([]);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const generate = () => {
        const minNum = parseInt(min);
        const maxNum = parseInt(max);
        if (isNaN(minNum) || isNaN(maxNum) || minNum > maxNum) return;
        
        const newResults = Array.from({ length: count }, () => 
            Math.floor(Math.random() * (maxNum - minNum + 1)) + minNum
        );
        setResults(newResults);
    };
    
    const handleSave = () => {
        if(tool && results.length > 0) {
            saveItem(tool.id, results.join(', '));
        }
    };

    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="grid grid-cols-3 gap-2 w-full max-w-md">
                 <Input type="number" value={min} onChange={e => setMin(e.target.value)} placeholder="Min" />
                 <Input type="number" value={max} onChange={e => setMax(e.target.value)} placeholder="Max" />
                 <Input type="number" value={count} onChange={e => setCount(Math.max(1, Number(e.target.value)))} placeholder="Count" />
            </div>
            <Button onClick={generate} className="max-w-xs">Generate</Button>
            {results.length > 0 && (
                <div key={results.join('-')} className="animate-fade-in-up w-full max-w-md">
                    <ResultBox className="text-center" copyText={results.join(', ')} onSave={handleSave}>
                        {results.length === 1 ? (
                             <p className="text-6xl font-roboto-mono neon-text">{results[0]}</p>
                        ) : (
                            <div className="flex flex-wrap justify-center gap-2">
                                {results.map((r, i) => <span key={i} className="bg-black/30 p-2 rounded font-roboto-mono">{r}</span>)}
                            </div>
                        )}
                    </ResultBox>
                </div>
            )}
        </div>
    );
};
