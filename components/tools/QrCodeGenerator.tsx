import React, { useState, useMemo, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';
import { ColorPickerModal } from './common';

export const QrCodeGenerator: React.FC = () => {
    const { state: text, setState: setText, undo, redo, canUndo, canRedo } = useUndoableState('');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [qrError, setQrError] = useState<string | null>(null);
    const [size, setSize] = useState(250);
    const [color, setColor] = useState('000000');
    const [bgColor, setBgColor] = useState('ffffff');
    const [margin, setMargin] = useState(1);
    const [isPickerOpen, setPickerOpen] = useState<{ open: boolean, target: 'fg' | 'bg' | null }>({ open: false, target: null });
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const generateQrCode = () => {
        if (!text.trim()) {
            alert('Please enter some text or a URL.');
            return;
        }
        setQrError(null);
        const encodedText = encodeURIComponent(text);
        const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodedText}&color=${color}&bgcolor=${bgColor}&margin=${margin}`;
        setQrCodeUrl(url);
    };
    
    const handleColorSelect = (selectedColor: string) => {
        const hex = selectedColor.substring(1); // remove #
        if (isPickerOpen.target === 'fg') {
            setColor(hex);
        } else if (isPickerOpen.target === 'bg') {
            setBgColor(hex);
        }
        setPickerOpen({ open: false, target: null });
    };

    const handleImageError = () => {
        setQrError('Failed to load QR code. The service may be unavailable.');
        setQrCodeUrl('');
    };
    
    const handleSave = () => {
        if (tool && qrCodeUrl) {
            // Saving the URL which can be used in an <img> tag
            saveItem(tool.id, qrCodeUrl, 'image');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
    };

    return (
        <div className="flex flex-col items-center">
            <ColorPickerModal isOpen={isPickerOpen.open} onClose={() => setPickerOpen({ open: false, target: null })} onColorSelect={handleColorSelect} />
            <div className="w-full max-w-md space-y-4 mb-4">
                 <div className="relative">
                    <input
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Enter URL or text"
                        className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-4 pr-16 text-white focus:outline-none"
                    />
                    <div className="absolute top-1/2 -translate-y-1/2 right-1 flex">
                        <button onClick={undo} disabled={!canUndo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50" title="Undo"><Icons.RotateCcw className="w-5 h-5"/></button>
                        <button onClick={redo} disabled={!canRedo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50" title="Redo"><Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]"/></button>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setPickerOpen({open: true, target: 'fg'})} className="w-full h-10 rounded-md border-2 neon-border flex items-center justify-between px-2">
                        <span>Color</span>
                        <div className="w-6 h-6 rounded-sm border" style={{ backgroundColor: `#${color}` }}></div>
                    </button>
                    <button onClick={() => setPickerOpen({open: true, target: 'bg'})} className="w-full h-10 rounded-md border-2 neon-border flex items-center justify-between px-2">
                        <span>Background</span>
                        <div className="w-6 h-6 rounded-sm border" style={{ backgroundColor: `#${bgColor}` }}></div>
                    </button>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-300">Size: {size}px</label>
                    <input type="range" min="100" max="500" step="10" value={size} onChange={e => setSize(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">Margin: {margin}</label>
                    <input type="range" min="0" max="10" value={margin} onChange={e => setMargin(Number(e.target.value))} className="w-full" />
                </div>
            </div>
            <button
                onClick={generateQrCode}
                className="bg-[var(--primary-color)] text-black font-bold py-2 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all mb-6"
            >
                Generate QR Code
            </button>

            {qrError && (
                <div className="p-4 bg-red-900/50 text-red-300 rounded-lg">
                    {qrError}
                </div>
            )}

            {qrCodeUrl && (
                <div className="p-4 rounded-lg animate-fade-in-up" style={{backgroundColor: `#${bgColor}`}}>
                    <img
                        src={qrCodeUrl}
                        alt="Generated QR Code"
                        width={size}
                        height={size}
                        onError={handleImageError}
                    />
                    <div className="flex justify-center gap-2 mt-2">
                         <a href={qrCodeUrl} download="qrcode.png" className="bg-green-600 text-white px-3 py-1 rounded-md text-sm">Download</a>
                         <button onClick={handleSave} className="bg-blue-600 text-white px-3 py-1 rounded-md text-sm">Save</button>
                    </div>
                </div>
            )}
        </div>
    );
};
