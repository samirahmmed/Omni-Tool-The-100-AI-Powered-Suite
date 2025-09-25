import React, { useState, useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { UndoRedoButtons, Button } from './common';
import { Icons } from '../Icons';

type Category = 'length' | 'weight' | 'temperature' | 'data' | 'time';

interface ConverterState {
    category: Category;
    fromUnit: string;
    toUnit: string;
}

const CONVERSION_FACTORS: Record<Category, Record<string, number>> = {
    length: {
        'Meters': 1, 'Kilometers': 1000, 'Centimeters': 0.01, 'Millimeters': 0.001,
        'Miles': 1609.34, 'Yards': 0.9144, 'Feet': 0.3048, 'Inches': 0.0254,
    },
    weight: {
        'Grams': 1, 'Kilograms': 1000, 'Milligrams': 0.001,
        'Pounds': 453.592, 'Ounces': 28.3495, 'Tonnes': 1000000,
    },
    temperature: { 'Celsius': 1, 'Fahrenheit': 1, 'Kelvin': 1 },
    data: {
        'Bytes': 1, 'Kilobytes': 1024, 'Megabytes': 1024**2, 'Gigabytes': 1024**3, 'Terabytes': 1024**4,
    },
    time: {
        'Seconds': 1, 'Minutes': 60, 'Hours': 3600, 'Days': 86400, 'Weeks': 604800,
    }
};

const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }> = ({ options, ...props }) => (
    <select {...props} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
);

export const UnitConverter: React.FC = () => {
    const [state, setState] = useState<ConverterState>({
        category: 'length', fromUnit: 'Meters', toUnit: 'Feet',
    });
    const { state: inputValue, setState: setInputValue, undo, redo, canUndo, canRedo } = useUndoableState('1');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    
    const { category, fromUnit, toUnit } = state;

    const unitsForCategory = Object.keys(CONVERSION_FACTORS[category]);

    const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newCategory = e.target.value as Category;
        const newUnits = Object.keys(CONVERSION_FACTORS[newCategory]);
        setState({ category: newCategory, fromUnit: newUnits[0], toUnit: newUnits[1] || newUnits[0] });
    };
    
    const handleSwap = () => setState(s => ({...s, fromUnit: s.toUnit, toUnit: s.fromUnit}));

    const outputValue = useMemo(() => {
        const inputNum = parseFloat(inputValue);
        if (isNaN(inputNum)) return '';

        if (category === 'temperature') {
            if (fromUnit === toUnit) return inputNum;
            if (fromUnit === 'Celsius') {
                if (toUnit === 'Fahrenheit') return (inputNum * 9/5) + 32;
                if (toUnit === 'Kelvin') return inputNum + 273.15;
            }
            if (fromUnit === 'Fahrenheit') {
                if (toUnit === 'Celsius') return (inputNum - 32) * 5/9;
                if (toUnit === 'Kelvin') return ((inputNum - 32) * 5/9) + 273.15;
            }
            if (fromUnit === 'Kelvin') {
                if (toUnit === 'Celsius') return inputNum - 273.15;
                if (toUnit === 'Fahrenheit') return ((inputNum - 273.15) * 9/5) + 32;
            }
            return inputNum;
        } else {
            const fromFactor = CONVERSION_FACTORS[category][fromUnit];
            const toFactor = CONVERSION_FACTORS[category][toUnit];
            const resultInBase = inputNum * fromFactor;
            const result = resultInBase / toFactor;
            return result;
        }
    }, [inputValue, fromUnit, toUnit, category]);
    
    const handleSave = () => {
        if(tool && outputValue !== '') {
            const content = `${inputValue} ${fromUnit} = ${outputValue} ${toUnit}`;
            saveItem(tool.id, content);
        }
    }

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                <SelectInput options={['length', 'weight', 'temperature', 'data', 'time']} value={category} onChange={handleCategoryChange} />
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">From</label>
                    <SelectInput options={unitsForCategory} value={fromUnit} onChange={e => setState(s => ({...s, fromUnit: e.target.value}))} />
                </div>
                <button onClick={handleSwap} className="p-2 bg-white/10 rounded-lg hover:bg-[var(--primary-color)] hover:text-black"><Icons.ArrowRightLeft className="w-6 h-6"/></button>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">To</label>
                     <SelectInput options={unitsForCategory} value={toUnit} onChange={e => setState(s => ({...s, toUnit: e.target.value}))} />
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Input</label>
                 <div className="flex items-center gap-1 bg-black/30 border-2 neon-border rounded-lg pr-1">
                    <input
                        type="number"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        className="w-full bg-transparent py-2 px-4 text-white focus:outline-none"
                    />
                    <UndoRedoButtons undo={undo} redo={redo} canUndo={canUndo} canRedo={canRedo} />
                </div>
            </div>
            <div className="flex justify-between items-center">
                 <h3 className="text-lg font-semibold text-white">Result</h3>
                 <Button onClick={handleSave} disabled={outputValue === ''} className="!w-auto !py-1 px-4 text-sm">Save</Button>
            </div>
            <div className="w-full bg-black/30 border-2 border-dashed border-white/20 rounded-lg p-4 text-2xl neon-text font-roboto-mono break-all">
                {outputValue !== '' ? Number(outputValue).toLocaleString(undefined, { maximumFractionDigits: 5 }) : '...'}
            </div>
        </div>
    );
};
