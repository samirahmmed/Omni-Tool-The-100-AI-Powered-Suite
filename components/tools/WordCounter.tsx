import React, { useMemo, useContext } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

export const WordCounter: React.FC = () => {
    const [text, setText] = useLocalStorage('omnitool-wordcounter-text', '');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const stats = useMemo(() => {
        const trimmedText = text.trim();
        if (!trimmedText) {
            return { words: 0, characters: 0, sentences: 0, paragraphs: 0, readingTime: '0 min' };
        }
        
        const words = trimmedText.split(/\s+/).filter(Boolean).length;
        const characters = text.length;
        const sentences = (text.match(/[.!?]+(\s|$)/g) || []).length;
        const paragraphs = text.split(/\n+/).filter(p => p.trim().length > 0).length;
        const readingTime = Math.ceil(words / 200); // Average reading speed 200 wpm

        return { words, characters, sentences, paragraphs, readingTime: `${readingTime} min` };
    }, [text]);

    const handleSave = () => {
        if(tool && text.trim()) {
            const content = `Word Count Analysis:\n- Words: ${stats.words}\n- Characters: ${stats.characters}\n- Sentences: ${stats.sentences}\n- Paragraphs: ${stats.paragraphs}\n- Reading Time: ${stats.readingTime}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-4">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Start typing or paste your text here..."
                className="w-full h-64 bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] resize-y"
            />
             <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                    <h4 className="text-sm text-gray-400">Words</h4>
                    <p className="text-3xl font-bold neon-text font-roboto-mono">{stats.words}</p>
                </div>
                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                    <h4 className="text-sm text-gray-400">Characters</h4>
                    <p className="text-3xl font-bold neon-text font-roboto-mono">{stats.characters}</p>
                </div>
                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                    <h4 className="text-sm text-gray-400">Sentences</h4>
                    <p className="text-3xl font-bold neon-text font-roboto-mono">{stats.sentences}</p>
                </div>
                 <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                    <h4 className="text-sm text-gray-400">Paragraphs</h4>
                    <p className="text-3xl font-bold neon-text font-roboto-mono">{stats.paragraphs}</p>
                </div>
                 <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                    <h4 className="text-sm text-gray-400">Reading Time</h4>
                    <p className="text-3xl font-bold neon-text font-roboto-mono">{stats.readingTime}</p>
                </div>
            </div>
             <button onClick={handleSave} disabled={!text.trim()} className="w-full bg-white/10 text-white font-bold py-2 px-6 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-50">
                Save Analysis
            </button>
        </div>
    );
};