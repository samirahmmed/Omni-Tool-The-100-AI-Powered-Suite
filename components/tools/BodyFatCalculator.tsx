import React, { useState, useMemo, useContext } from 'react';
import { Button } from './common';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons } from './common';

const InputField: React.FC<{ label: string, state: string, setState: (v: string) => void, undo: () => void, redo: () => void, canUndo: boolean, canRedo: boolean }> = ({ label, state, setState, undo, redo, canUndo, canRedo, ...props }) => (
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


const FatPercentageChart: React.FC<{ percentage: number; gender: 'male' | 'female' }> = ({ percentage, gender }) => {
    const ranges = gender === 'male' 
        ? { 'Essential': 5, 'Athletes': 13, 'Fitness': 17, 'Average': 24, 'Obese': 100 }
        : { 'Essential': 13, 'Athletes': 20, 'Fitness': 24, 'Average': 31, 'Obese': 100 };
    
    const totalWidth = 100;
    let cumulative = 0;
    
    const indicatorPosition = Math.min(Math.max(percentage, 2), 40) / 40 * 100;

    return (
        <div className="w-full mt-2">
            <div className="flex h-2 rounded-full overflow-hidden">
                {Object.values(ranges).map((range, i) => {
                    const prev = i > 0 ? Object.values(ranges)[i-1] : 0;
                    const width = (range - prev) / 40 * 100;
                    return <div key={i} className={`h-full bg-gradient-to-r from-green-500 to-red-500 opacity-${100 - i*15}`} style={{width: `${width}%`}}/>
                })}
            </div>
             <div className="relative h-4">
                <div className="absolute top-0 w-1 h-4 bg-white rounded-full" style={{ left: `${indicatorPosition}%` }}></div>
            </div>
        </div>
    );
};


export const BodyFatCalculator: React.FC = () => {
    const [gender, setGender] = useState<'male' | 'female'>('male');
    const [unit, setUnit] = useState<'Metric' | 'Imperial'>('Metric');
    const { state: height, setState: setHeight, undo: uH, redo: rH, canUndo: cuH, canRedo: crH } = useUndoableState('');
    const { state: neck, setState: setNeck, undo: uN, redo: rN, canUndo: cuN, canRedo: crN } = useUndoableState('');
    const { state: waist, setState: setWaist, undo: uW, redo: rW, canUndo: cuW, canRedo: crW } = useUndoableState('');
    const { state: hip, setState: setHip, undo: uHi, redo: rHi, canUndo: cuHi, canRedo: crHi } = useUndoableState('');
    const [result, setResult] = useState<number | null>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const calculateBodyFat = () => {
        let h = parseFloat(height);
        let n = parseFloat(neck);
        let w = parseFloat(waist);
        
        // Convert to cm if imperial
        if (unit === 'Imperial') {
            h *= 2.54;
            n *= 2.54;
            w *= 2.54;
        }

        if (gender === 'male') {
            if (!h || !n || !w || h <= 0 || n <= 0 || w <= 0) return;
            const bfp = 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450;
            setResult(bfp);
        } else {
            let hi = parseFloat(hip);
            if (unit === 'Imperial') hi *= 2.54;
            if (!h || !n || !w || !hi || h <= 0 || n <= 0 || w <= 0 || hi <= 0) return;
            const bfp = 495 / (1.29579 - 0.35004 * Math.log10(w + hi - n) + 0.22100 * Math.log10(h)) - 450;
            setResult(bfp);
        }
    };

    const handleSave = () => {
        if (tool && result) {
            saveItem(tool.id, `Estimated Body Fat: ${result.toFixed(1)}%`);
        }
    };

    return (
        <div className="space-y-4">
             <div className="grid grid-cols-2 gap-2">
                <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                    <button onClick={() => setGender('male')} className={`w-full py-1 rounded-md transition-colors ${gender === 'male' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Male</button>
                    <button onClick={() => setGender('female')} className={`w-full py-1 rounded-md transition-colors ${gender === 'female' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Female</button>
                </div>
                <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                    <button onClick={() => setUnit('Metric')} className={`w-full py-1 rounded-md transition-colors ${unit === 'Metric' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Metric (cm)</button>
                    <button onClick={() => setUnit('Imperial')} className={`w-full py-1 rounded-md transition-colors ${unit === 'Imperial' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Imperial (in)</button>
                </div>
            </div>
            <InputField label={`Height (${unit === 'Metric' ? 'cm' : 'in'})`} state={height} setState={setHeight} undo={uH} redo={rH} canUndo={cuH} canRedo={crH} />
            <InputField label={`Neck (${unit === 'Metric' ? 'cm' : 'in'})`} state={neck} setState={setNeck} undo={uN} redo={rN} canUndo={cuN} canRedo={crN} />
            <InputField label={`Waist (${unit === 'Metric' ? 'cm' : 'in'})`} state={waist} setState={setWaist} undo={uW} redo={rW} canUndo={cuW} canRedo={crW} />
            {gender === 'female' && <InputField label={`Hip (${unit === 'Metric' ? 'cm' : 'in'})`} state={hip} setState={setHip} undo={uHi} redo={rHi} canUndo={cuHi} canRedo={crHi} />}
            <Button onClick={calculateBodyFat}>Calculate</Button>
            {result !== null && (
                 <div className="animate-fade-in-up text-center bg-black/30 p-6 rounded-lg border-2 neon-border">
                    <h3 className="text-lg text-gray-300">Estimated Body Fat</h3>
                    <p className="text-6xl font-bold font-roboto-mono my-2 neon-text">
                        {result.toFixed(1)}%
                    </p>
                    <FatPercentageChart percentage={result} gender={gender} />
                    <button onClick={handleSave} className="mt-4 bg-white/10 text-white font-bold py-1 px-4 rounded-lg hover:bg-white/20 transition-colors">Save Result</button>
                </div>
            )}
        </div>
    );
};
