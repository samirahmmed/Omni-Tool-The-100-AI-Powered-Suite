
import React, { useState, useContext } from 'react';
import { geminiService } from '../../services/geminiService';
import { GroundingSource } from '../../types';
import { Icons } from '../Icons';
import { Button, Input, TextArea, ResultBox } from './common';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext, ApiKeyContext, LanguageContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

export const ComingSoon: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center text-center h-64 text-gray-400">
            <Icons.Box className="w-20 h-20 mb-4 text-[var(--primary-color)] neon-glow" />
            <h3 className="text-2xl font-bold text-white font-orbitron">Coming Soon</h3>
            <p className="mt-2">This tool is under construction and will be available shortly.</p>
        </div>
    );
};


// --- New Tools ---

// AI Researcher
export const AiResearcher: React.FC = () => {
    const [query, setQuery] = useLocalStorage('omnitool-researcher-query', '');
    const [result, setResult] = useState<{ text: string; sources: GroundingSource[] } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleSearch = async () => {
        if (!query.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use the AI Researcher.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const prompt = `${query}. Please provide the answer in ${language}.`;
            const response = await geminiService.generateContentWithGoogleSearch(apiKey, prompt);
            setResult(response);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        if (tool && result) {
            saveItem(tool.id, result.text);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="Ask anything..." onKeyDown={e => e.key === 'Enter' && handleSearch()} />
                <Button onClick={handleSearch} disabled={isLoading} className="text-base w-auto px-6">{isLoading ? '...' : 'Search'}</Button>
            </div>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            {isLoading && <div className="text-center text-gray-400">Searching the web...</div>}
            {result && (
                <div className="space-y-4">
                    <ResultBox className="min-h-[10rem] whitespace-pre-wrap" copyText={result.text} onSave={handleSave}>{result.text}</ResultBox>
                    {result.sources.length > 0 && (
                        <div>
                            <h4 className="text-md font-semibold text-white mb-2">Sources:</h4>
                            <ul className="space-y-2 list-disc list-inside">
                                {result.sources.map((source, index) => (
                                    <li key={index}>
                                        <a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-[var(--primary-color)] hover:underline">
                                            {source.web.title || source.web.uri}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};


// 1. Ocr (Image to Text)
export const Ocr: React.FC = () => {
    const [image, setImage] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setFile(file);
            const reader = new FileReader();
            reader.onload = (event) => setImage(event.target?.result as string);
            reader.readAsDataURL(file);
            setText('');
            setError(null);
        }
    };

    const handleExtractText = async () => {
        if (!file) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use OCR.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = (reader.result as string).split(',')[1];
                const prompt = `Extract all text from this image. If the text is in a different language, please translate the final extracted text into ${language}.`;
                const result = await geminiService.generateContentWithImage(apiKey, prompt, base64String, file.type);
                setText(result);
                setIsLoading(false);
            };
            reader.readAsDataURL(file);
        } catch (err) {
            setError((err as Error).message);
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && text) {
            saveItem(tool.id, text);
        }
    };

    return (
        <div className="space-y-4">
            <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary-color)] file:text-black hover:file:bg-[var(--secondary-color)]" />
            {image && <img src={image} alt="Preview" className="max-w-full max-h-64 mx-auto rounded-lg" />}
            <Button onClick={handleExtractText} disabled={!image || isLoading}>{isLoading ? 'Extracting...' : 'Extract Text'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[10rem] whitespace-pre-wrap" copyText={text} onSave={handleSave}>{text}</ResultBox>
        </div>
    );
};

// 2. TextSummarizer
export const TextSummarizer: React.FC = () => {
    const [text, setText] = useLocalStorage('omnitool-summarizer-text', '');
    const [summary, setSummary] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleSummarize = async () => {
        if (!text.trim()) return;
        if (!apiKey) {
            setError("Please set your Gemini API key in Settings to use the summarizer.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const prompt = `Summarize the following text. Please provide the summary in ${language}:\n\n${text}`;
            const result = await geminiService.generateContent(apiKey, prompt);
            setSummary(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && summary) {
            saveItem(tool.id, summary);
        }
    };

    return (
        <div className="space-y-4">
            <TextArea value={text} onChange={e => setText(e.target.value)} placeholder="Paste text to summarize..." className="h-48" />
            <Button onClick={handleSummarize} disabled={isLoading}>{isLoading ? 'Summarizing...' : 'Summarize'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[10rem] whitespace-pre-wrap" copyText={summary} onSave={handleSave}>{summary}</ResultBox>
        </div>
    );
};

// 3. StoryGenerator
export const StoryGenerator: React.FC = () => {
    const [prompt, setPrompt] = useLocalStorage('omnitool-story-prompt', '');
    const [story, setStory] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const tool = useContext(ToolContext);
    const { apiKey } = useContext(ApiKeyContext);
    const { language } = useContext(LanguageContext);
    const { saveItem } = useSaveItem();

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
         if (!apiKey) {
            setError("Please set your Gemini API key in Settings to generate stories.");
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const fullPrompt = `Write a short story based on this prompt: ${prompt}. The story must be written in ${language}.`;
            const result = await geminiService.generateContent(apiKey, fullPrompt);
            setStory(result);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = () => {
        if (tool && story) {
            saveItem(tool.id, story);
        }
    };

    return (
        <div className="space-y-4">
            <Input value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Enter a story prompt (e.g., a dragon who loves to bake)" />
            <Button onClick={handleGenerate} disabled={isLoading}>{isLoading ? 'Generating...' : 'Generate Story'}</Button>
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            <ResultBox className="min-h-[15rem] whitespace-pre-wrap" copyText={story} onSave={handleSave}>{story}</ResultBox>
        </div>
    );
};

// 4. RegexTester
export const RegexTester: React.FC = () => {
    const [regex, setRegex] = useLocalStorage('omnitool-regex-regex', '');
    const [flags, setFlags] = useLocalStorage('omnitool-regex-flags', 'g');
    const [testString, setTestString] = useLocalStorage('omnitool-regex-string', '');

    const highlightedText = React.useMemo(() => {
        if (!regex || !testString) {
            return testString;
        }
        try {
            const re = new RegExp(regex, flags);
            return testString.replace(re, match => `<span class="bg-yellow-500/50 text-white">${match}</span>`);
        } catch (e) {
            return testString;
        }
    }, [regex, flags, testString]);
    
    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Input value={regex} onChange={e => setRegex(e.target.value)} placeholder="Regular Expression" className="flex-grow font-roboto-mono" />
                <Input value={flags} onChange={e => setFlags(e.target.value)} placeholder="Flags" className="w-20 font-roboto-mono" />
            </div>
            <TextArea value={testString} onChange={e => setTestString(e.target.value)} placeholder="Test String" className="h-48 font-roboto-mono" />
            <div className="bg-black/30 p-4 rounded-lg min-h-[10rem] whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: highlightedText }} />
        </div>
    );
};

// 5. Base64Converter
export const Base64Converter: React.FC = () => {
    const [input, setInput] = useLocalStorage('omnitool-base64-input', '');
    const [output, setOutput] = useState('');

    const handleEncode = () => { try { setOutput(btoa(input)); } catch (e) { setOutput('Invalid input for Base64 encoding.'); }};
    const handleDecode = () => { try { setOutput(atob(input)); } catch (e) { setOutput('Invalid input for Base64 decoding.'); }};

    return (
        <div className="space-y-4">
            <TextArea value={input} onChange={e => setInput(e.target.value)} placeholder="Input" className="h-32" />
            <div className="flex gap-4">
                <Button onClick={handleEncode} className="text-base">Encode</Button>
                <Button onClick={handleDecode} className="text-base">Decode</Button>
            </div>
            <ResultBox className="min-h-[8rem] break-all" copyText={output}>{output}</ResultBox>
        </div>
    );
};

// 6. CountdownTimer
export const CountdownTimer: React.FC = () => {
    const [targetDate, setTargetDate] = useLocalStorage('omnitool-countdown-date', '');
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    React.useEffect(() => {
        if (!targetDate) return;
        const interval = setInterval(() => {
            const now = new Date();
            const target = new Date(targetDate);
            const difference = target.getTime() - now.getTime();
            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                    seconds: Math.floor((difference / 1000) % 60),
                });
            } else {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [targetDate]);

    return (
        <div className="flex flex-col items-center space-y-6">
            <Input type="datetime-local" value={targetDate} onChange={e => setTargetDate(e.target.value)} style={{colorScheme: 'dark'}} />
            <div className="grid grid-cols-4 gap-4 text-center">
                {Object.entries(timeLeft).map(([unit, value]) => (
                    <div key={unit} className="bg-black/20 p-4 rounded-lg border border-white/10">
                        <p className="text-4xl font-bold neon-text font-roboto-mono">{String(value).padStart(2, '0')}</p>
                        <h4 className="text-sm text-gray-400 capitalize">{unit}</h4>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 7. PasswordAuditor
export const PasswordAuditor: React.FC = () => {
    const [password, setPassword] = useState('');
    const score = React.useMemo(() => {
        let s = 0;
        if (password.length >= 8) s++;
        if (password.length >= 12) s++;
        if (/[A-Z]/.test(password)) s++;
        if (/[a-z]/.test(password)) s++;
        if (/\d/.test(password)) s++;
        if (/[^A-Za-z0-9]/.test(password)) s++;
        return s;
    }, [password]);

    const strength = ['Very Weak', 'Weak', 'Weak', 'Medium', 'Strong', 'Strong', 'Very Strong'][score];
    const color = ['bg-red-500', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-green-500'][score-1];

    return (
        <div className="space-y-4">
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password to check" />
            {password && (
                <div className="space-y-2">
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                        <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${(score / 6) * 100}%` }}></div>
                    </div>
                    <p className="text-center font-bold">Strength: {strength}</p>
                </div>
            )}
        </div>
    );
};

// 11. DiffChecker
export const DiffChecker: React.FC = () => {
    const [text1, setText1] = useLocalStorage('omnitool-diff-text1', '');
    const [text2, setText2] = useLocalStorage('omnitool-diff-text2', '');

    const diffResult = React.useMemo(() => {
        const lines1 = text1.split('\n');
        const lines2 = text2.split('\n');
        const maxLen = Math.max(lines1.length, lines2.length);
        let result = [];
        for (let i = 0; i < maxLen; i++) {
            if (lines1[i] !== lines2[i]) {
                if (lines1[i] !== undefined) result.push({ type: 'del', line: lines1[i] });
                if (lines2[i] !== undefined) result.push({ type: 'add', line: lines2[i] });
            } else {
                result.push({ type: 'same', line: lines1[i] });
            }
        }
        return result;
    }, [text1, text2]);

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[70vh]">
            <TextArea value={text1} onChange={e => setText1(e.target.value)} placeholder="Text 1" />
            <div className="bg-black/30 p-2 rounded-lg overflow-y-auto">
                {diffResult.map((item, i) => (
                    <pre key={i} className={`p-1 ${item.type === 'add' ? 'bg-green-800/50' : item.type === 'del' ? 'bg-red-800/50' : ''}`}>{item.line}</pre>
                ))}
            </div>
        </div>
    );
};