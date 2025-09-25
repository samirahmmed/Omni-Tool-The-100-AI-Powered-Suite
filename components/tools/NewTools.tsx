
import React, { useState, useMemo, useRef, useEffect, useCallback, useContext } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { geminiService } from '../../services/geminiService';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';
import { Button, Input, TextArea, ResultBox, CopyButton } from './common';
import { Icons } from '../Icons';
import { GifResult, YoutubeVideo } from '../../types';

// 1. Text Encoding Converter
export const TextEncodingConverter: React.FC = () => {
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');

    const handleConvert = (type: 'toHex' | 'fromHex' | 'toBase64' | 'fromBase64') => {
        try {
            switch (type) {
                case 'toHex':
                    setOutput(Array.from(new TextEncoder().encode(input)).map(b => b.toString(16).padStart(2, '0')).join(''));
                    break;
                case 'fromHex':
                    setOutput(new TextDecoder().decode(new Uint8Array(input.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)))));
                    break;
                case 'toBase64':
                    setOutput(btoa(input));
                    break;
                case 'fromBase64':
                    setOutput(atob(input));
                    break;
            }
        } catch (e) {
            setOutput('Error during conversion.');
        }
    };
    return (
        <div className="space-y-4">
            <TextArea value={input} onChange={e => setInput(e.target.value)} placeholder="Input" className="h-32 font-roboto-mono" />
            <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => handleConvert('toHex')} className="text-sm">To Hex</Button>
                <Button onClick={() => handleConvert('fromHex')} className="text-sm">From Hex</Button>
                <Button onClick={() => handleConvert('toBase64')} className="text-sm">To Base64</Button>
                <Button onClick={() => handleConvert('fromBase64')} className="text-sm">From Base64</Button>
            </div>
            <ResultBox className="min-h-[8rem] break-all font-roboto-mono" copyText={output}>{output}</ResultBox>
        </div>
    );
};

// 2. JSON to CSV Converter
export const JsonToCsvConverter: React.FC = () => {
    const [jsonInput, setJsonInput] = useState('');
    const [csvOutput, setCsvOutput] = useState('');

    const convert = () => {
        try {
            const data = JSON.parse(jsonInput);
            if (!Array.isArray(data) || data.length === 0) {
                setCsvOutput('Error: Input must be a non-empty array of objects.');
                return;
            }
            const headers = Object.keys(data[0]);
            const csvRows = [
                headers.join(','),
                ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
            ];
            setCsvOutput(csvRows.join('\n'));
        } catch (e) {
            setCsvOutput('Error: Invalid JSON input.');
        }
    };

    return (
        <div className="space-y-4">
            <TextArea value={jsonInput} onChange={e => setJsonInput(e.target.value)} placeholder='[{"col1": "a", "col2": "b"}]' className="h-40 font-roboto-mono" />
            <Button onClick={convert}>Convert</Button>
            <ResultBox className="min-h-[10rem] whitespace-pre-wrap font-roboto-mono" copyText={csvOutput}>{csvOutput}</ResultBox>
        </div>
    );
};

// 3. Image Color Extractor
export const ImageColorExtractor: React.FC = () => {
    const [image, setImage] = useState<string | null>(null);
    const [palette, setPalette] = useState<string[]>([]);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = event => setImage(event.target?.result as string);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const extractColors = () => {
        if (!image || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const img = new Image();
        img.src = image;
        img.onload = () => {
            canvas.width = 100;
            canvas.height = 100;
            ctx.drawImage(img, 0, 0, 100, 100);
            const imageData = ctx.getImageData(0, 0, 100, 100).data;
            const colorCounts: { [key: string]: number } = {};
            for (let i = 0; i < imageData.length; i += 4 * 5) { // Sample pixels
                const color = `rgb(${imageData[i]}, ${imageData[i + 1]}, ${imageData[i + 2]})`;
                colorCounts[color] = (colorCounts[color] || 0) + 1;
            }
            const sortedColors = Object.keys(colorCounts).sort((a, b) => colorCounts[b] - colorCounts[a]);
            setPalette(sortedColors.slice(0, 5));
        };
    };
    
     const handleSave = () => {
        if (tool && palette.length > 0) {
            saveItem(tool.id, JSON.stringify(palette), 'colors');
        }
    };

    return (
        <div className="space-y-4">
            <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary-color)] file:text-black hover:file:bg-[var(--secondary-color)]" />
            <div className="flex gap-2">
                <Button onClick={extractColors} disabled={!image}>Extract Colors</Button>
                {palette.length > 0 && <Button onClick={handleSave} className="!w-auto px-4">Save</Button>}
            </div>
            <canvas ref={canvasRef} className="hidden"></canvas>
            <div className="flex gap-2">
                {palette.map(color => (
                    <div key={color} className="w-16 h-16 rounded" style={{ backgroundColor: color }}></div>
                ))}
            </div>
        </div>
    );
};

