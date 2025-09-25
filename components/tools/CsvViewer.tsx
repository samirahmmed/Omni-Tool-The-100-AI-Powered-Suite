import React, { useState } from 'react';
import { Input } from './common';

export const CsvViewer: React.FC = () => {
    const [data, setData] = useState<string[][]>([]);
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target?.result as string;
            const rows = text.split('\n').map(row => row.split(','));
            setData(rows);
        };
        reader.readAsText(file);
    };

    return (
        <div className="space-y-4">
            <Input type="file" accept=".csv" onChange={handleFileChange} />
            <div className="h-96 overflow-auto border neon-border rounded-lg">
                <table className="w-full">
                    <thead className="sticky top-0 bg-[var(--bg-color)]/80 backdrop-blur-sm">
                        <tr>{data[0]?.map((header, i) => <th key={i} className="p-2 ">{header}</th>)}</tr>
                    </thead>
                    <tbody>
                        {data.slice(1).map((row, i) => (
                            <tr key={i} className="hover:bg-white/5">
                                {row.map((cell, j) => <td key={j} className="p-2 border-t border-white/10">{cell}</td>)}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
