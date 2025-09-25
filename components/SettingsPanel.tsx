import React, { useContext, useState, useRef, useEffect } from 'react';
import { ThemeContext, ApiKeyContext, LanguageContext } from '../contexts';
import { Icons } from './Icons';
import { Theme, SavedTheme, AccessibilitySettings } from '../types';
import { ColorPickerModal } from './tools/common';
import { LANGUAGES } from '../constants';
import { geminiService } from '../services/geminiService';

interface SettingsPanelProps {
    isOpen: boolean;
    onClose: () => void;
    savedThemes: SavedTheme[];
    setSavedThemes: (themes: SavedTheme[]) => void;
    onReset: () => void;
    accessibility: AccessibilitySettings;
    setAccessibility: (settings: AccessibilitySettings) => void;
}

const fonts: { name: string, value: Theme['font']}[] = [
    { name: 'Minimal', value: 'font-inter' },
    { name: 'Futuristic', value: 'font-orbitron' },
    { name: 'Classic', value: 'font-roboto-mono' },
];

const ToggleSwitch: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between">
        <label htmlFor={`${label}-toggle`} className="text-sm font-medium text-gray-300">{label}</label>
        <button
            id={`${label}-toggle`}
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-[var(--primary-color)]' : 'bg-gray-600'}`}
        >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`}/>
        </button>
    </div>
);


export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose, savedThemes, setSavedThemes, onReset, accessibility, setAccessibility }) => {
    const { theme, setTheme } = useContext(ThemeContext);
    const { apiKey, setApiKey, isApiKeyValid, setIsApiKeyValid } = useContext(ApiKeyContext);
    const { language, setLanguage } = useContext(LanguageContext);
    
    const [newThemeName, setNewThemeName] = useState('');
    const [pickerState, setPickerState] = useState<{ open: boolean, target: 'primary' | 'secondary' | null }>({ open: false, target: null });
    
    // API Key related state
    const [showKeyInput, setShowKeyInput] = useState(!apiKey || !isApiKeyValid);
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verifying' | 'valid' | 'invalid'>('idle');
    const [verificationMessage, setVerificationMessage] = useState('');
    
    const importFileRef = useRef<HTMLInputElement>(null);
    const importDataRef = useRef<HTMLInputElement>(null);
    
    useEffect(() => {
        // Sync the view state when the panel opens or apiKey changes
        setShowKeyInput(!apiKey || !isApiKeyValid);
        setVerificationStatus('idle');
        setVerificationMessage('');
    }, [isOpen, apiKey, isApiKeyValid]);
    
    const handleVerifyApiKey = async () => {
        if (!apiKeyInput.trim()) {
            setVerificationMessage("API Key cannot be empty.");
            setVerificationStatus('invalid');
            return;
        }
        setVerificationStatus('verifying');
        setVerificationMessage('');

        const result = await geminiService.verifyApiKey(apiKeyInput);
        
        if (result.isValid) {
            setApiKey(apiKeyInput);
            setIsApiKeyValid(true);
            setVerificationStatus('valid');
            setVerificationMessage('API Key is valid and saved!');
            setShowKeyInput(false);
            setApiKeyInput('');
        } else {
            // Do not save the key
            setIsApiKeyValid(false);
            setVerificationStatus('invalid');
            setVerificationMessage(result.message);
        }
    };

    const handleRemoveKey = () => {
        if (window.confirm("Are you sure you want to remove your API key?")) {
            setApiKey(null);
            setIsApiKeyValid(false);
            setShowKeyInput(true);
        }
    };

    const handleThemeChange = (newTheme: Partial<Theme>) => {
        setTheme({ ...theme, ...newTheme });
    };

    const handleSaveTheme = () => {
        if (!newThemeName.trim()) {
            alert("Please enter a name for the theme.");
            return;
        }
        const newSavedTheme: SavedTheme = { name: newThemeName, settings: theme };
        setSavedThemes([...savedThemes, newSavedTheme]);
        setNewThemeName('');
    };

    const handleDeleteTheme = (themeNameToDelete: string) => {
        setSavedThemes(savedThemes.filter(st => st.name !== themeNameToDelete));
    };

    const handleExportTheme = () => {
        const jsonString = JSON.stringify(theme, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'omnitool-theme.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImportTheme = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedTheme = JSON.parse(e.target?.result as string);
                    if (importedTheme.primaryColor && importedTheme.font) {
                        setTheme(importedTheme);
                    } else {
                        alert("Invalid theme file format.");
                    }
                } catch (error) {
                    alert("Could not parse theme file.");
                }
            };
            reader.readAsText(file);
        }
    };
    
    const handleClearData = () => {
        if (window.confirm("Are you sure you want to clear all tool data (notes, tasks, habits, etc.)? This action cannot be undone. Your theme and layout settings will be preserved.")) {
            const keysToPreserve = ['app-theme', 'saved-themes', 'accessibility-settings', 'search-history', 'gemini-api-key', 'app-language', 'api-key-valid'];
            const keysToRemove: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && !keysToPreserve.includes(key)) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => window.localStorage.removeItem(key));
            alert("All tool data has been cleared.");
            window.location.reload();
        }
    };
    
    const handleExportData = () => {
        try {
            const data: { [key: string]: string | null } = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key) {
                    data[key] = localStorage.getItem(key);
                }
            }
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `omnitool-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            alert("Could not export data.");
            console.error(error);
        }
    };

    const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!window.confirm("Are you sure you want to import data? This will overwrite all your current settings and tool data.")) {
                event.target.value = '';
                return;
            }
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target?.result as string);
                    localStorage.clear();
                    Object.keys(importedData).forEach(key => {
                        localStorage.setItem(key, importedData[key]);
                    });
                    alert("Data imported successfully! The app will now reload.");
                    window.location.reload();
                } catch (error) {
                    alert("Could not parse data file. Please ensure it's a valid backup file.");
                }
            };
            reader.readAsText(file);
        }
    };

    const handleColorSelect = (color: string) => {
        if (pickerState.target === 'primary') {
            handleThemeChange({ primaryColor: color });
        } else if (pickerState.target === 'secondary') {
            handleThemeChange({ secondaryColor: color });
        }
        setPickerState({ open: false, target: null });
    };

    return (
        <>
            <ColorPickerModal 
                isOpen={pickerState.open} 
                onClose={() => setPickerState({ open: false, target: null })} 
                onColorSelect={handleColorSelect} 
            />
            <div className={`fixed inset-0 bg-black/60 z-30 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose} aria-hidden="true"></div>
            <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-[var(--bg-color)] shadow-2xl shadow-black transform transition-transform z-40 p-6 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <header className="flex items-center justify-between pb-4 border-b border-white/20">
                    <h2 className="text-2xl font-bold neon-text font-orbitron">Settings</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10" aria-label="Close settings">
                        <Icons.X className="w-6 h-6" />
                    </button>
                </header>
                
                <div className="flex-grow overflow-y-auto mt-6 space-y-8 pr-2">
                     <section className="animate-fade-in-up" style={{ animationDelay: '50ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">API Configuration</h3>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Gemini API Key</label>
                            {showKeyInput ? (
                                <>
                                    <div className="flex gap-2">
                                        <input type="password" value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} placeholder="Enter your API key" className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"/>
                                        <button onClick={handleVerifyApiKey} disabled={verificationStatus === 'verifying'} className="bg-[var(--primary-color)] text-black font-bold px-4 rounded-lg hover:bg-[var(--secondary-color)] transition-colors w-36 flex items-center justify-center">
                                            {verificationStatus === 'verifying' ? <Icons.Spinner className="w-5 h-5 animate-spin"/> : 'Save & Verify'}
                                        </button>
                                    </div>
                                    {verificationMessage && (
                                        <div className={`flex items-center gap-2 text-xs ${verificationStatus === 'valid' ? 'text-green-400' : 'text-red-400'}`}>
                                            {verificationStatus === 'valid' && <Icons.CheckSquare className="w-4 h-4"/>}
                                            {verificationStatus === 'invalid' && <Icons.X className="w-4 h-4"/>}
                                            <p>{verificationMessage}</p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between bg-black/30 p-2 rounded-lg border neon-border">
                                        <span className="font-roboto-mono text-white">••••••••••••{apiKey?.slice(-4)}</span>
                                        <Icons.CheckSquare className="w-5 h-5 text-green-400"/>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => setShowKeyInput(true)} className="w-full bg-white/10 text-white py-2 rounded-lg hover:bg-white/20">Change Key</button>
                                        <button onClick={handleRemoveKey} className="w-full bg-red-800/50 text-red-300 py-2 rounded-lg hover:bg-red-700/50">Remove Key</button>
                                    </div>
                                </>
                            )}
                            <p className="text-xs text-gray-400">Your key is stored locally. Get your key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline text-[var(--primary-color)]">Google AI Studio</a>.</p>
                        </div>
                    </section>
                    
                    {/* Language Settings */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">Language</h3>
                        <div className="space-y-2">
                            <label htmlFor="language-select" className="block text-sm font-medium text-gray-300 mb-2">AI Response Language</label>
                            <select
                                id="language-select"
                                value={language}
                                onChange={e => setLanguage(e.target.value)}
                                className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"
                            >
                                {LANGUAGES.map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                ))}
                            </select>
                        </div>
                    </section>

                    {/* Theme Customization */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">Theme Customization</h3>
                        <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Primary Color</label>
                                <button onClick={() => setPickerState({ open: true, target: 'primary' })} className="w-full h-10 rounded-md border-2 neon-border flex items-center justify-between px-2">
                                    <span className="font-roboto-mono">{theme.primaryColor}</span>
                                    <div className="w-6 h-6 rounded-sm border border-white/20" style={{ backgroundColor: theme.primaryColor }}></div>
                                </button>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Secondary Color</label>
                                <button onClick={() => setPickerState({ open: true, target: 'secondary' })} className="w-full h-10 rounded-md border-2 neon-border flex items-center justify-between px-2">
                                    <span className="font-roboto-mono">{theme.secondaryColor}</span>
                                    <div className="w-6 h-6 rounded-sm border border-white/20" style={{ backgroundColor: theme.secondaryColor }}></div>
                                </button>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Font Style</label>
                                <div className="flex gap-2">
                                    {fonts.map(f => (
                                        <button key={f.value} onClick={() => handleThemeChange({ font: f.value })} className={`px-3 py-1 rounded-full border-2 transition-colors ${theme.font === f.value ? 'neon-border text-[var(--primary-color)]' : 'border-gray-600 text-gray-400'}`}>{f.name}</button>
                                    ))}
                                </div>
                            </div>
                            <ToggleSwitch label="AMOLED Black Mode" checked={theme.amoled} onChange={checked => handleThemeChange({ amoled: checked })} />
                        </div>
                    </section>

                    {/* Accessibility */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
                         <h3 className="text-lg font-semibold text-white mb-4">Accessibility</h3>
                         <div className="space-y-4">
                             <ToggleSwitch label="High Contrast Mode" checked={accessibility.highContrast} onChange={checked => setAccessibility({ ...accessibility, highContrast: checked })} />
                             <ToggleSwitch label="Reduce Motion" checked={accessibility.reduceMotion} onChange={checked => setAccessibility({ ...accessibility, reduceMotion: checked })} />
                         </div>
                    </section>

                    {/* Theme Management */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">Theme Management</h3>
                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <input type="text" value={newThemeName} onChange={e => setNewThemeName(e.target.value)} placeholder="Save current theme as..." className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"/>
                                <button onClick={handleSaveTheme} className="bg-[var(--primary-color)] text-black font-bold px-4 rounded-lg hover:bg-[var(--secondary-color)] transition-colors">Save</button>
                            </div>
                            <div className="space-y-2">
                                {savedThemes.map(st => (
                                    <div key={st.name} className="flex items-center justify-between bg-black/20 p-2 rounded-lg">
                                        <span className="text-white">{st.name}</span>
                                        <div className="flex gap-1">
                                            <button onClick={() => setTheme(st.settings)} className="text-xs bg-white/10 text-white px-2 py-1 rounded hover:bg-[var(--primary-color)] hover:text-black">Apply</button>
                                            <button onClick={() => handleDeleteTheme(st.name)} className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded hover:bg-red-500 hover:text-white">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                             <div className="flex gap-2">
                                <button onClick={handleExportTheme} className="w-full bg-white/10 text-white py-2 rounded-lg hover:bg-white/20">Export Theme</button>
                                <input type="file" ref={importFileRef} onChange={handleImportTheme} accept=".json" className="hidden" />
                                <button onClick={() => importFileRef.current?.click()} className="w-full bg-white/10 text-white py-2 rounded-lg hover:bg-white/20">Import Theme</button>
                            </div>
                        </div>
                    </section>
                    
                     {/* Keyboard Shortcuts */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '500ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">Keyboard Shortcuts</h3>
                        <div className="text-sm text-gray-400 space-y-2">
                            <div className="flex justify-between"><span>Open Search</span> <kbd className="font-roboto-mono text-xs border border-gray-600 px-2 py-1 rounded">Ctrl+K</kbd></div>
                            <div className="flex justify-between"><span>Close Modals/Panels</span> <kbd className="font-roboto-mono text-xs border border-gray-600 px-2 py-1 rounded">Esc</kbd></div>
                            <div className="flex justify-between"><span>Undo in Text Tools</span> <kbd className="font-roboto-mono text-xs border border-gray-600 px-2 py-1 rounded">Ctrl+Z</kbd></div>
                            <div className="flex justify-between"><span>Redo in Text Tools</span> <kbd className="font-roboto-mono text-xs border border-gray-600 px-2 py-1 rounded">Ctrl+Y</kbd></div>
                        </div>
                    </section>

                    {/* Data Management */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">Data Management</h3>
                        <div className="space-y-2">
                            <div className="flex gap-2">
                                <button onClick={handleExportData} className="w-full bg-white/10 text-white py-2 rounded-lg hover:bg-white/20">Export All Data</button>
                                <input type="file" ref={importDataRef} onChange={handleImportData} accept=".json" className="hidden" />
                                <button onClick={() => importDataRef.current?.click()} className="w-full bg-white/10 text-white py-2 rounded-lg hover:bg-white/20">Import Data</button>
                            </div>
                            <button onClick={handleClearData} className="w-full bg-yellow-800/50 text-yellow-300 font-bold py-2 px-6 rounded-lg hover:bg-yellow-700/50 transition-colors">
                                Clear Tool Data
                            </button>
                        </div>
                    </section>

                    {/* About Section */}
                    <section className="animate-fade-in-up" style={{ animationDelay: '700ms' }}>
                        <h3 className="text-lg font-semibold text-white mb-4">About Omni-Tool</h3>
                        <div className="text-sm text-gray-400 space-y-2">
                             <p>Version: 1.3.0</p>
                             <p>A versatile suite of AI-powered tools designed to enhance your productivity and creativity.</p>
                        </div>
                    </section>
                </div>

                <footer className="pt-4 border-t border-white/20">
                    <button onClick={onReset} className="w-full bg-red-800/50 text-red-300 font-bold py-2 px-6 rounded-lg hover:bg-red-700/50 transition-colors">
                        Reset All Settings
                    </button>
                </footer>
            </div>
        </>
    );
};