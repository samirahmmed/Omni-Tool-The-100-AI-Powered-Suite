import React, { useContext, useMemo, useState } from 'react';
import { useSaveItem } from '../../hooks/useSaveItem';
import { SavedItem } from '../../types';
import { ToolMapContext } from '../../contexts';
import { Icons } from '../Icons';
import { CopyButton, Button } from './common';

const SavedItemCard: React.FC<{ item: SavedItem; onDelete: (id: number) => void; }> = ({ item, onDelete }) => {
    const toolMap = useContext(ToolMapContext);
    const tool = toolMap.get(item.toolId);

    return (
        <div className="bg-black/20 p-4 rounded-lg border border-white/10 flex flex-col justify-between">
            <div className="flex-grow">
                <div className="flex items-center gap-2 mb-2">
                    {tool && <tool.icon className="w-5 h-5 text-[var(--primary-color)] flex-shrink-0" />}
                    <h4 className="font-bold text-white truncate">{tool?.name || 'Unknown Tool'}</h4>
                </div>
                <div className="text-gray-300 text-sm whitespace-pre-wrap break-words max-h-32 overflow-y-auto pr-2">
                     {item.type === 'image' ? (
                        <img src={item.content} alt="Saved item" className="max-w-full h-auto rounded" />
                    ) : item.type === 'colors' ? (
                        <div className="flex gap-1 flex-wrap">
                            {JSON.parse(item.content).map((c: string) => <div key={c} className="w-6 h-6 rounded border border-white/10" style={{ backgroundColor: c }}></div>)}
                        </div>
                    ) : (
                        item.content
                    )}
                </div>
            </div>
            <div className="flex justify-between items-center mt-4 pt-2 border-t border-white/20">
                <span className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleString()}</span>
                <div className="flex items-center gap-1">
                    <CopyButton textToCopy={item.content} />
                    <button onClick={() => onDelete(item.id)} className="p-2 rounded-md hover:bg-white/10 text-red-400">
                        <Icons.Trash className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export const Collections: React.FC = () => {
    const { savedItems, setSavedItems, deleteItem, clearAllItems } = useSaveItem();
    const [filter, setFilter] = useState('All');
    const toolMap = useContext(ToolMapContext);

    const toolFilters = useMemo(() => {
        const uniqueToolIds = [...new Set(savedItems.map(item => item.toolId))];
        return ['All', ...uniqueToolIds.map(id => toolMap.get(id)?.name || id).sort()];
    }, [savedItems, toolMap]);

    const filteredItems = useMemo(() => {
        if (filter === 'All') return savedItems;
        const toolId = [...toolMap.entries()].find(([_, tool]) => tool.name === filter)?.[0];
        return savedItems.filter(item => item.toolId === toolId);
    }, [savedItems, filter, toolMap]);

    const handleClearFiltered = () => {
        if (window.confirm(`Are you sure you want to delete all saved items from "${filter}"? This cannot be undone.`)) {
            const toolId = [...toolMap.entries()].find(([_, tool]) => tool.name === filter)?.[0];
            setSavedItems(prev => prev.filter(item => item.toolId !== toolId));
        }
    };
    
    const handleClearAll = () => {
        if (window.confirm("Are you sure you want to delete ALL saved items? This action cannot be undone.")) {
            clearAllItems();
        }
    };

    return (
        <div className="max-h-[70vh] flex flex-col">
             <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                 <select value={filter} onChange={e => setFilter(e.target.value)} className="bg-black/30 border-2 neon-border rounded-lg py-1 px-3 text-white focus:outline-none">
                     {toolFilters.map(f => <option key={f} value={f}>{f}</option>)}
                 </select>
                 {savedItems.length > 0 && (
                     <div className="flex gap-2">
                         {filter !== 'All' && (
                             <Button onClick={handleClearFiltered} className="!w-auto !py-1 px-3 text-sm !bg-yellow-800/50 !text-yellow-300 hover:!bg-yellow-700/50">
                                 Clear Filtered
                             </Button>
                         )}
                         <Button onClick={handleClearAll} className="!w-auto !py-1 px-3 text-sm !bg-red-800/50 !text-red-300 hover:!bg-red-700/50">
                             Clear All
                         </Button>
                     </div>
                 )}
              </div>
             {savedItems.length === 0 ? (
                 <div className="flex-grow flex items-center justify-center text-gray-500">
                     <p>You haven't saved any items yet.</p>
                 </div>
             ) : (
                <div className="flex-grow overflow-y-auto pr-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredItems.map(item => (
                        <SavedItemCard key={item.id} item={item} onDelete={deleteItem} />
                    ))}
                </div>
             )}
        </div>
    );
};