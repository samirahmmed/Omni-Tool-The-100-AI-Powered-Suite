import React, { useState, useContext, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { GOOGLE_FONTS } from '../../constants';
import { TextArea, Input, Button } from './common';
import { Icons } from '../Icons';

export const FontPreviewer: React.FC = () => {
    const [savedText, setSavedText] = useLocalStorage('omnitool-font-text', 'The quick brown fox jumps over the lazy dog.');
    const { state: text, setState: setText, undo, redo, canUndo, canRedo } = useUndoableState(savedText);
    const [selectedFont, setSelectedFont] = useState(GOOGLE_FONTS[0]);
    const [fontSize, setFontSize] = useState(32);
    const [fontColor, setFontColor] = useState('#ffffff');
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    useEffect(() => {
        if (text !== savedText) {
            setSavedText(text);
        }
    }, [text, savedText, setSavedText]);

    const handleSave = () => {
        if (tool && text.trim()) {
            const contentToSave = `Font: ${selectedFont}\nSize: ${fontSize}px\nColor: ${fontColor}\n\n${text}`;
            saveItem(tool.id, contentToSave);
        }
    };

    return (
        <div className="space-y-4">
             <div className="flex items-center gap-1">
                <TextArea value={text} onChange={e => setText(e.target.value)} className="h-24 flex-grow" />
                 <div className="flex flex-col gap-1">
                    <button onClick={undo} disabled={!canUndo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50"><Icons.RotateCcw className="w-5 h-5"/></button>
                    <button onClick={redo} disabled={!canRedo} className="p-2 rounded-md hover:bg-white/10 disabled:opacity-50"><Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]"/></button>
                 </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <select
                    value={selectedFont}
                    onChange={e => setSelectedFont(e.target.value)}
                    className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none"
                >
                    {GOOGLE_FONTS.map(font => <option key={font} value={font}>{font}</option>)}
                </select>
                <div className="flex items-center gap-2">
                    <input type="range" min="12" max="100" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="w-full" />
                    <span className="w-12 text-center">{fontSize}px</span>
                </div>
                 <Input type="color" value={fontColor} onChange={e => setFontColor(e.target.value)} />
            </div>
            <div className="w-full bg-black/30 border-2 border-dashed border-white/20 rounded-lg p-4 min-h-[10rem] flex items-center justify-center" >
                <p style={{ fontFamily: selectedFont, fontSize: `${fontSize}px`, color: fontColor }}>{text}</p>
            </div>
            <Button onClick={handleSave} className="!w-auto text-base px-6">Save to Collections</Button>
        </div>
    );
};