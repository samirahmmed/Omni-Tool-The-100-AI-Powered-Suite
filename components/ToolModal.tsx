import React from 'react';
import { Tool } from '../types';
import { Icons } from './Icons';
import { ToolContext } from '../contexts';

interface ToolModalProps {
    tool: Tool;
    onClose: () => void;
}

export const ToolModal: React.FC<ToolModalProps> = ({ tool, onClose }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md" onClick={onClose}>
            <div 
                className="modal-content bg-[var(--bg-color)]/90 border-2 neon-border rounded-2xl w-11/12 max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-[var(--primary-color)]/20">
                    <div className="flex items-center gap-3">
                        <tool.icon className="w-6 h-6 text-[var(--primary-color)] neon-glow"/>
                        <h2 className="text-xl font-bold neon-text font-orbitron">{tool.name}</h2>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10">
                        <Icons.X className="w-6 h-6" />
                    </button>
                </header>
                <ToolContext.Provider value={tool}>
                    <div className="p-6 overflow-y-auto">
                        <tool.component />
                    </div>
                </ToolContext.Provider>
            </div>
        </div>
    );
};
