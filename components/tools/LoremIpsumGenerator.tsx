import React, { useState, useCallback, useContext } from 'react';
import { Icons } from '../Icons';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ResultBox } from './common';
import { ToolContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

const LOREM_WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum".split(" ");

const generateParagraph = (wordCount: number) => {
    let paragraph = '';
    for (let i = 0; i < wordCount; i++) {
        paragraph += LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)] + ' ';
    }
    return paragraph.trim().charAt(0).toUpperCase() + paragraph.slice(1) + '.';
};


export const LoremIpsumGenerator: React.FC = () => {
    const [paragraphs, setParagraphs] = useLocalStorage('omnitool-lorem-paragraphs', 3);
    const [generatedText, setGeneratedText] = useState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const generateText = useCallback(() => {
        let text = '';
        for (let i = 0; i < paragraphs; i++) {
            const wordCount = Math.floor(Math.random() * 40) + 60; // 60-100 words per paragraph
            text += generateParagraph(wordCount) + '\n\n';
        }
        setGeneratedText(text.trim());
    }, [paragraphs]);

    const handleSave = () => {
        if(tool && generatedText) {
            saveItem(tool.id, generatedText);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <label htmlFor="paragraphs" className="text-white">Number of Paragraphs:</label>
                <input
                    id="paragraphs"
                    type="number"
                    min="1"
                    max="50"
                    value={paragraphs}
                    onChange={(e) => setParagraphs(Number(e.target.value))}
                    className="w-24 bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"
                />
                 <button onClick={generateText} className="bg-[var(--primary-color)] text-black font-bold py-2 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all">
                    Generate
                </button>
            </div>
            
            <ResultBox 
                className="h-80 overflow-y-auto whitespace-pre-wrap" 
                copyText={generatedText}
                onSave={handleSave}
            >
                {generatedText || "Generated text will appear here..."}
            </ResultBox>
        </div>
    );
};
