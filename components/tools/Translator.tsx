
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext, ApiKeyContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

export const Translator: React.FC = () => {
    const [text, setText] = useLocalStorage('omnitool-translator-text', '');
    const [targetLanguage, setTargetLanguage] = useLocalStorage('omnitool-translator-lang', 'Spanish');
    const [translation, setTranslation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { saveItem } = useSaveItem();

    const handleTranslate = async () => {
        if (!text.trim()) return;

        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use the translator.");
            return;
        }

        setIsLoading(true);
        setTranslation('');
        setError(null);
        try {
            const prompt = `Translate the following text to ${targetLanguage}. Provide only the translation, with no additional commentary or explanations:\n\n"${text}"`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setTranslation(result);
        } catch (err) {
            console.error(err);
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && translation) {
            const contentToSave = `Original:\n${text}\n\nTranslation (${targetLanguage}):\n${translation}`;
            saveItem(tool.id, contentToSave);
        }
    };

    return (
        <div className="space-y-4">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to translate..."
                className="w-full h-32 bg-black/30 border-2 neon-border rounded-lg p-4 text-white focus:outline-none resize-none"
            />
            <div className="flex items-center gap-4">
                <span className="text-gray-300">Translate to:</span>
                <input
                    type="text"
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value)}
                    className="flex-grow bg-black/30 border-2 neon-border rounded-lg py-2 px-4 text-white focus:outline-none"
                />
                 <button
                    onClick={handleTranslate}
                    disabled={isLoading}
                    className="bg-[var(--primary-color)] text-black font-bold py-2 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all disabled:opacity-50"
                >
                    {isLoading ? 'Translating...' : 'Translate'}
                </button>
            </div>
            
            {error && (
                <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">
                    {error}
                </div>
            )}

            { (translation || isLoading) && (
                 <ResultBox className="min-h-[8rem] whitespace-pre-wrap" copyText={translation} onSave={handleSave}>
                    {isLoading ? <div className="text-gray-400">Generating translation...</div> : <p>{translation}</p>}
                </ResultBox>
            )}
        </div>
    );
};