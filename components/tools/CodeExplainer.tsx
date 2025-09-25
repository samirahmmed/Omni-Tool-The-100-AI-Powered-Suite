
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, TextArea, ResultBox } from './common';
import { ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

export const CodeExplainer: React.FC = () => {
    const [code, setCode] = useState('');
    const [explanation, setExplanation] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleExplain = async () => {
        if (!code.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Explain the following code snippet. Be clear and break it down into logical parts. Provide the explanation in ${language}:\n\n\`\`\`\n${code}\n\`\`\``;
            const result = await geminiService.generateContent(apiKey, prompt);
            setExplanation(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (tool && explanation) {
            saveItem(tool.id, `Code:\n${code}\n\nExplanation:\n${explanation}`, 'code');
        }
    };

    return (
        <div className="space-y-4">
            <TextArea value={code} onChange={e => setCode(e.target.value)} placeholder="Paste code snippet here..." className="h-48 font-roboto-mono" />
            <Button onClick={handleExplain} disabled={isLoading}>{isLoading ? 'Explaining...' : 'Explain Code'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[10rem] whitespace-pre-wrap" copyText={explanation} onSave={handleSave}>{explanation}</ResultBox>
        </div>
    );
};