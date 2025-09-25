import React, { useState, useRef, useContext } from 'react';
import { Button } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
    <div>
        <label htmlFor={props.id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            {...props}
            type="number"
            className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"
        />
    </div>
);

export const ImageResizer: React.FC = () => {
    const [image, setImage] = useState<string | null>(null);
    const [originalDims, setOriginalDims] = useState({ w: 0, h: 0 });
    const [width, setWidth] = useState('');
    const [height, setHeight] = useState('');
    const [keepAspectRatio, setKeepAspectRatio] = useState(true);
    const [outputFormat, setOutputFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
    const [resizedImage, setResizedImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    setOriginalDims({ w: img.width, h: img.height });
                    setWidth(String(img.width));
                    setHeight(String(img.height));
                };
                img.src = event.target?.result as string;
                setImage(event.target?.result as string);
                setResizedImage(null);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newWidth = e.target.value;
        setWidth(newWidth);
        if (keepAspectRatio && originalDims.w > 0) {
            const ratio = originalDims.h / originalDims.w;
            setHeight(String(Math.round(Number(newWidth) * ratio)));
        }
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newHeight = e.target.value;
        setHeight(newHeight);
        if (keepAspectRatio && originalDims.h > 0) {
            const ratio = originalDims.w / originalDims.h;
            setWidth(String(Math.round(Number(newHeight) * ratio)));
        }
    };
    
    const handleResize = () => {
        if (!image || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const img = new Image();
        img.src = image;
        img.onload = () => {
            canvas.width = Number(width);
            canvas.height = Number(height);
            ctx.drawImage(img, 0, 0, Number(width), Number(height));
            setResizedImage(canvas.toDataURL(outputFormat));
        };
    };

    const handleSave = () => {
        if (tool && resizedImage) {
            saveItem(tool.id, resizedImage, 'image');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                <Button onClick={() => fileInputRef.current?.click()} className="text-base">
                    {image ? 'Change Image' : 'Upload Image'}
                </Button>
                {image && (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            <InputField id="width" label="Width (px)" value={width} onChange={handleWidthChange} />
                            <InputField id="height" label="Height (px)" value={height} onChange={handleHeightChange} />
                        </div>
                        <div>
                            <label htmlFor="format" className="block text-sm font-medium text-gray-300 mb-1">Output Format</label>
                            <select id="format" value={outputFormat} onChange={e => setOutputFormat(e.target.value as any)} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                                <option value="image/png">PNG</option>
                                <option value="image/jpeg">JPEG</option>
                                <option value="image/webp">WEBP</option>
                            </select>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer text-gray-300">
                            <input type="checkbox" checked={keepAspectRatio} onChange={e => setKeepAspectRatio(e.target.checked)} className="form-checkbox h-5 w-5 bg-transparent neon-border" />
                            <span>Keep Aspect Ratio</span>
                        </label>
                        <Button onClick={handleResize} className="text-base">
                            Resize Image
                        </Button>
                    </>
                )}
            </div>
            <div className="bg-black/20 p-2 rounded-lg border border-white/10 flex items-center justify-center min-h-[300px]">
                {resizedImage ? (
                    <div className="text-center space-y-2">
                        <img src={resizedImage} alt="Resized" className="max-w-full max-h-64 h-auto" />
                        <div className="flex gap-2 justify-center">
                            <a href={resizedImage} download={`resized-image.${outputFormat.split('/')[1]}`} className="inline-block bg-green-500 text-white font-bold py-2 px-4 rounded-lg">Download</a>
                            <Button onClick={handleSave} className="!w-auto text-sm !py-2">Save to Collections</Button>
                        </div>
                    </div>
                ) : image ? (
                    <img src={image} alt="Original" className="max-w-full max-h-80 h-auto" />
                ) : (
                    <div className="text-gray-500 text-center">Upload an image to start</div>
                )}
                <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
        </div>
    );
};