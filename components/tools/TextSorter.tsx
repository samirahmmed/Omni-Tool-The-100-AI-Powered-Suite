
import React, { useState } from 'react';

type SortType = 'alpha-asc' | 'alpha-desc' | 'numeric-asc' | 'numeric-desc' | 'length-asc' | 'length-desc';

const SortButton: React.FC<{ onClick: () => void, children: React.ReactNode }> = ({ onClick, children }) => (
    <button
        onClick={onClick}
        className="w-full bg-white/10 text-white font-bold py-2 px-3 rounded-lg hover:bg-[var(--primary-color)] hover:text-black transition-all text-sm"
    >
        {children}
    </button>
);

export const TextSorter: React.FC = () => {
    const [text, setText] = useState('');
    const [caseSensitive, setCaseSensitive] = useState(false);
    const [removeDuplicates, setRemoveDuplicates] = useState(false);

    const handleSort = (type: SortType) => {
        let lines = text.split('\n');

        if(removeDuplicates) {
            const uniqueLines = new Set(caseSensitive ? lines : lines.map(l => l.toLowerCase()));
            lines = Array.from(uniqueLines, line => {
                // Find original casing if possible
                return lines.find(original => (caseSensitive ? original : original.toLowerCase()) === line) || line;
            });
        }
        
        lines.sort((a, b) => {
            const valA = caseSensitive ? a : a.toLowerCase();
            const valB = caseSensitive ? b : b.toLowerCase();
            
            switch(type) {
                case 'alpha-asc': return valA.localeCompare(valB);
                case 'alpha-desc': return valB.localeCompare(valA);
                case 'numeric-asc': return parseFloat(valA) - parseFloat(valB);
                case 'numeric-desc': return parseFloat(valB) - parseFloat(valA);
                case 'length-asc': return valA.length - valB.length;
                case 'length-desc': return valB.length - valA.length;
                default: return 0;
            }
        });
        
        setText(lines.join('\n'));
    };

    return (
        <div className="space-y-4">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter text to sort, one item per line..."
                className="w-full h-64 bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none resize-y font-roboto-mono"
            />
             <div className="flex flex-wrap gap-4 items-center">
                <label className="flex items-center gap-2 cursor-pointer text-gray-300">
                    <input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)} className="form-checkbox h-5 w-5 bg-transparent neon-border" />
                    <span>Case Sensitive</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-gray-300">
                    <input type="checkbox" checked={removeDuplicates} onChange={e => setRemoveDuplicates(e.target.checked)} className="form-checkbox h-5 w-5 bg-transparent neon-border" />
                    <span>Remove Duplicates</span>
                </label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                <SortButton onClick={() => handleSort('alpha-asc')}>Sort A-Z</SortButton>
                <SortButton onClick={() => handleSort('alpha-desc')}>Sort Z-A</SortButton>
                <SortButton onClick={() => handleSort('numeric-asc')}>Sort Numeric ↑</SortButton>
                <SortButton onClick={() => handleSort('numeric-desc')}>Sort Numeric ↓</SortButton>
                <SortButton onClick={() => handleSort('length-asc')}>Sort by Length ↑</SortButton>
                <SortButton onClick={() => handleSort('length-desc')}>Sort by Length ↓</SortButton>
            </div>
        </div>
    );
};
