import React, { useState, useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons } from './common';

export const IdealWeightCalculator: React.FC = () => {
    const [gender, setGender] = useState<'male' | 'female'>('male');
    const [unit, setUnit] = useState<'Metric' | 'Imperial'>('Metric');
    const { state: height, setState: setHeight, undo, redo, canUndo, canRedo } = useUndoableState('');
    const { state: heightInches, setState: setHeightInches, undo: undoI, redo: redoI, canUndo: canUndoI, canRedo: canRedoI } = useUndoableState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const idealWeightRange = useMemo(() => {
        const h = parseFloat(height);
        if (!h || h <= 0) return null;

        let hInches: number;
        if (unit === 'Metric') {
            hInches = h / 2.54;
        } else {
            const hFt = h;
            const hIn = parseFloat(heightInches) || 0;
            hInches = (hFt * 12) + hIn;
        }

        if (hInches < 60) return "Height must be at least 5 feet (152.4 cm).";

        const inchesOver5Ft = hInches - 60;
        
        // Formulas converted to return kg
        const robinson = (gender === 'male' ? 52 + 1.9 * inchesOver5Ft : 49 + 1.7 * inchesOver5Ft);
        const miller = (gender === 'male' ? 56.2 + 1.41 * inchesOver5Ft : 53.1 + 1.36 * inchesOver5Ft);
        const hamwi = (gender === 'male' ? 48.0 + 2.7 * inchesOver5Ft : 45.5 + 2.2 * inchesOver5Ft);
        const devine = (gender === 'male' ? 50.0 + 2.3 * inchesOver5Ft : 45.5 + 2.3 * inchesOver5Ft);
        
        const weights = [robinson, miller, hamwi, devine];
        const min = Math.min(...weights);
        const max = Math.max(...weights);

        if (unit === 'Imperial') {
            const kgToLbs = 2.20462;
            return `${(min * kgToLbs).toFixed(1)} - ${(max * kgToLbs).toFixed(1)} lbs`;
        }
        return `${min.toFixed(1)} - ${max.toFixed(1)} kg`;

    }, [gender, height, heightInches, unit]);

    const handleSave = () => {
        if (tool && idealWeightRange && typeof idealWeightRange === 'string' && !idealWeightRange.includes('Height must be')) {
            saveItem(tool.id, `Ideal Weight Range: ${idealWeightRange}`);
        }
    };

    return (
        <div className="flex flex-col items-center space-y-6">
             <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                    <button onClick={() => setGender('male')} className={`w-full px-4 py-1 rounded-md transition-colors ${gender === 'male' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Male</button>
                    <button onClick={() => setGender('female')} className={`w-full px-4 py-1 rounded-md transition-colors ${gender === 'female' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Female</button>
                </div>
                 <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                    <button onClick={() => setUnit('Metric')} className={`w-full px-4 py-1 rounded-md transition-colors ${unit === 'Metric' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Metric</button>
                    <button onClick={() => setUnit('Imperial')} className={`w-full px-4 py-1 rounded-md transition-colors ${unit === 'Imperial' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Imperial</button>
                </div>
            </div>
            
             <div className="flex items-end gap-2 w-full max-w-sm">
                 <div className="flex-grow">
                     <label className="block text-sm font-medium text-gray-300 mb-1">{unit === 'Metric' ? 'Height (cm)' : 'Height (ft)'}</label>
                     <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
                        <input type="number" value={height} onChange={e => setHeight(e.target.value)} className="w-full bg-transparent py-2 px-3 text-white focus:outline-none" />
                        <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
                    </div>
                 </div>
                {unit === 'Imperial' && (
                     <div className="flex-grow">
                         <label className="block text-sm font-medium text-gray-300 mb-1">(in)</label>
                         <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
                            <input type="number" value={heightInches} onChange={e => setHeightInches(e.target.value)} className="w-full bg-transparent py-2 px-3 text-white focus:outline-none" />
                            <UndoRedoButtons undo={undoI} redo={redoI} canUndo={canUndoI} canRedo={canRedoI} />
                        </div>
                    </div>
                )}
            </div>

            {idealWeightRange && (
                <div className="animate-fade-in-up text-center bg-black/30 p-6 rounded-lg border-2 neon-border">
                    <h3 className="text-lg text-gray-300">Ideal Body Weight Range</h3>
                    <p className="text-4xl md:text-5xl font-bold font-roboto-mono my-2 neon-text">
                        {idealWeightRange}
                    </p>
                    <p className="text-xs text-gray-400">Based on Robinson, Miller, Hamwi & Devine formulas.</p>
                     <button onClick={handleSave} className="mt-4 bg-white/10 text-white font-bold py-1 px-4 rounded-lg hover:bg-white/20 transition-colors">Save Result</button>
                </div>
            )}
        </div>
    );
};
