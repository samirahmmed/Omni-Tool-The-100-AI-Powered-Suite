import React, { useState, useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons } from './common';

const Toggle: React.FC<{ options: string[], selected: string, onSelect: (option: string) => void }> = ({ options, selected, onSelect }) => (
    <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
        {options.map(opt => (
            <button
                key={opt}
                onClick={() => onSelect(opt)}
                className={`w-full py-1 rounded-md transition-colors ${selected === opt ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}
            >
                {opt}
            </button>
        ))}
    </div>
);

// FIX: Updated the 'InputField' component's props type to accept standard HTML input attributes like 'placeholder', resolving multiple TypeScript errors.
const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string, state: string, setState: (v: string) => void, undo: () => void, redo: () => void, canUndo: boolean, canRedo: boolean }> = ({ label, state, setState, undo, redo, canUndo, canRedo, ...props }) => (
     <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
             <input
                {...props}
                value={state}
                onChange={(e) => setState(e.target.value)}
                type="number"
                className="w-full bg-transparent py-2 px-3 text-white focus:outline-none"
            />
            <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
        </div>
    </div>
);

const BmiGauge: React.FC<{ bmi: number }> = ({ bmi }) => {
    const percentage = Math.min(Math.max(((bmi - 15) / (35 - 15)) * 100, 0), 100);
    return (
        <div className="w-full bg-gray-700 rounded-full h-2.5 my-2">
            <div className="bg-gradient-to-r from-blue-400 via-green-400 to-red-500 h-2.5 rounded-full relative">
                <div className="absolute top-[-4px] w-1 h-4 bg-white rounded-full" style={{ left: `${percentage}%` }}></div>
            </div>
            <div className="flex justify-between text-xs text-gray-400">
                <span>15</span>
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
                 <span>35+</span>
            </div>
        </div>
    );
};

export const BmiCalculator: React.FC = () => {
    const [unit, setUnit] = useState<'Metric' | 'Imperial'>('Metric');
    const { state: weight, setState: setWeight, undo: undoW, redo: redoW, canUndo: canUndoW, canRedo: canRedoW } = useUndoableState('');
    const { state: height, setState: setHeight, undo: undoH, redo: redoH, canUndo: canUndoH, canRedo: canRedoH } = useUndoableState('');
    const { state: heightInches, setState: setHeightInches, undo: undoI, redo: redoI, canUndo: canUndoI, canRedo: canRedoI } = useUndoableState('');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const { bmi, category, color, ponderalIndex } = useMemo(() => {
        const w = parseFloat(weight);
        const h = parseFloat(height);

        if (!w || !h || w <= 0 || h <= 0) {
            return { bmi: null, category: null, color: 'text-white', ponderalIndex: null };
        }

        let bmiValue: number;
        let ponderalValue: number;
        let heightInMeters: number;

        if (unit === 'Metric') {
            // weight in kg, height in cm
            heightInMeters = h / 100;
            bmiValue = w / Math.pow(heightInMeters, 2);
            ponderalValue = w / Math.pow(heightInMeters, 3);
        } else {
            // weight in lbs, height in ft + inches
            const hInches = parseFloat(heightInches) || 0;
            const totalHeightInInches = (h * 12) + hInches;
            heightInMeters = totalHeightInInches * 0.0254;
            const weightInKg = w * 0.453592;
            bmiValue = weightInKg / Math.pow(heightInMeters, 2);
            ponderalValue = weightInKg / Math.pow(heightInMeters, 3);
        }

        if (isNaN(bmiValue) || !isFinite(bmiValue)) {
             return { bmi: null, category: null, color: 'text-white', ponderalIndex: null };
        }
        
        let cat, col;
        if (bmiValue < 18.5) { cat = 'Underweight'; col = 'text-yellow-400'; }
        else if (bmiValue < 24.9) { cat = 'Normal weight'; col = 'text-green-400'; }
        else if (bmiValue < 29.9) { cat = 'Overweight'; col = 'text-orange-400'; }
        else { cat = 'Obesity'; col = 'text-red-500'; }

        return { bmi: bmiValue, category: cat, color: col, ponderalIndex: ponderalValue };

    }, [unit, weight, height, heightInches]);

    const handleSave = () => {
        if (tool && bmi) {
            const content = `BMI Result:\n- BMI: ${bmi.toFixed(1)}\n- Category: ${category}\n- Ponderal Index: ${ponderalIndex?.toFixed(1)}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="space-y-6">
            <Toggle options={['Metric', 'Imperial']} selected={unit} onSelect={(opt) => setUnit(opt as 'Metric' | 'Imperial')} />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                    label={unit === 'Metric' ? 'Weight (kg)' : 'Weight (lbs)'}
                    state={weight} setState={setWeight} undo={undoW} redo={redoW} canUndo={canUndoW} canRedo={canRedoW}
                    placeholder={unit === 'Metric' ? 'e.g. 70' : 'e.g. 154'}
                />
                {unit === 'Metric' ? (
                    <InputField
                        label="Height (cm)"
                        state={height} setState={setHeight} undo={undoH} redo={redoH} canUndo={canUndoH} canRedo={canRedoH}
                        placeholder="e.g. 175"
                    />
                ) : (
                    <div className="flex gap-2">
                        <InputField label="Height (ft)" state={height} setState={setHeight} undo={undoH} redo={redoH} canUndo={canUndoH} canRedo={canRedoH} placeholder="e.g. 5"/>
                        <InputField label="(in)" state={heightInches} setState={setHeightInches} undo={undoI} redo={redoI} canUndo={canUndoI} canRedo={canRedoI} placeholder="e.g. 9"/>
                    </div>
                )}
            </div>

            {bmi !== null && (
                <div key={bmi} className="animate-fade-in-up text-center bg-black/30 p-6 rounded-lg border-2 neon-border">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="text-lg text-gray-300">Your BMI</h3>
                            <p className="text-6xl font-bold font-roboto-mono my-2" style={{ color: 'var(--primary-color)' }}>
                                {bmi.toFixed(1)}
                            </p>
                            <p className={`text-xl font-semibold ${color}`}>{category}</p>
                        </div>
                        <div>
                             <h3 className="text-lg text-gray-300">Ponderal Index</h3>
                             <p className="text-6xl font-bold font-roboto-mono my-2" style={{ color: 'var(--primary-color)' }}>
                                {ponderalIndex?.toFixed(1)}
                            </p>
                            <p className="text-xl font-semibold text-gray-400">kg/m³</p>
                        </div>
                    </div>
                    <BmiGauge bmi={bmi} />
                    <button onClick={handleSave} className="mt-4 bg-white/10 text-white font-bold py-1 px-4 rounded-lg hover:bg-white/20 transition-colors">Save Result</button>
                </div>
            )}
        </div>
    );
};