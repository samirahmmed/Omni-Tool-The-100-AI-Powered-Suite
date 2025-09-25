import React, { useState } from 'react';
import { Icons } from '../Icons';

const CaseButton: React.FC<{ onClick: () => void, children: React.ReactNode }> = ({ onClick, children }) => (
    <button
        onClick={onClick}
        className="w-full bg-white/10 text-white font-bold py-2 px-4 rounded-lg hover:bg-[var(--primary-color)] hover:text-black transition-all"
    >
        {children}
    </button>
);

export const CaseConverter: React.FC = () => {
    const [text, setText] = useState('');
    const [copied, setCopied] = useState(false);

    const toSentenceCase = () => setText(t => t.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase()));
    const toLowerCase = () => setText(t => t.toLowerCase());
    const toUpperCase = () => setText(t => t.toUpperCase());
    const toTitleCase = () => setText(t => t.toLowerCase().replace(/\b\w/g, s => s.toUpperCase()));
    const toAlternatingCase = () => setText(t => t.split('').map((c, i) => i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()).join(''));

    const copyToClipboard = () => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-4">
            <div className="relative">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type or paste your text here..."
                    className="w-full h-48 bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none resize-y"
                />
                <div className="absolute top-3 right-3 flex gap-2">
                    <button onClick={copyToClipboard} className="p-2 rounded-md hover:bg-white/10 text-[var(--primary-color)] disabled:opacity-50" disabled={!text}>
                        {copied ? 'Copied!' : <Icons.Clipboard className="w-5 h-5" />}
                    </button>
                    <button onClick={() => setText('')} className="p-2 rounded-md hover:bg-white/10 text-red-400 disabled:opacity-50" disabled={!text}>
                        <Icons.X className="w-5 h-5" />
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                <CaseButton onClick={toSentenceCase}>Sentence case</CaseButton>
                <CaseButton onClick={toLowerCase}>lower case</CaseButton>
                <CaseButton onClick={toUpperCase}>UPPER CASE</CaseButton>
                <CaseButton onClick={toTitleCase}>Title Case</CaseButton>
                <CaseButton onClick={toAlternatingCase}>aLtErNaTiNg cAsE</CaseButton>
            </div>
        </div>
    );
};
