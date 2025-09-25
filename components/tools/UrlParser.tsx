import React, { useState, useMemo } from 'react';
import { Input } from './common';

const ResultRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg border border-white/10">
        <span className="text-gray-300 text-sm">{label}</span>
        <span className="font-roboto-mono text-white text-right break-all">{value}</span>
    </div>
);

export const UrlParser: React.FC = () => {
    const [url, setUrl] = useState('https://example.com:8080/path/to/page?query=test&id=123#section');

    const parsed = useMemo(() => {
        try {
            const parsedUrl = new URL(url);
            return {
                href: parsedUrl.href,
                protocol: parsedUrl.protocol,
                hostname: parsedUrl.hostname,
                port: parsedUrl.port,
                pathname: parsedUrl.pathname,
                search: parsedUrl.search,
                hash: parsedUrl.hash,
                origin: parsedUrl.origin,
            };
        } catch (e) {
            return null;
        }
    }, [url]);

    return (
        <div className="space-y-4">
            <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="Enter a full URL..." />
            {parsed ? (
                <div className="animate-fade-in-up space-y-2">
                    {Object.entries(parsed).map(([key, value]) => value && <ResultRow key={key} label={key} value={value} />)}
                </div>
            ) : (
                <div className="text-center text-red-400">Invalid URL</div>
            )}
        </div>
    );
};