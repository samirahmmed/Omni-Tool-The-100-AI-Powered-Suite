
import React, { useState, useContext } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { Button, Input, ResultBox } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';

interface DefinitionResult {
    word: string;
    type: string;
    definition: string;
    synonyms?: string[];
    antonyms?: string[];
}

export const Dictionary: React.FC = () => {
    const { state: word, setState: setWord, undo, redo, canUndo, canRedo } = useUndoableState('');
    const [history, setHistory] = useLocalStorage<string[]>('omnitool-dictionary-history', []);
    const [result, setResult] = useState<DefinitionResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = React.useContext(ToolContext);
    const { apiKey } = React.useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleDefine = async (term: string) => {
        if (!term.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use the dictionary.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        if (!history.includes(term)) {
            setHistory([term, ...history].slice(0, 10));
        }

        try {
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Provide a definition for the word "${term}". All parts of the definition (word, type, definition, synonyms, antonyms) should be in ${language}.`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            word: { type: Type.STRING },
                            type: { type: Type.STRING, description: "e.g., noun, verb, adjective" },
                            definition: { type: Type.STRING },
                            synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
                            antonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
                        }
                    }
                }
            });

            const jsonResult = JSON.parse(response.text);
            setResult(jsonResult);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleDefine(word);
    };

    const handleSave = () => {
        if (tool && result) {
            let content = `**${result.word}** (_${result.type}_)\n${result.definition}`;
            if (result.synonyms?.length) content += `\n\n**Synonyms:** ${result.synonyms.join(', ')}`;
            if (result.antonyms?.length) content += `\n**Antonyms:** ${result.antonyms.join(', ')}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-4">
            <form onSubmit={handleFormSubmit} className="flex gap-2">
                 <Input value={word} onChange={e => setWord(e.target.value)} placeholder="Enter a word..." />
                 <Button type="submit" disabled={isLoading} className="text-base !w-auto px-6">{isLoading ? '...' : 'Define'}</Button>
            </form>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            
            <ResultBox className="min-h-[10rem]" copyText={result?.definition} onSave={result ? handleSave : undefined}>
                {result ? (
                    <div className="space-y-2 text-left">
                        <h3 className="text-2xl font-bold neon-text">{result.word} <span className="text-lg italic text-gray-400">({result.type})</span></h3>
                        <p>{result.definition}</p>
                        {result.synonyms && result.synonyms.length > 0 && (
                            <p><strong className="text-gray-300">Synonyms:</strong> {result.synonyms.join(', ')}</p>
                        )}
                        {result.antonyms && result.antonyms.length > 0 && (
                             <p><strong className="text-gray-300">Antonyms:</strong> {result.antonyms.join(', ')}</p>
                        )}
                    </div>
                ) : isLoading ? (
                    <p>Defining...</p>
                ) : (
                    <p>Definition will appear here.</p>
                )}
            </ResultBox>

            {history.length > 0 && (
                <div>
                    <h4 className="text-sm font-semibold text-gray-400 mb-2">History</h4>
                    <div className="flex flex-wrap gap-2">
                        {history.map(h => (
                            <button key={h} onClick={() => { setWord(h); handleDefine(h); }} className="bg-white/5 px-2 py-1 rounded text-sm hover:bg-white/10">{h}</button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};