import React, { useState } from 'react';
import { Button, TextArea, ResultBox } from './common';

type HashAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512';

const generateHash = async (algorithm: HashAlgorithm, text: string) => {
    try {
        const encoder = new TextEncoder();
        const data = encoder.encode(text);
        const hashBuffer = await crypto.subtle.digest(algorithm, data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {
        return "Error generating hash. Your browser may not support the Web Crypto API.";
    }
};

export const HashGenerator: React.FC = () => {
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [algorithm, setAlgorithm] = useState<HashAlgorithm>('SHA-256');

    const handleGenerate = async () => {
        const hash = await generateHash(algorithm, input);
        setOutput(hash);
    };

    return (
        <div className="space-y-4">
            <TextArea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text to hash..." className="h-32 font-roboto-mono" />
            <div className="flex gap-2">
                 <select value={algorithm} onChange={e => setAlgorithm(e.target.value as HashAlgorithm)} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                    <option value="SHA-256">SHA-256</option>
                    <option value="SHA-1">SHA-1</option>
                    <option value="SHA-384">SHA-384</option>
                    <option value="SHA-512">SHA-512</option>
                </select>
                <Button onClick={handleGenerate} className="text-base !w-auto px-6">Generate</Button>
            </div>
            <ResultBox className="min-h-[8rem] break-all font-roboto-mono" copyText={output}>{output}</ResultBox>
        </div>
    );
};
