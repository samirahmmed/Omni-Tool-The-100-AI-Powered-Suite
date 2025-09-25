import React, { useState, useMemo, useContext } from 'react';
import { Icons } from '../Icons';
import { ColorPickerModal } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

const parseHex = (hex: string): [number, number, number] => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    if (isNaN(r) || isNaN(g) || isNaN(b)) return [0, 0, 0];
    return [r, g, b];
};

const getLuminance = (r: number, g: number, b: number) => {
    const a = [r, g, b].map(v => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
};

const Status: React.FC<{ pass: boolean, children: React.ReactNode }> = ({ pass, children }) => (
    <div className="flex items-center gap-2">
        {pass ? <Icons.CheckSquare className="w-5 h-5 text-green-400"/> : <Icons.X className="w-5 h-5 text-red-400"/>}
        <span className={pass ? "text-green-400" : "text-red-400"}>{children}</span>
    </div>
)

export const ColorContrastChecker: React.FC = () => {
    const [fgColor, setFgColor] = useState('#ffffff');
    const [bgColor, setBgColor] = useState('#0a0a0f');
    const [pickerState, setPickerState] = useState<{ open: boolean, target: 'fg' | 'bg' | null }>({ open: false, target: null });
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    
    const contrast = useMemo(() => {
        try {
            const [r1, g1, b1] = parseHex(fgColor);
            const [r2, g2, b2] = parseHex(bgColor);
            const lum1 = getLuminance(r1, g1, b1);
            const lum2 = getLuminance(r2, g2, b2);
            return (Math.max(lum1, lum2) + 0.05) / (Math.min(lum1, lum2) + 0.05);
        } catch (e) {
            return 1;
        }
    }, [fgColor, bgColor]);
    
    const handleColorSelect = (color: string) => {
        if (pickerState.target === 'fg') {
            setFgColor(color);
        } else if (pickerState.target === 'bg') {
            setBgColor(color);
        }
        setPickerState({ open: false, target: null });
    };
    
    const handleSave = () => {
        if(tool) {
            saveItem(tool.id, JSON.stringify([fgColor, bgColor]), 'colors');
        }
    }

    return (
        <div className="space-y-4">
            <ColorPickerModal isOpen={pickerState.open} onClose={() => setPickerState({ open: false, target: null })} onColorSelect={handleColorSelect} />
            <div className="grid grid-cols-2 gap-4">
                <button onClick={() => setPickerState({ open: true, target: 'fg' })} className="w-full h-10 rounded-md border-2 neon-border flex items-center justify-between px-2">
                    <span className="font-roboto-mono">{fgColor}</span>
                    <div className="w-6 h-6 rounded-sm border" style={{ backgroundColor: fgColor }}></div>
                </button>
                 <button onClick={() => setPickerState({ open: true, target: 'bg' })} className="w-full h-10 rounded-md border-2 neon-border flex items-center justify-between px-2">
                    <span className="font-roboto-mono">{bgColor}</span>
                    <div className="w-6 h-6 rounded-sm border" style={{ backgroundColor: bgColor }}></div>
                </button>
            </div>
             <div className="p-4 rounded-lg" style={{ backgroundColor: bgColor, color: fgColor }}>
                <h3 className="text-xl font-bold">Live Preview Heading</h3>
                <p>This is some sample text to preview the color contrast. Make sure it's readable!</p>
            </div>
             <div className="animate-fade-in-up text-center bg-black/30 p-6 rounded-lg border-2 neon-border">
                <h3 className="text-lg text-gray-300">Contrast Ratio</h3>
                <p className="text-6xl font-bold font-roboto-mono my-2 neon-text">{contrast.toFixed(2)}:1</p>
                <div className="flex justify-center gap-6 mt-4">
                    <Status pass={contrast >= 4.5}>AA (Normal Text)</Status>
                    <Status pass={contrast >= 7}>AAA (Normal Text)</Status>
                </div>
                 <button onClick={handleSave} className="mt-4 bg-white/10 text-white font-bold py-1 px-4 rounded-lg hover:bg-white/20 transition-colors">Save Pair</button>
            </div>
        </div>
    );
};
