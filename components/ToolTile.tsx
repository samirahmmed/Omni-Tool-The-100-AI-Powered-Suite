
import React, { useRef, useState, useMemo } from 'react';
import { Tool } from '../types';
import { Icons } from './Icons';

interface ToolTileProps {
    tool: Tool;
    onClick: () => void;
    animationDelay: string;
    searchTerm: string;
}

export const ToolTile: React.FC<ToolTileProps> = ({ tool, onClick, animationDelay, searchTerm }) => {
    const tileRef = useRef<HTMLDivElement>(null);
    const [isClicked, setIsClicked] = useState(false);

    const descriptionSnippet = useMemo(() => {
        if (!searchTerm || !tool.description) return null;

        const lowerDesc = tool.description.toLowerCase();
        const lowerTerm = searchTerm.toLowerCase();
        const index = lowerDesc.indexOf(lowerTerm);

        if (index === -1) return null;

        const start = Math.max(0, index - 20);
        const end = Math.min(tool.description.length, index + lowerTerm.length + 20);
        const snippet = (start > 0 ? '...' : '') + tool.description.substring(start, end) + (end < tool.description.length ? '...' : '');

        const regex = new RegExp(`(${searchTerm.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
        return snippet.split(regex).map((part, i) =>
            part.toLowerCase() === lowerTerm ? (
                <mark key={i} className="bg-yellow-500/50 text-white not-italic rounded px-1">
                    {part}
                </mark>
            ) : (
                part
            )
        );
    }, [tool.description, searchTerm]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!tileRef.current) return;
        const { left, top, width, height } = tileRef.current.getBoundingClientRect();
        const x = e.clientX - left;
        const y = e.clientY - top;
        const rotateX = ((y / height) - 0.5) * -30;
        const rotateY = ((x / width) - 0.5) * 30;

        tileRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05) translateY(-8px)`;
    };

    const handleMouseLeave = () => {
        if (!tileRef.current) return;
        tileRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1) translateY(0px)';
    };

    const handleClick = () => {
        setIsClicked(true);
        onClick();
        setTimeout(() => setIsClicked(false), 400); // Duration of animation
    };

    return (
        <div
            ref={tileRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
            style={{ animationDelay }}
            className={`tool-tile group aspect-square bg-black/30 p-4 rounded-xl border border-white/10 cursor-pointer flex flex-col items-center justify-center text-center backdrop-blur-sm relative overflow-hidden ${isClicked ? 'clicked' : ''}`}
        >
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/5 to-transparent"></div>
            <div className="relative z-10 flex flex-col items-center justify-center gap-2">
                <div className="neon-glow">
                    <tool.icon className="w-8 h-8 sm:w-10 sm:h-10 text-[var(--primary-color)]" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-white mt-2">{tool.name}</h3>
                {descriptionSnippet ? (
                     <p className="text-xs text-gray-400 sm:block h-8 overflow-hidden">{descriptionSnippet}</p>
                 ) : (
                    <p className="text-xs text-gray-400 hidden sm:block">{tool.category}</p>
                 )}
            </div>
            {tool.description && (
                <div className="absolute bottom-full mb-2 w-max max-w-xs p-3 
                                bg-[var(--bg-color)]/95 border neon-border rounded-lg shadow-lg 
                                text-sm text-left text-gray-300 opacity-0 group-hover:opacity-100 
                                transition-opacity duration-200 pointer-events-none z-30 
                                transform -translate-x-1/2 left-1/2">
                    {tool.description}
                </div>
            )}
        </div>
    );
};