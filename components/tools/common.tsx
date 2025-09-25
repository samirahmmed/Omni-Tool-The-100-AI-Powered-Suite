import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../Icons';
import { COLORS } from '../../constants';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = (props) => (
    <button {...props} className={`w-full bg-[var(--primary-color)] text-black font-bold py-3 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all text-lg disabled:opacity-50 ${props.className}`} />
);

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
     <input {...props} className={`w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none ${props.className}`} />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
    <textarea {...props} className={`w-full bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none resize-y ${props.className}`} />
);

export const CopyButton: React.FC<{ textToCopy: string; className?: string }> = ({ textToCopy, className }) => {
    const [copied, setCopied] = React.useState(false);
    const copy = () => {
        if (!textToCopy) return;
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <button onClick={copy} title="Copy to clipboard" className={`p-2 rounded-md hover:bg-white/10 text-[var(--primary-color)] disabled:opacity-50 ${className}`} disabled={!textToCopy}>
            {copied ? 'Copied!' : <Icons.Clipboard className="w-5 h-5" />}
        </button>
    );
};

const SaveButton: React.FC<{ onSave: () => void; className?: string }> = ({ onSave, className }) => {
    const [saved, setSaved] = React.useState(false);
    const handleSave = () => {
        onSave();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };
    return (
        <button onClick={handleSave} title="Save to Collections" className={`p-2 rounded-md hover:bg-white/10 text-[var(--primary-color)] disabled:opacity-50 ${className}`} disabled={saved}>
            {saved ? <Icons.CheckSquare className="w-5 h-5 text-green-400" /> : <Icons.Save className="w-5 h-5" />}
        </button>
    );
};

export const ResultBox: React.FC<{ children: React.ReactNode, className?: string, copyText?: string, onSave?: (() => void) | null }> = ({ children, className, copyText, onSave }) => (
    <div className={`relative w-full bg-black/30 border-2 border-dashed border-white/20 rounded-lg p-4 text-white ${className}`}>
        {children && (
            <div key={copyText} className="animate-fade-in-up">
                {children}
            </div>
        )}
        <div className="absolute top-2 right-2 flex gap-1">
            {onSave && copyText && <SaveButton onSave={onSave} />}
            {copyText && <CopyButton textToCopy={copyText} />}
        </div>
    </div>
);


