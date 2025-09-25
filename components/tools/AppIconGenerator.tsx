

import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, Input } from './common';
import { Icons } from '../Icons';
import { ApiKeyContext } from '../../contexts';

export const AppIconGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('A futuristic neon brain icon with circuit patterns, representing an AI-powered multi-tool suite. Clean lines, vector style, dark background.');
    const [image, setImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setImage(null);
        try {
            const result = await geminiService.generateImage(apiKey, prompt);
            setImage(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="space-y-4">
            <Input value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Describe the icon..." />
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Generating...' : 'Generate Icon'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <div className="min-h-[15rem] w-full max-w-md mx-auto flex items-center justify-center bg-black/20 p-4 rounded-lg">
                {isLoading && <Icons.Spinner className="w-12 h-12 animate-spin text-[var(--primary-color)]" />}
                {image && <img src={image} alt="Generated icon" className="max-w-full max-h-80 rounded-lg" />}
            </div>
        </div>
    );
};