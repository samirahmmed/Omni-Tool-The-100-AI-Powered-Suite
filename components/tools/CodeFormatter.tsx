
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { Button, TextArea, Input, CopyButton } from './common';
import { ApiKeyContext } from '../../contexts';

export const CodeFormatter: React.FC = () => {
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [formattedCode, setFormattedCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);

    const handleFormat = async () => {
        if (!code.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use this tool.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Format the following ${language} code. Only provide the formatted code in a single block, with no other text or explanation.\n\n\`\`\`${language}\n${code}\n\`\`\``;
            const result = await geminiService.generateContent(apiKey, prompt);
            // Clean up the response to get only the code
            const cleanedResult = result.replace(/```[a-z]*\n|```/g, '').trim();
            setFormattedCode(cleanedResult);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-4">
             <div className="flex gap-2">
                <Input value={language} onChange={e => setLanguage(e.target.value)} placeholder="e.g., javascript, python, css" />
                 <Button onClick={handleFormat} disabled={isLoading} className="text-base !w-auto px-6">{isLoading ? 'Formatting...' : 'Format'}</Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[60vh]">
                <TextArea value={code} onChange={e => setCode(e.target.value)} placeholder="Paste code to format..." className="h-full font-roboto-mono" />
                <div className="relative h-full">
                    <TextArea readOnly value={error || formattedCode} placeholder="Formatted code will appear here." className={`h-full font-roboto-mono ${error ? 'border-red-500 text-red-400' : ''}`} />
                    {!error && formattedCode && <CopyButton textToCopy={formattedCode} />}
                </div>
            </div>
        </div>
    );
};