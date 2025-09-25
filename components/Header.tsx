
import React, { useState, useEffect, useRef, useContext } from 'react';
import { geminiService } from '../services/geminiService';
import { ALL_TOOLS } from '../constants';
import { Icons } from './Icons';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ApiKeyContext } from '../contexts';

interface HeaderProps {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    onSettingsClick: () => void;
    onShortcutsClick: () => void;
    setGlobalError: (message: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ searchTerm, setSearchTerm, onSettingsClick, onShortcutsClick, setGlobalError }) => {
    const [isAiSearching, setIsAiSearching] = useState(false);
    const [searchHistory, setSearchHistory] = useLocalStorage<string[]>('search-history', []);
    const [isHistoryVisible, setHistoryVisible] = useState(false);
    const headerRef = useRef<HTMLElement>(null);
    const { apiKey } = useContext(ApiKeyContext);

    const updateHistory = (term: string) => {
        const cleanedTerm = term.trim();
        if (!cleanedTerm) return;
        
        const newHistory = [cleanedTerm, ...searchHistory.filter(item => item.toLowerCase() !== cleanedTerm.toLowerCase())].slice(0, 10);
        setSearchHistory(newHistory);
    };

    const handleAiSearch = async () => {
        if (!searchTerm.trim()) return;
        updateHistory(searchTerm);
        setHistoryVisible(false);

        if (!apiKey) {
            setGlobalError("Please set your Gemini API key in Settings to use AI Find.");
            return;
        }

        setIsAiSearching(true);
        try {
            const toolNames = ALL_TOOLS.map(t => t.name);
            const result = await geminiService.findTool(apiKey, searchTerm, toolNames);
            const foundTool = result.trim().replace(/["'.]/g, '');
            
            if (foundTool && foundTool.toLowerCase() !== 'none') {
                // This will filter the grid to show the suggested tool
                setSearchTerm(foundTool);
            } else {
                setGlobalError(`AI could not find a suitable tool for: "${searchTerm}"`);
            }
        } catch (error) {
            console.error(error);
            setGlobalError((error as Error).message);
        } finally {
            setIsAiSearching(false);
        }
    };

    const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleAiSearch();
        }
    };
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
                setHistoryVisible(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header ref={headerRef} className="fixed top-0 left-0 right-0 z-20 bg-[var(--bg-color)]/80 backdrop-blur-sm p-4 border-b border-[var(--primary-color)]/20 shadow-lg shadow-[var(--glow-color)]/10 animate-slide-down-fade">
            <div className="container mx-auto flex items-center justify-between gap-4">
                <h1 className="text-xl md:text-2xl font-bold neon-text font-orbitron hidden sm:block">Omni-Tool</h1>
                <div className="flex-grow flex items-center relative">
                    <input
                        id="search-input"
                        type="text"
                        placeholder="Describe a task to find a tool..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        onFocus={() => setHistoryVisible(true)}
                        className="w-full bg-black/30 border-2 neon-border rounded-full py-2 pl-10 pr-32 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                    />
                    <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--primary-color)]" />
                     {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-[90px] top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10"
                            aria-label="Clear search"
                        >
                            <Icons.X className="w-5 h-5" />
                        </button>
                    )}
                    <button
                        onClick={handleAiSearch}
                        disabled={isAiSearching}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-[var(--primary-color)] text-[var(--bg-color)] px-3 py-1 rounded-full text-sm font-bold hover:bg-[var(--secondary-color)] transition-all disabled:opacity-50 flex items-center justify-center w-[80px]"
                    >
                        {isAiSearching ? <Icons.Spinner className="animate-spin w-5 h-5" /> : 'AI Find'}
                    </button>
                    {isHistoryVisible && searchHistory.length > 0 && (
                        <div className="absolute top-full mt-2 w-full bg-[var(--bg-color)]/90 backdrop-blur-sm border neon-border rounded-lg shadow-lg z-10 overflow-hidden animate-modal-fade-in">
                            <ul>
                                {searchHistory.map((item, index) => (
                                    <li key={index}
                                        className="px-4 py-2 text-white hover:bg-[var(--primary-color)]/20 cursor-pointer"
                                        onMouseDown={(e) => e.preventDefault()} // Prevent input blur
                                        onClick={() => {
                                            setSearchTerm(item);
                                            setHistoryVisible(false);
                                        }}
                                    >
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2">
                     <button onClick={onShortcutsClick} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Keyboard shortcuts">
                        <Icons.Keyboard className="w-6 h-6 neon-glow" />
                    </button>
                    <button onClick={onSettingsClick} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Settings">
                        <Icons.Settings className="w-6 h-6 neon-glow" />
                    </button>
                </div>
            </div>
        </header>
    );
};