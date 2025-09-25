import React, { useEffect, useContext } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';

export const Notes: React.FC = () => {
    const [savedNotes, setSavedNotes] = useLocalStorage<string>('omnitool-notes', '');
    const { state: notes, setState: setNotes, undo, redo, canUndo, canRedo } = useUndoableState(savedNotes);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    // Persist changes to local storage
    useEffect(() => {
        if (notes !== savedNotes) {
            setSavedNotes(notes);
        }
    }, [notes, savedNotes, setSavedNotes]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            undo();
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
            e.preventDefault();
            redo();
        }
    };
    
    const handleSaveToCollections = () => {
        if (tool && notes.trim()) {
            saveItem(tool.id, notes);
        }
    };

    const handleClear = () => {
        if (window.confirm('Are you sure you want to clear the entire note? This cannot be undone.')) {
            setNotes('');
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                 <h3 className="text-lg font-semibold text-white">My Scratchpad</h3>
                 <div className="flex items-center gap-2">
                     <button onClick={handleSaveToCollections} className="p-1 rounded-full hover:bg-white/10" title="Save snapshot to Collections">
                        <Icons.Save className="w-5 h-5" />
                    </button>
                    <button onClick={handleClear} className="p-1 rounded-full hover:bg-white/10" title="Clear notes">
                        <Icons.Trash className="w-5 h-5 text-red-400" />
                    </button>
                     <button onClick={undo} disabled={!canUndo} className="p-1 rounded-full hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed" title="Undo (Ctrl+Z)">
                        <Icons.RotateCcw className="w-5 h-5" />
                    </button>
                    <button onClick={redo} disabled={!canRedo} className="p-1 rounded-full hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed" title="Redo (Ctrl+Y)">
                        <Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]" />
                    </button>
                 </div>
            </div>
            <p className="text-sm text-gray-400 mb-4">Your notes are saved automatically as you type.</p>
            <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Start typing here..."
                className="w-full h-80 bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] resize-none"
            />
        </div>
    );
};