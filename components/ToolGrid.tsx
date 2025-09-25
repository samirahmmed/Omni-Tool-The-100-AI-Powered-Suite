
import React from 'react';
import { Tool } from '../types';
import { ToolTile } from './ToolTile';

interface ToolGridProps {
    tools: Tool[];
    onToolClick: (tool: Tool) => void;
    searchTerm: string;
}

export const ToolGrid: React.FC<ToolGridProps> = ({ tools, onToolClick, searchTerm }) => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {tools.map((tool, index) => (
                <ToolTile 
                    key={tool.id} 
                    tool={tool} 
                    onClick={() => onToolClick(tool)} 
                    animationDelay={`${index * 50}ms`}
                    searchTerm={searchTerm}
                />
            ))}
        </div>
    );
};