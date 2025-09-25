import { useLocalStorage } from './useLocalStorage';
import { SavedItem } from '../types';

export const useSaveItem = () => {
    const [savedItems, setSavedItems] = useLocalStorage<SavedItem[]>('omnitool-collections', []);

    const saveItem = (toolId: string, content: string, type: SavedItem['type'] = 'text') => {
        const newItem: SavedItem = {
            id: Date.now(),
            toolId,
            content,
            type,
            timestamp: new Date().toISOString(),
        };
        setSavedItems(prev => [newItem, ...prev]);
    };
    
    const deleteItem = (id: number) => {
         setSavedItems(prev => prev.filter(item => item.id !== id));
    };
    
    const clearAllItems = () => {
        setSavedItems([]);
    };

    return { savedItems, setSavedItems, saveItem, deleteItem, clearAllItems };
};