
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, TextArea, ResultBox } from './common';
import { ApiKeyContext } from '../../contexts';

export const BrailleTranslator: React.FC = () => {
    const [text, setText] = useState('');
    const [braille, setBraille] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);

    const handleTranslate = async () => {
        if (!text.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Translate the following English text to Grade 1 Braille (unicode characters). Provide only the Braille translation characters.\n\nText: "${text}"`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setBraille(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="space-y-4">
            <TextArea value={text} onChange={e => setText(e.target.value)} placeholder="Enter text to translate to Braille..." className="h-32" />
            <Button onClick={handleTranslate} disabled={isLoading}>{isLoading ? 'Translating...' : 'Translate to Braille'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[8rem] text-2xl tracking-widest" copyText={braille}>{braille}</ResultBox>
        </div>
    );
};