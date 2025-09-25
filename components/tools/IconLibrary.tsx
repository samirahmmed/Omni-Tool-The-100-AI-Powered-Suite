import React, { useState, useMemo } from 'react';
import { Icons } from '../Icons';
import { Input } from './common';

const IconDisplay: React.FC<{ name: string, Icon: React.FC<{ className?: string }> }> = ({ name, Icon }) => {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(name);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };
    return (
        <div onClick={copy} className="group flex flex-col items-center justify-center p-4 bg-black/20 rounded-lg cursor-pointer border border-white/10 hover:border-[var(--primary-color)] transition-all">
            <Icon className="w-10 h-10 text-[var(--primary-color)] transition-transform group-hover:scale-110" />
            <span className="mt-2 text-xs text-gray-400 group-hover:text-white">{copied ? "Copied!" : name}</span>
        </div>
    );
};

export const IconLibrary: React.FC = () => {
    const [search, setSearch] = useState('');
    
    const filteredIcons = useMemo(() => {
        if (!search) return Object.entries(Icons);
        return Object.entries(Icons).filter(([name]) => name.toLowerCase().includes(search.toLowerCase()));
    }, [search]);

    return (
        <div className="max-h-[65vh] flex flex-col">
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search icons..." className="mb-4" />
            <div className="flex-grow overflow-y-auto pr-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                {filteredIcons.map(([name, Icon]) => (
                    <IconDisplay key={name} name={name} Icon={Icon} />
                ))}
            </div>
        </div>
    );
};
