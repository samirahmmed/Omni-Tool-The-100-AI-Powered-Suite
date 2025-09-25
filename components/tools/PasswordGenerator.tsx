import React, { useState, useCallback, useContext } from 'react';
import { Icons } from '../Icons';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { ToolContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';

interface PasswordOptions {
    length: number;
    includeUppercase: boolean;
    includeLowercase: boolean;
    includeNumbers: boolean;
    includeSymbols: boolean;
}

const Checkbox: React.FC<{ label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ label, checked, onChange }) => (
    <label className="flex items-center gap-2 cursor-pointer text-gray-300">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="hidden" />
        <div className={`w-5 h-5 border-2 rounded ${checked ? 'neon-border bg-[var(--primary-color)]' : 'border-gray-500'}`}>
            {checked && <svg viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
        </div>
        <span>{label}</span>
    </label>
);

const PasswordStrengthMeter: React.FC<{ password: string }> = ({ password }) => {
    const score = React.useMemo(() => {
        let s = 0;
        if (!password) return 0;
        if (password.length >= 8) s++;
        if (password.length >= 12) s++;
        if (/[A-Z]/.test(password)) s++;
        if (/[a-z]/.test(password)) s++;
        if (/\d/.test(password)) s++;
        if (/[^A-Za-z0-9]/.test(password)) s++;
        return s;
    }, [password]);

    const strength = ['Very Weak', 'Weak', 'Weak', 'Medium', 'Strong', 'Strong', 'Very Strong'][score];
    const color = ['bg-red-500', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-green-500', 'bg-green-400'][score-1];

    if (!password) return null;

    return (
        <div className="space-y-1">
            <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${(score / 6) * 100}%` }}></div>
            </div>
            <p className="text-center text-xs font-bold" style={{color: color?.replace('bg-','text-')}}>{strength}</p>
        </div>
    );
};


export const PasswordGenerator: React.FC = () => {
    const [options, setOptions] = useLocalStorage<PasswordOptions>('omnitool-password-options', {
        length: 16,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: false,
    });
    const [password, setPassword] = useState('');
    const [history, setHistory] = useLocalStorage<string[]>('omnitool-password-history', []);
    const [copied, setCopied] = useState(false);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const generatePassword = useCallback(() => {
        const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lower = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

        let charset = '';
        if (options.includeUppercase) charset += upper;
        if (options.includeLowercase) charset += lower;
        if (options.includeNumbers) charset += numbers;
        if (options.includeSymbols) charset += symbols;

        if (charset === '') {
            setPassword('Select at least one character set!');
            return;
        }

        let newPassword = '';
        for (let i = 0; i < options.length; i++) {
            newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        setPassword(newPassword);
        setHistory(h => [newPassword, ...h].slice(0, 5));
        setCopied(false);
    }, [options, setHistory]);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSave = () => {
        if(tool && password) {
            saveItem(tool.id, password);
        }
    }

    return (
        <div className="space-y-6">
            <div className="relative">
                <input
                    readOnly
                    value={password}
                    placeholder="Click 'Generate' to create a password"
                    className="w-full bg-black/30 border-2 neon-border rounded-lg py-3 px-4 pr-24 text-white text-lg font-roboto-mono"
                />
                 <PasswordStrengthMeter password={password} />
                {password && (
                    <div className="absolute right-2 top-2.5 flex gap-1">
                        <button onClick={handleSave} className="p-2 rounded-md hover:bg-white/10 text-[var(--primary-color)]">
                            <Icons.Save className="w-5 h-5" />
                        </button>
                        <button onClick={() => copyToClipboard(password)} className="p-2 rounded-md hover:bg-white/10 text-[var(--primary-color)]">
                            {copied ? 'Copied!' : <Icons.Clipboard className="w-5 h-5" />}
                        </button>
                    </div>
                )}
            </div>
            
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="text-gray-300">Password Length</label>
                    <span className="text-xl neon-text font-roboto-mono">{options.length}</span>
                </div>
                <input
                    type="range"
                    min="8"
                    max="64"
                    value={options.length}
                    onChange={(e) => setOptions(o => ({ ...o, length: Number(e.target.value) }))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg"
                    style={{'--thumb-color': 'var(--primary-color)'} as React.CSSProperties} // Custom property for potential future styling
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <Checkbox label="Uppercase (A-Z)" checked={options.includeUppercase} onChange={c => setOptions(o => ({ ...o, includeUppercase: c }))} />
                <Checkbox label="Lowercase (a-z)" checked={options.includeLowercase} onChange={c => setOptions(o => ({ ...o, includeLowercase: c }))} />
                <Checkbox label="Numbers (0-9)" checked={options.includeNumbers} onChange={c => setOptions(o => ({ ...o, includeNumbers: c }))} />
                <Checkbox label="Symbols (!@#$)" checked={options.includeSymbols} onChange={c => setOptions(o => ({ ...o, includeSymbols: c }))} />
            </div>

            <button
                onClick={generatePassword}
                className="w-full bg-[var(--primary-color)] text-black font-bold py-3 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all text-lg"
            >
                Generate Password
            </button>
            
            {history.length > 0 && (
                <div>
                    <h3 className="text-sm text-gray-400 mb-2">History</h3>
                    <div className="space-y-2">
                        {history.slice(1).map((p, i) => (
                             <div key={i} className="relative bg-black/20 p-2 rounded-lg font-roboto-mono text-gray-400 text-sm">
                                {p}
                                <button onClick={() => copyToClipboard(p)} className="absolute right-2 top-1.5 p-1 rounded-md hover:bg-white/10 text-gray-400">
                                    <Icons.Clipboard className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
