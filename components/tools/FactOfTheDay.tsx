
import React, { useState, useCallback, useEffect, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ApiKeyContext, LanguageContext } from '../../contexts';

type FactCategory = 'Random' | 'Science' | 'History' | 'Technology' | 'Nature';

export const FactOfTheDay: React.FC = () => {
    const [factsHistory, setFactsHistory] = useState<string[]>([]);
    const [currentFactIndex, setCurrentFactIndex] = useState(-1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [category, setCategory] = useLocalStorage<FactCategory>('omnitool-fact-category', 'Random');
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);

    const fetchFact = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to get a fact.");
            setIsLoading(false);
            return;
        }
        try {
            const topic = category === 'Random' ? 'any topic' : category;
            const prompt = `Tell me a single, interesting, and verifiable fun fact about ${topic}. Provide only the fact itself, in ${language}, with no introductory text or quotation marks.`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setFactsHistory(prev => [...prev, result]);
            setCurrentFactIndex(prev => prev + 1);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    }, [category, apiKey, language]);

    useEffect(() => {
        setFactsHistory([]);
        setCurrentFactIndex(-1);
    }, [category, language]);

    useEffect(() => {
        if (factsHistory.length === 0) {
            fetchFact();
        }
    }, [factsHistory, fetchFact]);
    
    const handleNewFact = () => {
        if (currentFactIndex < factsHistory.length - 1) {
            setCurrentFactIndex(i => i + 1);
        } else {
            fetchFact();
        }
    };
    
    const handlePreviousFact = () => {
        if (currentFactIndex > 0) {
            setCurrentFactIndex(i => i - 1);
        }
    };

    const currentFact = factsHistory[currentFactIndex] || '';

    return (
        <div className="flex flex-col items-center space-y-4">
             <select value={category} onChange={e => setCategory(e.target.value as FactCategory)} className="w-full max-w-xs bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                {(['Random', 'Science', 'History', 'Technology', 'Nature'] as FactCategory[]).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <ResultBox className="min-h-[8rem] flex items-center justify-center text-center text-lg" copyText={currentFact}>
                {isLoading ? "Fetching a fact..." : error ? error : currentFact}
            </ResultBox>
            <div className="flex gap-2">
                 <Button onClick={handlePreviousFact} disabled={isLoading || currentFactIndex <= 0} className="max-w-xs !bg-white/10 text-white">Previous Fact</Button>
                 <Button onClick={handleNewFact} disabled={isLoading} className="max-w-xs">Get New Fact</Button>
            </div>
        </div>
    );
};