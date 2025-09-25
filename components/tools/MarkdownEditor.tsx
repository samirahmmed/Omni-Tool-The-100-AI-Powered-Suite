import React, { useEffect, useContext } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';

// Basic markdown to HTML converter
const convertMarkdown = (text: string) => {
    return text
        .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold mb-4">$1</h1>')
        .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold mb-3">$1</h2>')
        .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold mb-2">$1</h3>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^\s*\n\*/gm, '<ul>\n*')
        .replace(/^(\*.+)\s*\n([^*])/gm, '$1\n</ul>\n\n$2')
        .replace(/^\* (.*)/gm, '<li>$1</li>')
        .replace(/`([^`]+)`/g, '<code class="bg-gray-700 text-yellow-300 px-2 py-1 rounded">$1</code>')
        .replace(/\n/g, '<br />'); // Handle line breaks
};

export const MarkdownEditor: React.FC = () => {
    const [savedMarkdown, setSavedMarkdown] = useLocalStorage<string>('omnitool-markdown', `# Markdown Editor\n\n**Start typing** to see the *live preview*!\n\n- Lists are supported\n- Just like this one`);
    const { state: markdown, setState: setMarkdown, undo, redo, canUndo, canRedo } = useUndoableState(savedMarkdown);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    // Persist changes to local storage
    useEffect(() => {
        if (markdown !== savedMarkdown) {
            setSavedMarkdown(markdown);
        }
    }, [markdown, savedMarkdown, setSavedMarkdown]);

    const preview = React.useMemo(() => convertMarkdown(markdown), [markdown]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            undo();
        }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
            e.preventDefault();
            redo();
        }
    };
    
    const handleSaveToCollections = () => {
        if (tool && markdown.trim()) {
            saveItem(tool.id, markdown);
        }
    };

    return (
        <div className="flex flex-col h-[70vh] gap-4">
             <div className="flex-shrink-0 flex items-center justify-end gap-2">
                 <button onClick={handleSaveToCollections} className="p-2 rounded-lg hover:bg-white/10 bg-black/30 border border-white/10" title="Save snapshot to Collections">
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
                <textarea
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="w-full h-full bg-black/30 border-2 neon-border rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none resize-none font-roboto-mono"
                    aria-label="Markdown Input"
                />
                <div
                    className="w-full h-full bg-black/20 p-4 rounded-lg border border-white/10 overflow-y-auto prose prose-invert max-w-none prose-p:text-gray-300 prose-h1:neon-text prose-h2:text-white prose-h3:text-white"
                    dangerouslySetInnerHTML={{ __html: preview }}
                    aria-label="Markdown Preview"
                />
            </div>
        </div>
    );
};
