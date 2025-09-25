
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, TextArea, ResultBox } from './common';
import { ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

export const DreamInterpreter: React.FC = () => {
    const [dream, setDream] = useState('');
    const [interpretation, setInterpretation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleInterpret = async () => {
        if (!dream.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Act as a dream interpreter. Provide a thoughtful and insightful interpretation of the following dream in ${language}:\n\n"${dream}"`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setInterpretation(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (tool && interpretation) {
            saveItem(tool.id, `Dream: ${dream}\n\nInterpretation:\n${interpretation}`);
        }
    };

    return (
        <div className="space-y-4">
            <TextArea value={dream} onChange={e => setDream(e.target.value)} placeholder="Describe your dream here..." className="h-48" />
            <Button onClick={handleInterpret} disabled={isLoading}>{isLoading ? 'Interpreting...' : 'Interpret Dream'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[10rem] whitespace-pre-wrap" copyText={interpretation} onSave={handleSave}>{interpretation}</ResultBox>
        </div>
    );
};