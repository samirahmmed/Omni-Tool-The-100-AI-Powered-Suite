
import React, { useState } from 'react';
import { Button, TextArea, ResultBox } from './common';

const MORSE_CODE: { [key: string]: string } = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--', 'Z': '--..',
    '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '0': '-----',
    ' ': '/'
};

const REVERSE_MORSE = Object.entries(MORSE_CODE).reduce((acc, [key, value]) => ({ ...acc, [value]: key }), {});

export const MorseCodeTranslator: React.FC = () => {
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');

    const textToMorse = () => {
        setOutput(input.toUpperCase().split('').map(char => MORSE_CODE[char] || '').join(' '));
    };

    const morseToText = () => {
        setOutput(input.split(' ').map(code => REVERSE_MORSE[code] || '').join(''));
    };

    return (
        <div className="space-y-4">
            <TextArea value={input} onChange={e => setInput(e.target.value)} placeholder="Enter text or Morse code..." className="h-32" />
            <div className="flex gap-4">
                <Button onClick={textToMorse} className="text-base">Text to Morse</Button>
                <Button onClick={morseToText} className="text-base">Morse to Text</Button>
            </div>
            <ResultBox className="min-h-[8rem]" copyText={output}>{output}</ResultBox>
        </div>
    );
};
