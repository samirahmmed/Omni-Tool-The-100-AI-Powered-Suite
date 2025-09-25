

import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, TextArea, ResultBox } from './common';
import { ApiKeyContext, LanguageContext } from '../../contexts';

export const SentimentAnalysis: React.FC = () => {
    const [text, setText] = useState('');
    const [sentiment, setSentiment] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);

    const handleAnalyze = async () => {
        if (!text.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Analyze the sentiment of the following text. Respond with only one word (Positive, Negative, or Neutral), translated into ${language}.\n\nText: "${text}"`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setSentiment(result.trim());
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    // Note: The color logic might not work perfectly for all languages, but it's a reasonable heuristic.
    const sentimentColor = sentiment.toLowerCase().includes('posit') ? 'text-green-400'
                         : sentiment.toLowerCase().includes('negat') ? 'text-red-400'
                         : 'text-yellow-400';

    return (
        <div className="space-y-4">
            <TextArea value={text} onChange={e => setText(e.target.value)} placeholder="Enter text to analyze..." className="h-48" />
            <Button onClick={handleAnalyze} disabled={isLoading}>{isLoading ? 'Analyzing...' : 'Analyze Sentiment'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            {sentiment && !isLoading && (
                 <ResultBox className="text-center">
                    <h3 className={`text-4xl font-bold ${sentimentColor}`}>{sentiment}</h3>
                 </ResultBox>
            )}
        </div>
    );
};