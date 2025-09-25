import React, { useState } from 'react';

// NOTE: cm is an approximation based on 96 DPI.
const Ruler: React.FC = () => {
    const [width, setWidth] = useState(500);
    const ppi = 96;
    const cm_per_inch = 2.54;

    const renderTicks = (unit: 'px' | 'cm') => {
        const ticks = [];
        const numTicks = unit === 'px' ? Math.floor(width / 50) : Math.floor((width / ppi) * cm_per_inch);
        const spacing = unit === 'px' ? 50 : ppi / cm_per_inch;

        for (let i = 0; i <= numTicks; i++) {
            ticks.push(
                <div key={i} className="absolute top-0 h-full" style={{ left: `${i * spacing}px` }}>
                    <div className="w-px h-4 bg-white"></div>
                    <span className="absolute top-4 text-xs -translate-x-1/2">{i * (unit === 'px' ? 50 : 1)}</span>
                </div>
            );
        }
        return ticks;
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <label>Width:</label>
                <input type="range" min="100" max="1000" value={width} onChange={e => setWidth(Number(e.target.value))} className="w-full" />
                <span>{width}px</span>
            </div>
            <div className="w-full overflow-x-auto p-2">
                <div className="relative h-8 bg-black/50 border border-white/50" style={{ width: `${width}px` }}>
                    {renderTicks('px')}
                </div>
                 <div className="relative h-8 bg-black/50 border border-white/50 mt-4" style={{ width: `${width}px` }}>
                    {renderTicks('cm')}
                </div>
            </div>
        </div>
    );
};

export { Ruler };
