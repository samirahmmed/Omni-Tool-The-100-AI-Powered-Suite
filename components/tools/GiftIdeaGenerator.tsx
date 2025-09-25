
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, Input, TextArea, ResultBox } from './common';
import { ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

export const GiftIdeaGenerator: React.FC = () => {
    const [occasion, setOccasion] = useState('');
    const [recipient, setRecipient] = useState('');
    const [interests, setInterests] = useState('');
    const [ideas, setIdeas] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleGenerate = async () => {
        if (!occasion || !recipient || !interests) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Generate a list of 5 creative gift ideas for the following situation. Provide the response in ${language}:\nOccasion: ${occasion}\nRecipient: ${recipient}\nInterests: ${interests}\n\nFormat the output as a numbered list.`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setIdeas(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (tool && ideas) {
            saveItem(tool.id, ideas);
        }
    };

    return (
        <div className="space-y-4">
            <Input value={occasion} onChange={e => setOccasion(e.target.value)} placeholder="Occasion (e.g., Birthday, Anniversary)" />
            <Input value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="Recipient (e.g., Mom, Friend, Partner)" />
            <TextArea value={interests} onChange={e => setInterests(e.target.value)} placeholder="Recipient's Interests (e.g., hiking, cooking, sci-fi movies)" className="h-24"/>
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Generating...' : 'Get Gift Ideas'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[10rem] whitespace-pre-wrap" copyText={ideas} onSave={handleSave}>{ideas}</ResultBox>
        </div>
    );
};