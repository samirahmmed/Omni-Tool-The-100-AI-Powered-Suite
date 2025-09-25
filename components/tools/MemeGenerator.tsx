import React, { useState, useRef, useEffect, useContext } from 'react';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';
import { Button } from './common';

const TextInputWithUndo: React.FC<{
    label: string;
    state: string;
    setState: (value: string) => void;
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}> = ({ label, state, setState, undo, redo, canUndo, canRedo }) => (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <div className="flex items-center gap-1">
            <input
                type="text"
                value={state}
                onChange={e => setState(e.target.value)}
                placeholder={`Enter ${label.toLowerCase()}`}
                className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"
            />
            <button onClick={undo} disabled={!canUndo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50"><Icons.RotateCcw className="w-5 h-5"/></button>
            <button onClick={redo} disabled={!canRedo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50"><Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]"/></button>
        </div>
    </div>
);


export const MemeGenerator: React.FC = () => {
    const { state: topText, setState: setTopText, undo: undoTop, redo: redoTop, canUndo: canUndoTop, canRedo: canRedoTop } = useUndoableState('');
    const { state: bottomText, setState: setBottomText, undo: undoBottom, redo: redoBottom, canUndo: canUndoBottom, canRedo: canRedoBottom } = useUndoableState('');
    const [image, setImage] = useState<string | null>(null);
    const [fontSize, setFontSize] = useState(10); // Percentage of canvas width
    const [fontColor, setFontColor] = useState('#ffffff');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => setImage(event.target?.result as string);
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    useEffect(() => {
        if (image && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const img = new Image();
            img.src = image;
            img.onload = () => {
                const maxWidth = canvas.parentElement?.clientWidth || 500;
                const scale = maxWidth / img.width;
                canvas.width = maxWidth;
                canvas.height = img.height * scale;
                
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                ctx.fillStyle = fontColor;
                ctx.strokeStyle = 'black';
                ctx.lineWidth = Math.max(2, canvas.width / 200);
                const fontSizePx = canvas.width * (fontSize / 100);
                ctx.font = `bold ${fontSizePx}px Impact`;
                ctx.textAlign = 'center';
                
                ctx.textBaseline = 'top';
                ctx.fillText(topText.toUpperCase(), canvas.width / 2, 10);
                ctx.strokeText(topText.toUpperCase(), canvas.width / 2, 10);

                ctx.textBaseline = 'bottom';
                ctx.fillText(bottomText.toUpperCase(), canvas.width / 2, canvas.height - 10);
                ctx.strokeText(bottomText.toUpperCase(), canvas.width / 2, canvas.height - 10);
            };
        }
    }, [image, topText, bottomText, fontSize, fontColor]);
    
    const downloadMeme = () => {
        if (!canvasRef.current || !image) return;
        const link = document.createElement('a');
        link.download = 'meme.png';
        link.href = canvasRef.current.toDataURL('image/png');
        link.click();
    };

    const handleSave = () => {
        if (tool && canvasRef.current && image) {
            const dataUrl = canvasRef.current.toDataURL('image/png');
            saveItem(tool.id, dataUrl, 'image');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <TextInputWithUndo label="Top Text" state={topText} setState={setTopText} undo={undoTop} redo={redoTop} canUndo={canUndoTop} canRedo={canRedoTop} />
                <TextInputWithUndo label="Bottom Text" state={bottomText} setState={setBottomText} undo={undoBottom} redo={redoBottom} canUndo={canUndoBottom} canRedo={canRedoBottom} />
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Font Size: {fontSize}%</label>
                    <input type="range" min="2" max="20" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="w-full" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Font Color</label>
                    <input type="color" value={fontColor} onChange={e => setFontColor(e.target.value)} className="w-full h-10 bg-transparent" />
                </div>
                 <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                <Button onClick={() => fileInputRef.current?.click()} className="text-base">Upload Image</Button>
                <div className="flex gap-2">
                    <Button onClick={downloadMeme} disabled={!image} className="text-base">Download</Button>
                    <Button onClick={handleSave} disabled={!image} className="text-base">Save</Button>
                </div>
            </div>
            <div className="bg-black/20 p-2 rounded-lg border border-white/10 flex items-center justify-center min-h-[300px]">
                {image ? (
                    <canvas ref={canvasRef} className="max-w-full h-auto" />
                ) : (
                    <div className="text-gray-500 text-center">Upload an image to start</div>
                )}
            </div>
        </div>
    );
};