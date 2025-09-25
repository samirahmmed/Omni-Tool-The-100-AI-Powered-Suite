import React, { useState, useContext } from 'react';
import { Icons } from '../Icons';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { ResultBox, UndoRedoButtons } from './common';


export const UrlEncoderDecoder: React.FC = () => {
    const { state: input, setState: setInput, undo, redo, canUndo, canRedo } = useUndoableState('');
    const [output, setOutput] = useState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleEncode = () => {
        try {
            setOutput(encodeURIComponent(input));
        } catch (e) {
            setOutput('Error: Invalid input for encoding.');
        }
    };

    const handleDecode = () => {
        try {
            setOutput(decodeURIComponent(input));
        } catch (e) {
            setOutput('Error: The string to be decoded is not correctly encoded.');
        }
    };
    
    const handleSave = () => {
        if(tool && output) {
            saveItem(tool.id, output, 'text');
        }
    }
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
    };

    return (
        <div className="space-y-4">
            <div>
                <label htmlFor="input-url" className="block text-sm font-medium text-gray-300 mb-1">Input</label>
                 <div className="relative">
                    <textarea
                        id="input-url"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter URL or component..."
                        className="w-full h-32 bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none resize-y font-roboto-mono pr-20"
                    />
                    <div className="absolute top-1 right-1">
                        <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
                    </div>
                </div>
            </div>

            <div className="flex justify-center gap-4">
                <button onClick={handleEncode} className="bg-[var(--primary-color)] text-black font-bold py-2 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all">
                    Encode
                </button>
                <button onClick={handleDecode} className="bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-all">
                    Decode
                </button>
            </div>

            <ResultBox
                className="min-h-[8rem] whitespace-pre-wrap font-roboto-mono"
                copyText={output}
                onSave={handleSave}
            >
                {output}
            </ResultBox>
        </div>
    );
};