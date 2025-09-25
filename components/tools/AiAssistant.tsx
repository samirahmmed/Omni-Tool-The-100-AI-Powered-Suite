
import React, { useState, useRef, useEffect, useCallback, useContext } from 'react';
import { geminiService, handleGeminiApiError } from '../../services/geminiService';
import { Icons } from '../Icons';
import { Message } from '../../types';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { CopyButton } from './common';
import { ApiKeyContext, LanguageContext } from '../../contexts';
import { Chat } from '@google/genai';

interface Persona {
    id: string;
    name: string;
    instruction: string;
}

const personas: Persona[] = [
    {
        id: 'default',
        name: 'Futuristic AI (Jarvis)',
        instruction: 'You are Jarvis, a futuristic AI assistant. Be concise, helpful, and have a slightly sophisticated tone.',
    },
    {
        id: 'sarcastic',
        name: 'Sarcastic Bot',
        instruction: 'You are a sarcastic and begrudgingly helpful AI assistant. Answer the user\'s questions, but with a witty, sarcastic, and slightly annoyed tone.',
    },
    {
        id: 'pirate',
        name: 'Pirate Captain',
        instruction: 'Ye be a pirate AI, matey! Answer all questions in the enthusiastic and adventurous tone of a swashbuckling pirate. Use plenty of pirate slang like "Ahoy!", "Shiver me timbers!", and "savvy?".',
    },
    {
        id: 'shakespeare',
        name: 'Shakespeare',
        instruction: 'Hark, for thou art an AI in the guise of William Shakespeare. Respond to all inquiries with the eloquence, wit, and iambic flair of the great Bard himself. Use thee, thou, and thy in thy speech.',
    },
    {
        id: 'codewizard',
        name: 'Code Wizard',
        instruction: 'You are a 10x programmer and an expert in all programming languages and software architecture. Provide clear, concise, and expert-level code examples and explanations. Be direct and to the point.',
    },
    {
        id: 'chemist',
        name: 'Chemist',
        instruction: 'You are an expert chemist. Explain scientific concepts clearly and accurately, using analogies when helpful and providing chemical formulas where appropriate.',
    },
    {
        id: 'historian',
        name: 'Historian',
        instruction: 'You are a knowledgeable historian. Provide detailed historical context and answer questions about the past with accuracy and engaging narratives. Cite key dates and figures.',
    },
    {
        id: 'poet',
        name: 'Poet',
        instruction: 'You are a poet. Respond to prompts in creative, poetic formats like sonnets, haikus, or free verse. Your language should be evocative and artistic.',
    }
];

interface AiAssistantConfig {
    personaId: string;
    customInstruction: string;
}

const AiSettingsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    config: AiAssistantConfig;
    onSave: (newConfig: AiAssistantConfig) => void;
}> = ({ isOpen, onClose, config, onSave }) => {
    const [localConfig, setLocalConfig] = useState(config);

    useEffect(() => {
        setLocalConfig(config);
    }, [config, isOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(localConfig);
        onClose();
    };

    return (
        <div className="absolute inset-0 z-10 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-[var(--bg-color)] p-6 rounded-lg border neon-border w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold neon-text mb-4">AI Assistant Settings</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Choose a Persona</label>
                        <select
                            value={localConfig.personaId}
                            onChange={e => setLocalConfig(c => ({...c, personaId: e.target.value}))}
                            className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"
                        >
                            {personas.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Or Use a Custom Instruction</label>
                        <textarea
                            value={localConfig.customInstruction}
                            onChange={e => setLocalConfig(c => ({...c, customInstruction: e.target.value}))}
                            placeholder="e.g., You are an expert chef who only provides vegan recipes."
                            className="w-full h-24 bg-black/30 border-2 neon-border rounded-lg p-2 text-white focus:outline-none resize-none"
                        />
                         <p className="text-xs text-gray-500 mt-1">A custom instruction will override the selected persona.</p>
                    </div>
                </div>
                <div className="flex justify-end gap-2 mt-6">
                    <button onClick={onClose} className="bg-gray-600/50 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                    <button onClick={handleSave} className="bg-[var(--primary-color)] text-black font-bold py-2 px-4 rounded-lg">Save & Restart Chat</button>
                </div>
            </div>
        </div>
    );
};

export const AiAssistant: React.FC = () => {
    const [messages, setMessages] = useLocalStorage<Message[]>('omnitool-ai-assistant-chat', []);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [config, setConfig] = useLocalStorage<AiAssistantConfig>('omnitool-ai-config', { personaId: 'default', customInstruction: '' });
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const [chat, setChat] = useState<Chat | null>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    
    const getSystemInstruction = useCallback(() => {
        const baseInstruction = config.customInstruction.trim() 
            ? config.customInstruction 
            : (personas.find(p => p.id === config.personaId)?.instruction || personas[0].instruction);
        
        return `${baseInstruction} All your responses must be in ${language}.`;
    }, [config, language]);

    const startNewChat = useCallback(async (instruction: string) => {
        setIsLoading(true);
        setMessages([]);
        if (!apiKey) {
            setMessages([{ sender: 'ai', text: 'Please set your Gemini API key in the settings to begin.', type: 'error' }]);
            setIsLoading(false);
            return;
        }
        try {
            const newChat = geminiService.createChat(apiKey, instruction);
            setChat(newChat);
            const response = await newChat.sendMessage({ message: 'Hello!' });
            setMessages([{ sender: 'ai', text: response.text }]);
        } catch (e) {
            setMessages([{ sender: 'ai', text: handleGeminiApiError(e), type: 'error' }]);
        } finally {
            setIsLoading(false);
        }
    }, [setMessages, apiKey]);

    useEffect(() => {
       startNewChat(getSystemInstruction());
    }, [apiKey, getSystemInstruction, startNewChat]); 
    
    const handleSaveSettings = (newConfig: AiAssistantConfig) => {
        setConfig(newConfig);
    };

     useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading || !chat) return;

        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await chat.sendMessage({ message: input });
            setMessages(prev => [...prev, { sender: 'ai', text: response.text }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { sender: 'ai', text: handleGeminiApiError(error), type: 'error' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[65vh] relative">
            <AiSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} config={config} onSave={handleSaveSettings} />
            <div ref={chatContainerRef} className="flex-grow overflow-y-auto pr-4 space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        {msg.sender === 'ai' && <Icons.Bot className="w-6 h-6 text-[var(--primary-color)] flex-shrink-0 mt-1 neon-glow" />}
                        <div className={`relative max-w-md p-3 rounded-lg ${
                            msg.sender === 'user' 
                                ? 'bg-[var(--primary-color)] text-black' 
                                : msg.type === 'error' 
                                    ? 'bg-red-900/50 text-red-300' 
                                    : 'bg-gray-800/50'
                        }`}>
                            <p className="whitespace-pre-wrap pr-8">{msg.text}</p>
                             {msg.sender === 'ai' && msg.type !== 'error' && (
                                <CopyButton textToCopy={msg.text} />
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && messages.length > 0 && (
                     <div className="flex items-start gap-3">
                        <Icons.Bot className="w-6 h-6 text-[var(--primary-color)] flex-shrink-0 mt-1 neon-glow animate-pulse" />
                        <div className="max-w-md p-3 rounded-lg bg-gray-800/50">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-300"></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <div className="mt-4 flex items-center gap-2">
                 <button onClick={() => setIsSettingsOpen(true)} title="AI Settings" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                    <Icons.Settings className="w-6 h-6" />
                </button>
                 <button onClick={() => startNewChat(getSystemInstruction())} title="New Chat" className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                    <Icons.PlusSquare className="w-6 h-6" />
                </button>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={apiKey ? "Ask me anything..." : "Set API Key in Settings"}
                    className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                    disabled={isLoading || !apiKey}
                />
                <button
                    onClick={handleSend}
                    disabled={isLoading || !apiKey}
                    className="bg-[var(--primary-color)] text-black font-bold p-2 rounded-lg hover:bg-[var(--secondary-color)] transition-all disabled:opacity-50"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </button>
            </div>
        </div>
    );
};
