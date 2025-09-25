import React, { useState, useContext } from 'react';
import { Button } from './common';
import { ToolContext } from '../../contexts';
import { useSaveItem } from '../../hooks/useSaveItem';
import { Icons } from '../Icons';

// Color conversion helpers
const hexToRgb = (hex: string): [number, number, number] | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)] : null;
};
const rgbToHex = (r: number, g: number, b: number): string => '#' + [r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
const rgbToHsl = (r: number, g: number, b: number): [number, number, number] => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h=0, s=0, l = (max + min) / 2;
    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch(max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return [h, s, l];
};
const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
    let r, g, b;
    if (s === 0) { r = g = b = l; } 
    else {
        const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }
    return [r * 255, g * 255, b * 255];
};

export const PaletteGenerator: React.FC = () => {
    const [palette, setPalette] = useState<string[]>([]);
    const [previousPalette, setPreviousPalette] = useState<string[]>([]);
    const [mode, setMode] = useState<'random' | 'mono' | 'analogous'>('random');
    const [baseColor, setBaseColor] = useState('#00ffff');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const generatePalette = () => {
        setPreviousPalette(palette);
        let newPalette: string[] = [];

        if (mode === 'random') {
            newPalette = Array.from({ length: 5 }, () => '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'));
        } else {
            const rgb = hexToRgb(baseColor);
            if (!rgb) return;
            const [h, s, l] = rgbToHsl(...rgb);
            newPalette.push(baseColor);
            for (let i = 1; i < 5; i++) {
                let newH = h, newS = s, newL = l;
                if (mode === 'mono') {
                    newL = (l + (i * 0.15)) % 1;
                } else if (mode === 'analogous') {
                    newH = (h + (i * 0.083)) % 1; // 30 degrees
                }
                newPalette.push(rgbToHex(...hslToRgb(newH, newS, newL)));
            }
        }
        setPalette(newPalette);
    };

    const handleUndo = () => {
        if (previousPalette.length > 0) {
            setPalette(previousPalette);
            setPreviousPalette([]);
        }
    };
    
    const copyToClipboard = (color: string) => navigator.clipboard.writeText(color);

    const handleSave = () => {
        if (tool && palette.length > 0) {
            saveItem(tool.id, JSON.stringify(palette), 'colors');
        }
    };

    return (
        <div className="flex flex-col items-center space-y-6">
            <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                {(['random', 'mono', 'analogous'] as const).map(m => (
                    <button key={m} onClick={() => setMode(m)} className={`px-4 py-1 rounded-md transition-colors capitalize ${mode === m ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>{m}</button>
                ))}
            </div>

            {mode !== 'random' && (
                <div className="flex items-center gap-2">
                    <label>Base Color:</label>
                    <input type="color" value={baseColor} onChange={e => setBaseColor(e.target.value)} className="w-16 h-10 bg-transparent" />
                </div>
            )}
            
            <div className="flex items-center gap-2">
                <Button onClick={generatePalette} className="!w-auto px-6">Generate</Button>
                <button onClick={handleUndo} disabled={previousPalette.length === 0} className="p-3 bg-white/10 rounded-lg hover:bg-white/20 disabled:opacity-50" title="Undo Generation"><Icons.RotateCcw className="w-6 h-6"/></button>
                {palette.length > 0 && (
                    <button onClick={handleSave} className="p-3 bg-white/10 rounded-lg hover:bg-white/20" title="Save to Collections"><Icons.Save className="w-6 h-6 text-[var(--primary-color)]" /></button>
                )}
            </div>
            <div className="flex flex-wrap justify-center gap-2 min-h-[5rem]">
                {palette.map(color => (
                    <div key={color} className="flex flex-col items-center group cursor-pointer" onClick={() => copyToClipboard(color)}>
                        <div className="w-20 h-20 rounded-lg transition-transform group-hover:scale-105 border border-white/10" style={{ backgroundColor: color }} />
                        <span className="text-sm font-roboto-mono mt-1 opacity-75 group-hover:opacity-100 group-hover:text-[var(--primary-color)]">{color}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};