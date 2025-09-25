import React, { useState, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';
import { ResultBox, UndoRedoButtons } from './common';

export const JsonFormatter: React.FC = () => {
    const { state: input, setState: setInput, undo, redo, canUndo, canRedo } = useUndoableState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const formatJson = () => {
        if (!input.trim()) {
            setError('Input is empty.');
            setOutput('');
            return;
        }
        try {
            const parsed = JSON.parse(input);
            const formatted = JSON.stringify(parsed, null, 2);
            setOutput(formatted);
            setError('');
        } catch (e) {
            setError('Invalid JSON format. Please check your input.\n\nDetails: ' + (e as Error).message);
            setOutput('');
        }
    };
    
    const handleSave = () => {
        if (tool && output) {
            saveItem(tool.id, output, 'code');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[60vh]">
                 <div className="relative w-full h-full flex flex-col">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Paste your JSON here..."
                        className="w-full flex-grow bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none resize-none font-roboto-mono"
                    />
                    <div className="absolute top-1 right-1">
                        <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
                    </div>
                </div>
                 <ResultBox 
                    className="w-full h-full" 
                    copyText={error ? error : output}
                    onSave={!error && output ? handleSave : null}
                >
                    <textarea
                        readOnly
                        value={error ? error : output}
                        className={`w-full h-full bg-transparent text-white resize-none font-roboto-mono ${error ? 'text-red-400' : ''}`}
                    />
                 </ResultBox>
            </div>
            <button
                onClick={formatJson}
                className="w-full bg-[var(--primary-color)] text-black font-bold py-2 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all"
            >
                Format JSON
            </button>
        </div>
    );
};