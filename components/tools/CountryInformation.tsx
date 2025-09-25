
import React, { useState, useContext } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Button, Input, ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';

interface CountryInfo {
    name: string;
    capital: string;
    population: string;
    language: string;
    currency: string;
    funFact: string;
}

export const CountryInformation: React.FC = () => {
    const [country, setCountry] = useState('');
    const [info, setInfo] = useState<CountryInfo | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useLocalStorage<string[]>('omnitool-country-history', []);
    const tool = React.useContext(ToolContext);
    const { apiKey } = React.useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleFetchInfo = async (term: string) => {
        if (!term.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setInfo(null);
        if (!history.includes(term)) {
            setHistory([term, ...history].slice(0, 10));
        }
        
        try {
             const ai = new GoogleGenAI({ apiKey });
             const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Provide key information about ${term}. All string values in the response JSON must be in ${language}.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            capital: { type: Type.STRING },
                            population: { type: Type.STRING },
                            language: { type: Type.STRING, description: "Primary official language" },
                            currency: { type: Type.STRING },
                            funFact: { type: Type.STRING },
                        }
                    }
                }
            });
            const jsonResult = JSON.parse(response.text);
            setInfo(jsonResult);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFetchInfo(country);
    };
    
    const handleSave = () => {
        if (tool && info) {
            const content = Object.entries(info).map(([key, value]) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}`).join('\n');
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-4">
            <form onSubmit={handleFormSubmit} className="flex gap-2">
                <Input value={country} onChange={e => setCountry(e.target.value)} placeholder="Enter a country name..." />
                <Button type="submit" disabled={isLoading} className="text-base !w-auto px-6">{isLoading ? 'Fetching...' : 'Get Info'}</Button>
            </form>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            
            <ResultBox className="min-h-[15rem]" copyText={info ? JSON.stringify(info, null, 2) : undefined} onSave={info ? handleSave : undefined}>
                {info && (
                    <div className="space-y-2 text-left">
                        <h3 className="text-2xl font-bold neon-text">{info.name}</h3>
                        <p><strong>Capital:</strong> {info.capital}</p>
                        <p><strong>Population:</strong> {info.population}</p>
                        <p><strong>Language:</strong> {info.language}</p>
                        <p><strong>Currency:</strong> {info.currency}</p>
                        <p className="pt-2 italic"><strong>Fun Fact:</strong> {info.funFact}</p>
                    </div>
                )}
                {isLoading && <p>Fetching information...</p>}
            </ResultBox>

            {history.length > 0 && (
                <div>
                    <h4 className="text-sm font-semibold text-gray-400 mb-2">History</h4>
                    <div className="flex flex-wrap gap-2">
                        {history.map(h => (
                            <button key={h} onClick={() => { setCountry(h); handleFetchInfo(h); }} className="bg-white/5 px-2 py-1 rounded text-sm hover:bg-white/10">{h}</button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};