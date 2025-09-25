
import React from 'react';
import { Tool } from '../types';
import { Icons } from './Icons';

interface ToolInfoModalProps {
    tool: Tool;
    onClose: () => void;
    onLaunch: (tool: Tool) => void;
}

export const ToolInfoModal: React.FC<ToolInfoModalProps> = ({ tool, onClose, onLaunch }) => {
    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-md" onClick={onClose}>
            <div
                className="modal-content bg-[var(--bg-color)]/90 border-2 neon-border rounded-2xl w-11/12 max-w-lg flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b border-[var(--primary-color)]/20">
                    <div className="flex items-center gap-3">
                        <tool.icon className="w-6 h-6 text-[var(--primary-color)] neon-glow" />
                        <h2 className="text-xl font-bold neon-text font-orbitron">{tool.name}</h2>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10">
                        <Icons.X className="w-6 h-6" />
                    </button>
                </header>
                <div className="p-6 space-y-4">
                    <p className="text-gray-300">{tool.description || 'No description available.'}</p>
                    <div className="text-sm text-gray-400 space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-200">Category:</span>
                            <span>{tool.category}</span>
                        </div>
                        {tool.requiresApiKey && (
                             <div className="flex items-center gap-2 p-2 bg-yellow-900/50 rounded-lg">
                                <Icons.Lock className="w-4 h-4 text-yellow-400"/>
                                <span>Requires Gemini API Key to be configured.</span>
                            </div>
                        )}
                    </div>
                </div>
                <footer className="p-4 bg-black/20 border-t border-[var(--primary-color)]/20 flex justify-end gap-3">
                     <button
                        onClick={onClose}
                        className="bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-all"
                    >
                        Close
                    </button>
                    <button
                        onClick={() => onLaunch(tool)}
                        className="bg-[var(--primary-color)] text-black font-bold py-2 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all"
                    >
                        Launch Tool
                    </button>
                </footer>
            </div>
        </div>
    );
};