// 4. Text Repeater
export const TextRepeater: React.FC = () => {
    const [text, setText] = useState('');
    const [count, setCount] = useState(10);
    const repeatedText = useMemo(() => text.repeat(count), [text, count]);

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Input value={text} onChange={e => setText(e.target.value)} placeholder="Text to repeat" />
                <Input type="number" value={count} onChange={e => setCount(Number(e.target.value))} className="w-24" />
            </div>
            <ResultBox className="min-h-[10rem] break-all" copyText={repeatedText}>{repeatedText}</ResultBox>
        </div>
    );
};

// 5. Time Duration Calculator
export const TimeDurationCalculator: React.FC = () => {
    const [start, setStart] = useState('09:00');
    const [end, setEnd] = useState('17:00');
    const duration = useMemo(() => {
        const startTime = new Date(`1970-01-01T${start}`);
        const endTime = new Date(`1970-01-01T${end}`);
        let diff = endTime.getTime() - startTime.getTime();
        if (diff < 0) diff += 24 * 60 * 60 * 1000;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours} hours, ${minutes} minutes`;
    }, [start, end]);
    return (
        <div className="space-y-4">
            <div className="flex gap-4">
                <Input type="time" value={start} onChange={e => setStart(e.target.value)} />
                <Input type="time" value={end} onChange={e => setEnd(e.target.value)} />
            </div>
            <ResultBox className="text-center"><p className="text-2xl font-roboto-mono">{duration}</p></ResultBox>
        </div>
    );
};

// 6. Tally Counter
export const TallyCounter: React.FC = () => {
    const [count, setCount] = useLocalStorage('omnitool-tally', 0);
    return (
        <div className="flex flex-col items-center space-y-4">
            <p className="text-9xl font-roboto-mono neon-text">{count}</p>
            <div className="flex gap-2">
                <Button onClick={() => setCount(c => c + 1)} className="!w-32 text-4xl">+</Button>
                <Button onClick={() => setCount(c => c - 1)} className="!w-32 text-4xl">-</Button>
            </div>
            <Button onClick={() => setCount(0)} className="!w-64 !bg-red-600/80">Reset</Button>
        </div>
    );
};

// 7. Voice Memo
export const VoiceMemo: React.FC = () => {
    const [recording, setRecording] = useState(false);
    const [audioURL, setAudioURL] = useState('');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameRef = useRef<number | null>(null);

    const draw = () => {
        if (!analyserRef.current || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteTimeDomainData(dataArray);

        ctx.fillStyle = 'var(--bg-color)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'var(--primary-color)';
        ctx.beginPath();
        const sliceWidth = canvas.width * 1.0 / dataArray.length;
        let x = 0;
        for (let i = 0; i < dataArray.length; i++) {
            const v = dataArray[i] / 128.0;
            const y = v * canvas.height / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            x += sliceWidth;
        }
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        animationFrameRef.current = requestAnimationFrame(draw);
    };

    const start = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.start();
        const audioChunks: Blob[] = [];
        mediaRecorderRef.current.addEventListener("dataavailable", event => audioChunks.push(event.data));
        mediaRecorderRef.current.addEventListener("stop", () => {
            const audioBlob = new Blob(audioChunks);
            const url = URL.createObjectURL(audioBlob);
            setAudioURL(url);
            stream.getTracks().forEach(track => track.stop());
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            audioContextRef.current?.close();
        });
        
        // Setup visualizer
        audioContextRef.current = new AudioContext();
        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);
        draw();

        setRecording(true);
    };

    const stop = () => {
        mediaRecorderRef.current?.stop();
        setRecording(false);
    };

    return (
        <div className="flex flex-col items-center space-y-4">
            <canvas ref={canvasRef} width="300" height="100" className="bg-black/20 rounded-lg"></canvas>
            <Button onClick={recording ? stop : start} className={recording ? '!bg-red-600' : ''}>
                {recording ? 'Stop Recording' : 'Start Recording'}
            </Button>
            {audioURL && <audio src={audioURL} controls className="w-full" />}
        </div>
    );
};

// 8. Image Filters
export const ImageFilters: React.FC = () => {
    const [image, setImage] = useState<string | null>(null);
    const [filter, setFilter] = useState('none');
    const filters = ['none', 'grayscale(100%)', 'sepia(100%)', 'invert(100%)', 'blur(5px)', 'contrast(200%)'];
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleSave = () => {
        if (!image || !canvasRef.current || !tool) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = image;
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.filter = filter;
            ctx.drawImage(img, 0, 0);
            const dataUrl = canvas.toDataURL('image/png');
            saveItem(tool.id, dataUrl, 'image');
        };
    };

    return (
        <div className="space-y-4">
            <input type="file" accept="image/*" onChange={e => e.target.files && setImage(URL.createObjectURL(e.target.files[0]))} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary-color)] file:text-black hover:file:bg-[var(--secondary-color)]" />
            <div className="flex gap-2">
                <select onChange={e => setFilter(e.target.value)} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                    {filters.map(f => <option key={f} value={f}>{f.split('(')[0]}</option>)}
                </select>
                {image && <Button onClick={handleSave} className="!w-auto px-4">Save</Button>}
            </div>
            {image && <img src={image} style={{ filter }} alt="Filtered" className="max-w-full rounded" />}
            <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
    );
};

// 9. Color Blender
export const ColorBlender: React.FC = () => {
    const [color1, setColor1] = useState('#00ffff');
    const [color2, setColor2] = useState('#ff00ff');
    const [ratio, setRatio] = useState(0.5);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const blendedColor = useMemo(() => {
        const c1 = color1.substring(1).match(/.{2}/g)!.map(hex => parseInt(hex, 16));
        const c2 = color2.substring(1).match(/.{2}/g)!.map(hex => parseInt(hex, 16));
        const blended = c1.map((c, i) => Math.round(c * (1 - ratio) + c2[i] * ratio));
        return '#' + blended.map(c => c.toString(16).padStart(2, '0')).join('');
    }, [color1, color2, ratio]);
    
    const handleSave = () => {
        if(tool) saveItem(tool.id, JSON.stringify([blendedColor]), 'colors');
    }

    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="flex gap-4">
                <input type="color" value={color1} onChange={e => setColor1(e.target.value)} className="w-24 h-24 bg-transparent"/>
                <input type="color" value={color2} onChange={e => setColor2(e.target.value)} className="w-24 h-24 bg-transparent"/>
            </div>
            <input type="range" min="0" max="1" step="0.01" value={ratio} onChange={e => setRatio(Number(e.target.value))} className="w-full" />
            <div className="w-full h-24 rounded" style={{ background: blendedColor }}></div>
            <ResultBox copyText={blendedColor} onSave={handleSave} className="font-roboto-mono">{blendedColor}</ResultBox>
        </div>
    );
};

// 10. Caesar Cipher
export const CaesarCipher: React.FC = () => {
    const [input, setInput] = useState('');
    const [shift, setShift] = useState(3);
    const [output, setOutput] = useState('');

    const cipher = (isEncrypt: boolean) => {
        const newText = input.split('').map(char => {
            const code = char.charCodeAt(0);
            if (code >= 65 && code <= 90) { // Uppercase
                return String.fromCharCode(((code - 65 + (isEncrypt ? shift : -shift) + 26) % 26) + 65);
            } else if (code >= 97 && code <= 122) { // Lowercase
                return String.fromCharCode(((code - 97 + (isEncrypt ? shift : -shift) + 26) % 26) + 97);
            }
            return char;
        }).join('');
        setOutput(newText);
    };
    return (
        <div className="space-y-4">
            <TextArea value={input} onChange={e => setInput(e.target.value)} placeholder="Message" className="h-32"/>
            <Input type="number" value={shift} onChange={e => setShift(Number(e.target.value))} placeholder="Shift"/>
            <div className="flex gap-4"><Button onClick={() => cipher(true)}>Encrypt</Button><Button onClick={() => cipher(false)}>Decrypt</Button></div>
            <ResultBox className="min-h-[8rem]" copyText={output}>{output}</ResultBox>
        </div>
    );
};

// 11. UUID Generator
export const UuidGenerator: React.FC = () => {
    const [uuid, setUuid] = useState(crypto.randomUUID());
    return (
        <div className="flex flex-col items-center space-y-4">
            <ResultBox className="text-center font-roboto-mono" copyText={uuid}>{uuid}</ResultBox>
            <Button onClick={() => setUuid(crypto.randomUUID())}>Generate New UUID</Button>
        </div>
    );
};

// 12. Glow Text Generator
export const GlowTextGenerator: React.FC = () => {
    const { state: text, setState: setText } = useUndoableState('Glow');
    const [color, setColor] = useState('#00ffff');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    const css = `color: ${color};\ntext-shadow: 0 0 5px ${color}, 0 0 10px ${color};`;
    const handleSave = () => tool && saveItem(tool.id, css, 'code');
    return (
        <div className="space-y-4">
            <Input value={text} onChange={e => setText(e.target.value)} placeholder="Text" />
            <Input type="color" value={color} onChange={e => setColor(e.target.value)} />
            <div className="text-6xl text-center p-4" style={{ color, textShadow: `0 0 5px ${color}, 0 0 10px ${color}` }}>{text}</div>
            <ResultBox className="font-roboto-mono" copyText={css} onSave={handleSave}>{css}</ResultBox>
        </div>
    );
};

// 13. Gradient Generator
export const GradientGenerator: React.FC = () => {
    const [c1, setC1] = useState('#00ffff');
    const [c2, setC2] = useState('#ff00ff');
    const [angle, setAngle] = useState(90);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    const css = `background: linear-gradient(${angle}deg, ${c1}, ${c2});`;
    const handleSave = () => tool && saveItem(tool.id, css, 'code');
    return (
        <div className="space-y-4">
            <div className="flex gap-4"><Input type="color" value={c1} onChange={e => setC1(e.target.value)} /><Input type="color" value={c2} onChange={e => setC2(e.target.value)} /></div>
            <Input type="range" min="0" max="360" value={angle} onChange={e => setAngle(Number(e.target.value))} />
            <div className="w-full h-32 rounded" style={{ background: `linear-gradient(${angle}deg, ${c1}, ${c2})` }}></div>
            <ResultBox className="font-roboto-mono" copyText={css} onSave={handleSave}>{css}</ResultBox>
        </div>
    );
};

// 14. HTML/CSS/JS Playground
export const Playground: React.FC = () => {
    const { state: html, setState: setHtml } = useUndoableState('<h1>Hello!</h1>');
    const { state: css, setState: setCss } = useUndoableState('body { color: cyan; }');
    const { state: js, setState: setJs } = useUndoableState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    const srcDoc = `<style>${css}</style>${html}<script>${js}</script>`;
    const handleSave = () => tool && saveItem(tool.id, srcDoc, 'code');
    return (
        <div className="space-y-2 h-[70vh] flex flex-col">
            <Button onClick={handleSave} className="!w-auto px-4 !py-1 text-sm self-end">Save Snippet</Button>
            <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="flex flex-col gap-2">
                    <TextArea value={html} onChange={e => setHtml(e.target.value)} placeholder="HTML" className="h-1/2 font-roboto-mono" />
                    <TextArea value={css} onChange={e => setCss(e.target.value)} placeholder="CSS" className="h-1/2 font-roboto-mono" />
                </div>
                <iframe srcDoc={srcDoc} title="preview" className="w-full h-full bg-white rounded" sandbox="allow-scripts" />
            </div>
        </div>
    );
};

// 15. Shortcuts Cheatsheet
export const ShortcutsCheatsheet: React.FC = () => {
    const data = { 'VS Code': [{ k: 'Ctrl+P', d: 'Go to File' }, { k: 'Ctrl+Shift+F', d: 'Global Search' }], 'Chrome': [{ k: 'Ctrl+T', d: 'New Tab' }, { k: 'Ctrl+W', d: 'Close Tab' }] };
    const [app, setApp] = useState('VS Code');
    return (
        <div className="space-y-4">
            <select onChange={e => setApp(e.target.value)} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                {Object.keys(data).map(k => <option key={k}>{k}</option>)}
            </select>
            {data[app].map(s => <div key={s.k} className="flex justify-between p-2 bg-black/20 rounded"><span>{s.d}</span><kbd className="font-roboto-mono">{s.k}</kbd></div>)}
        </div>
    );
};

// 16. Aspect Ratio Calculator
export const AspectRatioCalculator: React.FC = () => {
    const [w1, setW1] = useState(1920);
    const [h1, setH1] = useState(1080);
    const [w2, setW2] = useState(1280);
    const h2 = useMemo(() => Math.round(w2 * (h1 / w1)), [w1, h1, w2]);
    return (
        <div className="grid grid-cols-2 gap-4">
            <Input type="number" value={w1} onChange={e => setW1(Number(e.target.value))} placeholder="Original W"/>
            <Input type="number" value={h1} onChange={e => setH1(Number(e.target.value))} placeholder="Original H"/>
            <Input type="number" value={w2} onChange={e => setW2(Number(e.target.value))} placeholder="New W"/>
            <ResultBox>{h2 || 0}</ResultBox>
        </div>
    );
};

// 17. Credit Card Validator
export const CreditCardValidator: React.FC = () => {
    const [cc, setCc] = useState('');
    const isValid = useMemo(() => {
        const num = cc.replace(/\D/g, '');
        if (num.length < 13) return null;
        let sum = 0;
        let doubleUp = false;
        for (let i = num.length - 1; i >= 0; i--) {
            let digit = parseInt(num.charAt(i), 10);
            if (doubleUp) {
                if ((digit *= 2) > 9) digit -= 9;
            }
            sum += digit;
            doubleUp = !doubleUp;
        }
        return sum % 10 === 0;
    }, [cc]);
    return (
        <div className="space-y-4">
            <Input value={cc} onChange={e => setCc(e.target.value)} placeholder="Card Number"/>
            {isValid !== null && <ResultBox className="text-center">{isValid ? 'Valid' : 'Invalid'}</ResultBox>}
        </div>
    );
};

// 18. String Reverser
export const StringReverser: React.FC = () => {
    const [text, setText] = useState('');
    return (
        <div className="space-y-4">
            <TextArea value={text} onChange={e => setText(e.target.value)} className="h-32" />
            <ResultBox>{[...text].reverse().join('')}</ResultBox>
        </div>
    );
};

// 19. ASCII Art Generator
export const AsciiArtGenerator: React.FC = () => {
    const [image, setImage] = useState<string | null>(null);
    const [ascii, setAscii] = useState('');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    const density = 'Ñ@#W$9876543210?!abc;:+=-,._ ';
    
    const generate = () => {
        if (!image || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const img = new Image();
        img.src = image;
        img.onload = () => {
            ctx.drawImage(img, 0, 0, 80, 80);
            const data = ctx.getImageData(0, 0, 80, 80).data;
            let art = '';
            for (let i = 0; i < data.length; i += 4) {
                const avg = (data[i] + data[i+1] + data[i+2]) / 3;
                art += density[Math.floor((avg / 255) * (density.length - 1))];
                if ((i / 4 + 1) % 80 === 0) art += '\n';
            }
            setAscii(art);
        };
    };
    const handleSave = () => tool && saveItem(tool.id, ascii);
    return (
        <div className="space-y-4">
            <input type="file" accept="image/*" onChange={e => e.target.files && setImage(URL.createObjectURL(e.target.files[0]))} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary-color)] file:text-black hover:file:bg-[var(--secondary-color)]" />
            <Button onClick={generate} disabled={!image}>Generate</Button>
            <canvas ref={canvasRef} className="hidden"></canvas>
            <ResultBox className="!font-mono text-xs leading-tight whitespace-pre" copyText={ascii} onSave={handleSave}>{ascii}</ResultBox>
        </div>
    );
};

// 20. Quote of the Day
export const QuoteOfTheDay: React.FC = () => {
    const [quote, setQuote] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);

    const getQuote = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings.");
            setIsLoading(false);
            return;
        }
        const result = await geminiService.generateContent(apiKey, `Tell me a short, inspiring quote. The quote must be in ${language}.`);
        setQuote(result);
        setIsLoading(false);
    }, [apiKey, language]);

    useEffect(() => { getQuote(); }, [getQuote]);
    return (
        <div className="flex flex-col items-center space-y-4">
            <ResultBox className="min-h-[8rem] text-center text-xl italic" copyText={quote}>
                {isLoading ? '...' : (error || quote)}
            </ResultBox>
            <Button onClick={getQuote} disabled={isLoading}>New Quote</Button>
        </div>
    );
};

// 21. GIF Finder
export const GifFinder: React.FC = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<GifResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { apiKey } = useContext(ApiKeyContext);

    const handleSearch = async () => {
        if (!query.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to search for GIFs.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResults([]);
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Find 12 animated GIFs related to "${query}".`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            gifs: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        url: { type: Type.STRING, description: 'Direct URL to the GIF file' },
                                        alt: { type: Type.STRING, description: 'A short description of the GIF' },
                                    }
                                }
                            }
                        }
                    }
                }
            });
            const jsonResponse = JSON.parse(response.text);
            setResults(jsonResponse.gifs);
        } catch (err) {
            setError('Could not fetch GIFs. The AI may be unable to find results for this query.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="max-h-[70vh] flex flex-col">
            <div className="flex gap-2 mb-4">
                <Input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="Search for GIFs..."/>
                <Button onClick={handleSearch} disabled={isLoading} className="text-base !w-auto px-6">{isLoading ? <Icons.Spinner className="animate-spin" /> : 'Search'}</Button>
            </div>
            {error && <div className="text-red-400 text-center">{error}</div>}
            <div className="flex-grow overflow-y-auto pr-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                {results.map((gif, index) => (
                    <div key={index} className="relative group aspect-square">
                        <img src={gif.url} alt={gif.alt} className="w-full h-full object-cover rounded-lg" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <CopyButton textToCopy={gif.url} className="text-white bg-black/50 p-2 rounded-full" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
};


// 22. YouTube Search
export const YoutubeSearch: React.FC = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<YoutubeVideo[]>([]);
    const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { saveItem } = useSaveItem();

    const handleSearch = async () => {
        if (!query.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to search YouTube.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResults([]);
        setSelectedVideoId(null);
        try {
            const ai = new GoogleGenAI({ apiKey });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `Find 8 relevant YouTube videos for the search query: "${query}".`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            videos: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        videoId: { type: Type.STRING, description: 'The YouTube video ID.' },
                                        title: { type: Type.STRING, description: 'The title of the video.' },
                                        thumbnailUrl: { type: Type.STRING, description: 'The URL of the video thumbnail.' },
                                    }
                                }
                            }
                        }
                    }
                }
            });
            const jsonResponse = JSON.parse(response.text);
            setResults(jsonResponse.videos);
        } catch (err) {
            setError('Could not fetch videos. Please try a different search term.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = (video: YoutubeVideo) => {
        if(tool) saveItem(tool.id, `https://www.youtube.com/watch?v=${video.videoId}\n${video.title}`);
    }

    return (
        <div className="max-h-[70vh] flex flex-col">
            <div className="flex gap-2 mb-4">
                <Input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="Search YouTube..."/>
                <Button onClick={handleSearch} disabled={isLoading} className="text-base !w-auto px-6">{isLoading ? <Icons.Spinner className="animate-spin" /> : 'Search'}</Button>
            </div>
            {error && <div className="text-red-400 text-center mb-4">{error}</div>}
            
            {selectedVideoId ? (
                <div className="mb-4">
                    <div className="aspect-video">
                        <iframe
                            className="w-full h-full rounded-lg"
                            src={`https://www.youtube.com/embed/${selectedVideoId}`}
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>
                     <Button onClick={() => setSelectedVideoId(null)} className="text-sm mt-2 !w-auto !py-1 px-4">Back to results</Button>
                </div>
            ) : (
                <div className="flex-grow overflow-y-auto pr-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.map((video) => (
                        <div key={video.videoId} className="group bg-black/20 p-2 rounded-lg flex gap-3 items-center hover:bg-white/10 transition-colors relative">
                           <img src={video.thumbnailUrl} alt={video.title} onClick={() => setSelectedVideoId(video.videoId)} className="w-24 h-16 object-cover rounded flex-shrink-0 cursor-pointer"/>
                           <h4 onClick={() => setSelectedVideoId(video.videoId)} className="text-sm text-white group-hover:text-[var(--primary-color)] cursor-pointer">{video.title}</h4>
                           <button onClick={(e) => { e.stopPropagation(); handleSave(video); }} className="absolute top-1 right-1 p-1 bg-black/40 rounded-full hover:bg-[var(--primary-color)]/50"><Icons.Save className="w-4 h-4" /></button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};