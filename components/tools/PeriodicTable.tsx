import React, { useState, useMemo, useContext } from 'react';
import { PeriodicElement } from '../../types';
import { elementsData } from './periodic-table-data';
import { Input, Button } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

const categoryColors: Record<string, string> = {
  'alkali-metal': 'bg-red-500',
  'alkaline-earth-metal': 'bg-orange-500',
  'lanthanide': 'bg-yellow-300 text-black',
  'actinide': 'bg-yellow-500 text-black',
  'transition-metal': 'bg-yellow-700',
  'post-transition-metal': 'bg-green-500',
  'metalloid': 'bg-teal-500',
  'reactive-nonmetal': 'bg-cyan-500',
  'noble-gas': 'bg-blue-500',
  'unknown': 'bg-gray-500',
};

const Legend: React.FC = () => (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {Object.entries(categoryColors).map(([category, colorClass]) => (
            <div key={category} className="flex items-center gap-1.5">
                <div className={`w-3 h-3 rounded-sm ${colorClass}`}></div>
                <span className="capitalize text-gray-400">{category.replace(/-/g, ' ')}</span>
            </div>
        ))}
    </div>
);

export const PeriodicTable: React.FC = () => {
    const [selectedElement, setSelectedElement] = useState<PeriodicElement | null>(elementsData[0]);
    const [searchTerm, setSearchTerm] = useState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const filteredElement = useMemo(() => {
        if (!searchTerm) return null;
        const lowerTerm = searchTerm.toLowerCase();
        return elementsData.find(el => el.name.toLowerCase() === lowerTerm || el.symbol.toLowerCase() === lowerTerm);
    }, [searchTerm]);
    
    const handleSaveElement = () => {
        if (tool && selectedElement) {
            const content = `**${selectedElement.name} (${selectedElement.symbol})**\nNumber: ${selectedElement.number}\nMass: ${selectedElement.atomic_mass}\nCategory: ${selectedElement.category}\n\n${selectedElement.summary}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search by name or symbol..."/>
                <Legend />
            </div>
            <div className="flex flex-col xl:flex-row gap-4">
                <div className="overflow-x-auto pb-2">
                    <div className="grid grid-cols-18 gap-1 w-[900px]">
                        {elementsData.map(el => (
                            <div
                                key={el.number}
                                className={`p-1 rounded-sm cursor-pointer text-xs text-center border-2 transition-all duration-200 ${selectedElement?.number === el.number ? 'border-white scale-110 z-10' : 'border-transparent'} ${filteredElement?.number === el.number ? 'animate-pulse' : ''} ${categoryColors[el.category]}`}
                                style={{ gridColumn: el.xpos, gridRow: el.ypos }}
                                onClick={() => setSelectedElement(el)}
                            >
                                <div className="text-xs font-light">{el.number}</div>
                                <div className="font-bold">{el.symbol}</div>
                            </div>
                        ))}
                    </div>
                </div>
                {selectedElement && (
                    <div className="bg-black/20 p-4 rounded-lg border border-white/10 xl:w-80 flex-shrink-0">
                        <h2 className="text-3xl font-bold neon-text">{selectedElement.name} ({selectedElement.symbol})</h2>
                        <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                            <span><strong>Atomic Number:</strong> {selectedElement.number}</span>
                            <span><strong>Atomic Mass:</strong> {selectedElement.atomic_mass.toFixed(3)}</span>
                            <span><strong>Phase:</strong> {selectedElement.phase}</span>
                            <span className="capitalize"><strong>Category:</strong> {selectedElement.category.replace(/-/g, ' ')}</span>
                        </div>
                        <p className="mt-4 text-gray-300 text-sm">{selectedElement.summary}</p>
                        {selectedElement.discovered_by && <p className="mt-2 text-xs text-gray-500">Discovered by: {selectedElement.discovered_by}</p>}
                        <Button onClick={handleSaveElement} className="!w-auto text-sm !py-1 px-4 mt-4">Save Element Info</Button>
                    </div>
                )}
            </div>
        </div>
    );
};