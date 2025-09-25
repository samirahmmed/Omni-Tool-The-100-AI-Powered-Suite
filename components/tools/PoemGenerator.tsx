
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, Input, ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

export const PoemGenerator: React.FC = () => {
    const [prompt, setPrompt] = useLocalStorage('omnitool-poem-prompt', '');
    const [poem, setPoem] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const fullPrompt = `Write a short, elegant poem about: ${prompt}. The poem must be in ${language}.`;
            const result = await geminiService.generateContent(apiKey, fullPrompt);
            setPoem(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && poem) {
            saveItem(tool.id, poem);
        }
    };

    return (
        <div className="space-y-4">
            <Input value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="What should the poem be about?" />
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Generating...' : 'Generate Poem'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[15rem] whitespace-pre-wrap" copyText={poem} onSave={handleSave}>{poem}</ResultBox>
        </div>
    );
};