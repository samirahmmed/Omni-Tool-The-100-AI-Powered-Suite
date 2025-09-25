import React, { useState } from 'react';

const hexToRgb = (hex: string) => {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
};

const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255; g /= 255; b /= 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h=0, s=0, l = (max + min) / 2;

    if (max !== min) {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const ColorValue: React.FC<{ label: string; value: string }> = ({ label, value }) => {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }
    return (
        <div className="bg-black/30 p-3 rounded-lg flex justify-between items-center border border-white/10">
            <div>
                <span className="text-xs text-gray-400">{label}</span>
                <p className="font-roboto-mono text-white">{value}</p>
            </div>
            <button onClick={copy} className="text-sm text-[var(--primary-color)] hover:text-white">
                {copied ? 'Copied!' : 'Copy'}
            </button>
        </div>
    );
};

export const ColorPicker: React.FC = () => {
    const [color, setColor] = useState('#00ffff');

    const rgb = hexToRgb(color);
    const hsl = rgb ? rgbToHsl(rgb.r, rgb.g, rgb.b) : null;
    
    return (
        <div className="flex flex-col items-center space-y-6">
            <div className="relative w-48 h-48 rounded-full border-4 border-white/20" style={{ backgroundColor: color }}>
                <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
            </div>

            <div className="w-full max-w-sm space-y-3">
                <ColorValue label="HEX" value={color} />
                {rgb && <ColorValue label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} />}
                {hsl && <ColorValue label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />}
            </div>
        </div>
    );
};
