
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, Input, ResultBox } from './common';
import { Icons } from '../Icons';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext, ApiKeyContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

export const LogoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useLocalStorage('omnitool-logo-prompt', '');
    const [image, setImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { saveItem } = useSaveItem();

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to generate logos.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setImage(null);
        try {
            const fullPrompt = `Minimalist vector logo of ${prompt}, clean background, studio quality, professional design`;
            const result = await geminiService.generateImage(apiKey, fullPrompt);
            setImage(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (tool && image) {
            saveItem(tool.id, image, 'image');
        }
    };

    return (
        <div className="space-y-4">
            <Input value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g., a wolf howling at a neon moon" />
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Generating...' : 'Generate Logo'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[15rem] flex items-center justify-center" onSave={handleSave} copyText={image || undefined}>
                {isLoading && <Icons.Spinner className="w-12 h-12 animate-spin text-[var(--primary-color)]" />}
                {image && <img src={image} alt="Generated logo" className="max-w-full max-h-80 rounded-lg" />}
            </ResultBox>
        </div>
    );
};