export const UndoRedoButtons: React.FC<{ undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean; }> = ({ undo, redo, canUndo, canRedo }) => (
    <div className="flex">
        <button onClick={undo} disabled={!canUndo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50" title="Undo"><Icons.RotateCcw className="w-5 h-5"/></button>
        <button onClick={redo} disabled={!canRedo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50" title="Redo"><Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]"/></button>
    </div>
);


// Advanced Color Picker Modal
export const ColorPickerModal: React.FC<{ isOpen: boolean; onClose: () => void; onColorSelect: (color: string) => void; }> = ({ isOpen, onClose, onColorSelect }) => {
    if (!isOpen) return null;
    const [activeTab, setActiveTab] = useState('palette');
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [imagePalette, setImagePalette] = useState<string[]>([]);
    const imageCanvasRef = useRef<HTMLCanvasElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImageSrc(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    useEffect(() => {
        if (imageSrc && imageCanvasRef.current) {
            const canvas = imageCanvasRef.current;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) return;

            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = imageSrc;
            img.onload = () => {
                canvas.width = 100;
                canvas.height = 100;
                ctx.drawImage(img, 0, 0, 100, 100);
                const imageData = ctx.getImageData(0, 0, 100, 100).data;
                const colorCounts: { [key: string]: number } = {};
                for (let i = 0; i < imageData.length; i += 4 * 10) { // Sample pixels
                    const color = `rgb(${imageData[i]}, ${imageData[i+1]}, ${imageData[i+2]})`;
                    colorCounts[color] = (colorCounts[color] || 0) + 1;
                }
                const sortedColors = Object.keys(colorCounts).sort((a,b) => colorCounts[b] - colorCounts[a]);
                setImagePalette(sortedColors.slice(0, 10));
            }
        }
    }, [imageSrc]);
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={onClose}>
            <div className="bg-[var(--bg-color)] p-4 rounded-lg border neon-border w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="flex border-b border-white/10 mb-4">
                    {['palette', 'image'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 capitalize ${activeTab === tab ? 'text-[var(--primary-color)] border-b-2 border-[var(--primary-color)]' : 'text-gray-400'}`}>{tab}</button>
                    ))}
                </div>
                {activeTab === 'palette' && (
                    <div className="max-h-64 overflow-y-auto pr-2 space-y-2">
                        {Object.entries(COLORS).map(([name, colors]) => (
                            <div key={name}>
                                <h4 className="text-xs text-gray-500 uppercase font-bold">{name}</h4>
                                <div className="flex flex-wrap gap-1 mt-1">
                                    {colors.map(c => <button key={c} onClick={() => onColorSelect(c)} className="w-8 h-8 rounded-full" style={{backgroundColor: c}} />)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                {activeTab === 'image' && (
                     <div className="space-y-4">
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary-color)] file:text-black hover:file:bg-[var(--secondary-color)]" />
                        <canvas ref={imageCanvasRef} className="hidden"></canvas>
                        {imageSrc && <img src={imageSrc} alt="Preview" className="max-h-32 w-auto mx-auto rounded"/>}
                        <div className="flex flex-wrap gap-2 justify-center">
                            {imagePalette.map(c => <button key={c} onClick={() => onColorSelect(c)} className="w-10 h-10 rounded-full" style={{backgroundColor: c}} />)}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Simple Chart Components
export const Charts = {
    PieChart: ({ data }: { data: { label: string; value: number; color: string }[] }) => {
        const total = data.reduce((sum, item) => sum + item.value, 0);
        if (total === 0) return <div className="flex items-center justify-center h-full text-gray-500">No data to display.</div>;
        let cumulative = 0;
        const paths = data.map(item => {
            const percentage = item.value / total;
            const startAngle = (cumulative / total) * 360;
            const endAngle = ((cumulative + item.value) / total) * 360;
            cumulative += item.value;
            const largeArc = percentage > 0.5 ? 1 : 0;
            const x1 = 50 + 40 * Math.cos(Math.PI * (startAngle - 90) / 180);
            const y1 = 50 + 40 * Math.sin(Math.PI * (startAngle - 90) / 180);
            const x2 = 50 + 40 * Math.cos(Math.PI * (endAngle - 90) / 180);
            const y2 = 50 + 40 * Math.sin(Math.PI * (endAngle - 90) / 180);
            return <path key={item.label} d={`M 50,50 L ${x1},${y1} A 40,40 0 ${largeArc},1 ${x2},${y2} Z`} fill={item.color} />;
        });

        return (
            <div className="flex flex-col md:flex-row items-center gap-4">
                 <svg viewBox="0 0 100 100" className="w-40 h-40">{paths}</svg>
                 <div className="text-sm space-y-1">
                     {data.map(item => (
                         <div key={item.label} className="flex items-center gap-2">
                             <div className="w-3 h-3 rounded-sm" style={{backgroundColor: item.color}}></div>
                             <span>{item.label}: {item.value.toFixed(2)} ({(item.value / total * 100).toFixed(1)}%)</span>
                         </div>
                     ))}
                 </div>
            </div>
        )
    },
    LineChart: ({ data, color }: { data: { x: number; y: number }[], color: string }) => {
        if(data.length < 2) return <div className="text-gray-500">Not enough data for chart.</div>
        const maxX = Math.max(...data.map(d => d.x));
        const maxY = Math.max(...data.map(d => d.y));
        const points = data.map(d => `${(d.x/maxX)*100},${100 - (d.y/maxY)*100}`).join(' ');

        return (
            <svg viewBox="0 0 100 100" className="w-full h-48" preserveAspectRatio="none">
                 <polyline fill="none" stroke={color} strokeWidth="2" points={points} />
            </svg>
        )
    }
};