
import React from 'react';
import { Icons } from './Icons';

interface ShortcutsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ShortcutItem: React.FC<{ keys: string, description: string }> = ({ keys, description }) => (
    <div className="flex justify-between items-center p-3 bg-black/20 rounded-lg border border-white/10">
        <span className="text-gray-300">{description}</span>
        <kbd className="font-roboto-mono text-sm border border-gray-600 px-2 py-1 rounded bg-black/30 text-[var(--primary-color)]">
            {keys}
        </kbd>
    </div>
);


export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-md" onClick={onClose}>
            <div
                className="modal-content bg-[var(--bg-color)]/90 border-2 neon-border rounded-2xl w-11/12 max-w-md flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-[var(--primary-color)]/20">
                    <div className="flex items-center gap-3">
                        <Icons.Keyboard className="w-6 h-6 text-[var(--primary-color)] neon-glow" />
                        <h2 className="text-xl font-bold neon-text font-orbitron">Keyboard Shortcuts</h2>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10" aria-label="Close shortcuts">
                        <Icons.X className="w-6 h-6" />
                    </button>
                </header>
                <div className="p-6 space-y-3">
                    <ShortcutItem keys="Ctrl/Cmd + K" description="Focus Search Bar" />
                    <ShortcutItem keys="Esc" description="Close Modal / Panel" />
                    <ShortcutItem keys="Ctrl/Cmd + Z" description="Undo in Text Tools" />
                    <ShortcutItem keys="Ctrl/Cmd + Y" description="Redo in Text Tools" />
                </div>
            </div>
        </div>
    );
};
