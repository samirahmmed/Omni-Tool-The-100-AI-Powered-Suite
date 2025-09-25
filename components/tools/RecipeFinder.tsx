
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, Input, ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

export const RecipeFinder: React.FC = () => {
    const [ingredients, setIngredients] = useLocalStorage('omnitool-recipe-ingredients', '');
    const [recipe, setRecipe] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleFind = async () => {
        if (!ingredients.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Find a simple recipe that primarily uses the following ingredients: ${ingredients}. Please provide the recipe name, a list of ingredients, and step-by-step instructions. The entire response must be in ${language}.`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setRecipe(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && recipe) {
            saveItem(tool.id, recipe);
        }
    };

    return (
        <div className="space-y-4">
            <Input value={ingredients} onChange={e => setIngredients(e.target.value)} placeholder="Enter ingredients (e.g., chicken, rice, broccoli)" />
            <Button onClick={handleFind} disabled={isLoading}>{isLoading ? 'Finding...' : 'Find Recipe'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[15rem] whitespace-pre-wrap" copyText={recipe} onSave={handleSave}>{recipe}</ResultBox>
        </div>
    );
};