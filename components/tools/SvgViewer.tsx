import React, { useContext, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { TextArea } from './common';
import { Icons } from '../Icons';

const defaultSvg = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="40" stroke="cyan" stroke-width="4" fill="magenta" />
</svg>`;

export const SvgViewer: React.FC = () => {
    const [savedSvg, setSavedSvg] = useLocalStorage('omnitool-svg-viewer', defaultSvg);
    const { state: svgCode, setState: setSvgCode, undo, redo, canUndo, canRedo } = useUndoableState(savedSvg);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    useEffect(() => {
        if (svgCode !== savedSvg) {
            setSavedSvg(svgCode);
        }
    }, [svgCode, savedSvg, setSavedSvg]);

    const handleSave = () => {
        if (tool && svgCode.trim()) {
            saveItem(tool.id, svgCode, 'code');
        }
    };
    
    return (
        <div className="h-[70vh] flex flex-col gap-2">
            <div className="flex justify-end items-center gap-2">
                 <button onClick={handleSave} className="p-2 rounded-lg hover:bg-white/10 bg-black/30 border border-white/10" title="Save to Collections">
                    <Icons.Save className="w-5 h-5" />
                </button>
                 <button onClick={undo} disabled={!canUndo} className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed bg-black/30 border border-white/10" title="Undo (Ctrl+Z)">
                    <Icons.RotateCcw className="w-5 h-5" />
                </button>
                <button onClick={redo} disabled={!canRedo} className="p-2 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed bg-black/30 border border-white/10" title="Redo (Ctrl+Y)">
                    <Icons.RotateCcw className="w-5 h-5 transform scale-x-[-1]" />
                </button>
            </div>
            <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextArea value={svgCode} onChange={e => setSvgCode(e.target.value)} className="h-full font-roboto-mono" />
                <div className="bg-black/20 p-4 rounded-lg border border-white/10 flex items-center justify-center">
                    <div dangerouslySetInnerHTML={{ __html: svgCode }} />
                </div>
            </div>
        </div>
    );
};