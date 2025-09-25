
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { ToolGrid } from './components/ToolGrid';
import { ToolModal } from './components/ToolModal';
import { ToolInfoModal } from './components/ToolInfoModal';
import { SettingsPanel } from './components/SettingsPanel';
import { ShortcutsModal } from './components/ShortcutsModal';
import { Tool, Theme, SavedTheme, Category, AccessibilitySettings } from './types';
import { ALL_TOOLS, DEFAULT_THEME, TOOL_CATEGORIES } from './constants';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ThemeContext, ToolMapContext, ApiKeyContext, LanguageContext } from './contexts';
import { Icons } from './components/Icons';
import { CategoryFilters } from './components/CategoryFilters';

const GlobalNotification: React.FC<{ message: string; onDismiss: () => void, type?: 'error' | 'info' }> = ({ message, onDismiss, type = 'error' }) => {
    useEffect(() => {
        const timer = setTimeout(onDismiss, 5000); // Auto-dismiss after 5 seconds
        return () => clearTimeout(timer);
    }, [onDismiss]);
    
    const bgColor = type === 'error' ? 'bg-red-500/90' : 'bg-blue-500/90';

    return (
        <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-4 animate-modal-fade-in`}>
            <Icons.X className="w-5 h-5" />
            <span>{message}</span>
            <button onClick={onDismiss} className="absolute top-1 right-1 p-1">
                <Icons.X className="w-4 h-4" />
            </button>
        </div>
    );
};


const App: React.FC = () => {
    const [tools] = useState<Tool[]>(ALL_TOOLS);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
    const [toolToLaunch, setToolToLaunch] = useState<Tool | null>(null);
    const [selectedToolInfo, setSelectedToolInfo] = useState<Tool | null>(null);
    const [isSettingsOpen, setSettingsOpen] = useState(false);
    const [isShortcutsModalOpen, setShortcutsModalOpen] = useState(false);
    const [globalError, setGlobalError] = useState<string | null>(null);
    
    const [theme, setTheme] = useLocalStorage<Theme>('app-theme', DEFAULT_THEME);
    const [savedThemes, setSavedThemes] = useLocalStorage<SavedTheme[]>('saved-themes', []);
    const [apiKey, setApiKey] = useLocalStorage<string | null>('gemini-api-key', null);
    const [language, setLanguage] = useLocalStorage<string>('app-language', 'English');
    const [isApiKeyValid, setIsApiKeyValid] = useLocalStorage('api-key-valid', false);
    
    const [accessibility, setAccessibility] = useLocalStorage<AccessibilitySettings>('accessibility-settings', { highContrast: false, reduceMotion: false });

    const toolMap = useMemo(() => new Map(tools.map(tool => [tool.id, tool])), [tools]);

    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--primary-color', theme.primaryColor);
        root.style.setProperty('--secondary-color', theme.secondaryColor);
        root.style.setProperty('--glow-color', `${theme.primaryColor}80`);
        
        const body = document.body;
        body.className = body.className.replace(/font-\w+/g, '');
        body.classList.add(theme.font);
        
        if (theme.amoled) {
            root.style.setProperty('--bg-color', '#000000');
            body.classList.add('amoled-black');
        } else {
            root.style.setProperty('--bg-color', '#0a0a0f');
            body.classList.remove('amoled-black');
        }
    }, [theme]);
    

     // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Close modals with Escape
            if (e.key === 'Escape') {
                if (isSettingsOpen) setSettingsOpen(false);
                else if (isShortcutsModalOpen) setShortcutsModalOpen(false);
                else if (toolToLaunch) setToolToLaunch(null);
                else if (selectedToolInfo) setSelectedToolInfo(null);
            }
            
            // Focus search with Ctrl+K or Cmd+K
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.getElementById('search-input');
                if (searchInput) {
                    searchInput.focus();
                }
            }
        };
        
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isSettingsOpen, toolToLaunch, selectedToolInfo, isShortcutsModalOpen]);
    
    const getFuzzyScore = (term: string, text: string): number => {
        const lowerTerm = term.toLowerCase();
        const lowerText = text.toLowerCase();

        if (lowerText.startsWith(lowerTerm)) return 100;
        if (lowerText.includes(lowerTerm)) return 90;
        
        let score = 0;
        let termIndex = 0;
        let lastMatchIndex = -1;
        for (let i = 0; i < lowerTerm.length; i++) {
            const char = lowerTerm[i];
            const matchIndex = lowerText.indexOf(char, lastMatchIndex + 1);
            if (matchIndex !== -1) {
                score += 10; // base score for finding character
                if (matchIndex === lastMatchIndex + 1) {
                    score += 5; // bonus for consecutive characters
                }
                lastMatchIndex = matchIndex;
            } else {
                return 0; // if a character is not found, it's not a match
            }
        }
        return score;
    };
    
    const filteredTools = useMemo(() => {
        const categoryFiltered = tools.filter(tool => 
            selectedCategory === 'All' || tool.category === selectedCategory
        );

        if (!searchTerm) return categoryFiltered;
        
        const toolsWithScores = categoryFiltered.map(tool => {
            const nameScore = getFuzzyScore(searchTerm, tool.name);
            const categoryScore = getFuzzyScore(searchTerm, tool.category) * 0.8; // less weight for category
            const descriptionScore = getFuzzyScore(searchTerm, tool.description || '') * 0.5; // less weight for description
            
            const totalScore = Math.max(nameScore, categoryScore, descriptionScore);
            return { ...tool, score: totalScore };
        });
    
        return toolsWithScores.filter(tool => tool.score > 20).sort((a, b) => b.score - a.score);

    }, [tools, searchTerm, selectedCategory]);

    const handleToolTileClick = useCallback((tool: Tool) => {
        setSelectedToolInfo(tool);
    }, []);

    const handleLaunchTool = useCallback((tool: Tool) => {
        if (tool.requiresApiKey && !apiKey) {
            setGlobalError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setSelectedToolInfo(null);
        setToolToLaunch(tool);
    }, [apiKey]);
    
    const handleCloseToolModal = useCallback(() => {
        setToolToLaunch(null);
    }, []);
    
    const handleCloseInfoModal = useCallback(() => {
        setSelectedToolInfo(null);
    }, []);

    const themeContextValue = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
    const apiKeyContextValue = useMemo(() => ({ apiKey, setApiKey, isApiKeyValid, setIsApiKeyValid }), [apiKey, setApiKey, isApiKeyValid, setIsApiKeyValid]);
    const languageContextValue = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);

    return (
        <ThemeContext.Provider value={themeContextValue}>
            <ApiKeyContext.Provider value={apiKeyContextValue}>
                <LanguageContext.Provider value={languageContextValue}>
                    <ToolMapContext.Provider value={toolMap}>
                        <div className={`min-h-screen bg-transparent text-gray-200 ${accessibility.highContrast ? 'high-contrast' : ''} ${accessibility.reduceMotion ? 'reduce-motion' : ''}`}>
                            <div className="animated-background"></div>
                            {globalError && <GlobalNotification message={globalError} onDismiss={() => setGlobalError(null)} />}
                            <Header
                                searchTerm={searchTerm}
                                setSearchTerm={setSearchTerm}
                                onSettingsClick={() => setSettingsOpen(true)}
                                onShortcutsClick={() => setShortcutsModalOpen(true)}
                                setGlobalError={setGlobalError}
                            />
                            <main className="p-4 pt-20 sm:p-6 sm:pt-24">
                                <CategoryFilters
                                    categories={TOOL_CATEGORIES}
                                    selectedCategory={selectedCategory}
                                    onSelectCategory={setSelectedCategory}
                                />
                                <ToolGrid
                                    tools={filteredTools}
                                    onToolClick={handleToolTileClick}
                                    searchTerm={searchTerm}
                                />
                            </main>
                            {selectedToolInfo && (
                                <ToolInfoModal
                                    tool={selectedToolInfo}
                                    onClose={handleCloseInfoModal}
                                    onLaunch={handleLaunchTool}
                                />
                            )}
                            {toolToLaunch && (
                                <ToolModal
                                    tool={toolToLaunch}
                                    onClose={handleCloseToolModal}
                                />
                            )}
                            <SettingsPanel
                                isOpen={isSettingsOpen}
                                onClose={() => setSettingsOpen(false)}
                                savedThemes={savedThemes}
                                setSavedThemes={setSavedThemes}
                                onReset={() => {
                                    setTheme(DEFAULT_THEME);
                                    setAccessibility({ highContrast: false, reduceMotion: false });
                                    setApiKey(null);
                                    setLanguage('English');
                                    setIsApiKeyValid(false);
                                }}
                                accessibility={accessibility}
                                setAccessibility={setAccessibility}
                            />
                            <ShortcutsModal 
                                isOpen={isShortcutsModalOpen}
                                onClose={() => setShortcutsModalOpen(false)}
                            />
                        </div>
                    </ToolMapContext.Provider>
                </LanguageContext.Provider>
            </ApiKeyContext.Provider>
        </ThemeContext.Provider>
    );
};

export default App;
