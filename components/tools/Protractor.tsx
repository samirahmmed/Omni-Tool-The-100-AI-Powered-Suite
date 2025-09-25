import React, { useState, useRef } from 'react';
import { Icons } from '../Icons';

export const Protractor: React.FC = () => {
    const [angle, setAngle] = useState(45);
    const protractorRef = useRef<HTMLDivElement>(null);

    // This is a simplified visual tool, not a pixel-perfect measurement device.
    
    return (
        <div className="flex flex-col items-center space-y-4">
             <div ref={protractorRef} className="relative w-96 h-48 bg-transparent overflow-hidden">
                <div className="absolute bottom-0 left-0 w-full h-full border-2 neon-border rounded-t-full border-b-0"></div>
                {/* Markings */}
                {Array.from({ length: 19 }).map((_, i) => (
                    <div key={i} className="absolute bottom-0 left-1/2 w-px h-2 bg-[var(--primary-color)] origin-bottom"
                         style={{ transform: `translateX(-50%) rotate(${i * 10 - 90}deg) translateY(-188px)`}}>
                    </div>
                ))}
                {/* Line */}
                <div className="absolute bottom-0 left-1/2 w-48 h-0.5 bg-[var(--secondary-color)] origin-left"
                    style={{ transform: `rotate(${-angle}deg)` }}>
                </div>
            </div>
            <div className="flex items-center gap-2">
                 <input
                    type="range"
                    min="0"
                    max="180"
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                    className="w-64"
                />
                <span className="text-xl neon-text font-roboto-mono w-20 text-center">{angle}°</span>
            </div>
        </div>
    );
};
