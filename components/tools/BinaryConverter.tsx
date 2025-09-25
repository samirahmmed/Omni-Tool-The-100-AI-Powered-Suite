
import React, { useState } from 'react';
import { Button, TextArea, ResultBox } from './common';

export const BinaryConverter: React.FC = () => {
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');

    const textToBinary = () => {
        try {
            setOutput(input.split('').map(char => {
                return char.charCodeAt(0).toString(2).padStart(8, '0');
            }).join(' '));
        } catch (e) {
            setOutput('Error converting to binary.');
        }
    };
    
    const binaryToText = () => {
        try {
            setOutput(input.split(' ').map(bin => {
                return String.fromCharCode(parseInt(bin, 2));
            }).join(''));
        } catch (e) {
            setOutput('Invalid binary input.');
        }
    };

    return (
        <div className="space-y-4">
            <TextArea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text or binary code..." className="h-32 font-roboto-mono" />
            <div className="flex gap-4">
                <Button onClick={textToBinary} className="text-base">Text to Binary</Button>
                <Button onClick={binaryToText} className="text-base">Binary to Text</Button>
            </div>
            <ResultBox className="min-h-[8rem] break-all font-roboto-mono" copyText={output}>{output}</ResultBox>
        </div>
    );
};
