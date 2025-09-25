

import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, Input, TextArea, ResultBox } from './common';
import { ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

export const TravelItineraryPlanner: React.FC = () => {
    const [destination, setDestination] = useState('');
    const [duration, setDuration] = useState('');
    const [interests, setInterests] = useState('');
    const [itinerary, setItinerary] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleGenerate = async () => {
        if (!destination || !duration || !interests) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Create a travel itinerary with the following details. The entire plan must be in ${language}:\nDestination: ${destination}\nDuration: ${duration}\nInterests: ${interests}\n\nProvide a day-by-day plan with suggestions for activities, sights, and food.`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setItinerary(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && itinerary) {
            saveItem(tool.id, itinerary);
        }
    };

    return (
        <div className="space-y-4">
            <Input value={destination} onChange={e => setDestination(e.target.value)} placeholder="Destination (e.g., Paris, France)" />
            <Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="Duration (e.g., 5 days)" />
            <TextArea value={interests} onChange={e => setInterests(e.target.value)} placeholder="Interests (e.g., museums, hiking, local food)" className="h-24"/>
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Planning...' : 'Generate Itinerary'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[15rem] whitespace-pre-wrap" copyText={itinerary} onSave={handleSave}>{itinerary}</ResultBox>
        </div>
    );
};