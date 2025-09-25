import React, { useState, useMemo, useContext } from 'react';
import { Input, Charts, Button } from './common';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons } from './common';

const ResultDisplay: React.FC<{ label: string; value: string; unit: string; }> = ({ label, value, unit }) => (
    <div className="bg-black/20 p-4 rounded-lg border border-white/10 text-center">
        <h4 className="text-sm text-gray-400">{label}</h4>
        <p className="text-3xl font-bold neon-text font-roboto-mono">{value}<span className="text-lg">{unit}</span></p>
    </div>
);

const MacroSlider: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({ label, value, onChange }) => (
    <div>
        <label className="text-gray-300">{label}: {value}%</label>
        <input type="range" min="0" max="100" value={value} onChange={e => onChange(Number(e.target.value))} className="w-full" />
    </div>
);

const presets = {
    'Weight Loss': { p: 40, c: 30, f: 30 },
    'Muscle Gain': { p: 30, c: 40, f: 30 },
    'Maintenance': { p: 30, c: 50, f: 20 },
};

export const MacroCalculator: React.FC = () => {
    const { state: calories, setState: setCalories, undo, redo, canUndo, canRedo } = useUndoableState('2000');
    const [protein, setProtein] = useState(30);
    const [carbs, setCarbs] = useState(40);
    const [fat, setFat] = useState(30);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const { proteinGrams, carbsGrams, fatGrams } = useMemo(() => {
        const totalCalories = parseFloat(calories);
        if (isNaN(totalCalories) || totalCalories <= 0) return { proteinGrams: 0, carbsGrams: 0, fatGrams: 0 };
        
        const pG = (totalCalories * (protein / 100)) / 4;
        const cG = (totalCalories * (carbs / 100)) / 4;
        const fG = (totalCalories * (fat / 100)) / 9;

        return { proteinGrams: Math.round(pG), carbsGrams: Math.round(cG), fatGrams: Math.round(fG) };
    }, [calories, protein, carbs, fat]);

    const handlePreset = (preset: keyof typeof presets) => {
        const { p, c, f } = presets[preset];
        setProtein(p);
        setCarbs(c);
        setFat(f);
    };

    const handleSave = () => {
        if (tool) {
            const content = `Macro Plan (${calories} kcal):\n- Protein: ${proteinGrams}g (${protein}%)\n- Carbs: ${carbsGrams}g (${carbs}%)\n- Fat: ${fatGrams}g (${fat}%)`;
            saveItem(tool.id, content);
        }
    };

    const chartData = [
        { label: 'Protein', value: proteinGrams * 4, color: '#00ffff' },
        { label: 'Carbs', value: carbsGrams * 4, color: '#ff00ff' },
        { label: 'Fat', value: fatGrams * 9, color: '#ffff00' },
    ];
    
    return (
        <div className="space-y-4">
             <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
                <input type="number" value={calories} onChange={e => setCalories(e.target.value)} placeholder="Daily Calories (e.g., 2000)" className="w-full bg-transparent py-2 px-3 text-white focus:outline-none"/>
                 <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
             </div>
             <div className="flex gap-2">
                {Object.keys(presets).map(p => (
                    <Button key={p} onClick={() => handlePreset(p as keyof typeof presets)} className="!w-full text-sm !py-1">{p}</Button>
                ))}
            </div>
            <div className="space-y-2">
                <MacroSlider label="Protein" value={protein} onChange={setProtein} />
                <MacroSlider label="Carbs" value={carbs} onChange={setCarbs} />
                <MacroSlider label="Fat" value={fat} onChange={setFat} />
            </div>
             <div className="grid grid-cols-3 gap-4">
                <ResultDisplay label="Protein" value={String(proteinGrams)} unit="g" />
                <ResultDisplay label="Carbs" value={String(carbsGrams)} unit="g" />
                <ResultDisplay label="Fat" value={String(fatGrams)} unit="g" />
            </div>
            <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                <Charts.PieChart data={chartData} />
            </div>
            <Button onClick={handleSave}>Save Macro Plan</Button>
        </div>
    );
};
