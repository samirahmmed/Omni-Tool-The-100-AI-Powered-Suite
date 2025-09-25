import React, { useState, useEffect } from 'react';

const KeyDisplay: React.FC<{ label: string, value: string }> = ({ label, value }) => (
    <div className="bg-black/20 p-2 rounded-lg border border-white/10 text-center">
        <h4 className="text-xs text-gray-400 uppercase">{label}</h4>
        <p className="text-2xl font-bold neon-text font-roboto-mono">{value}</p>
    </div>
);

export const KeyEventTester: React.FC = () => {
    const [keyEvent, setKeyEvent] = useState<KeyboardEvent | null>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            e.preventDefault();
            setKeyEvent(e);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <div className="flex flex-col items-center space-y-6">
            <div className="w-full p-8 bg-black/30 border-2 neon-border rounded-lg text-center">
                <p className="text-lg text-gray-300">Press any key</p>
            </div>
            {keyEvent && (
                <div key={keyEvent.timeStamp} className="animate-fade-in-up w-full space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <KeyDisplay label="event.key" value={keyEvent.key} />
                        <KeyDisplay label="event.code" value={keyEvent.code} />
                        <KeyDisplay label="event.which" value={String(keyEvent.keyCode)} />
                    </div>
                     <div className="grid grid-cols-4 gap-4 text-center">
                        <span className={keyEvent.ctrlKey ? 'text-green-400' : ''}>Ctrl</span>
                        <span className={keyEvent.altKey ? 'text-green-400' : ''}>Alt</span>
                        <span className={keyEvent.shiftKey ? 'text-green-400' : ''}>Shift</span>
                        <span className={keyEvent.metaKey ? 'text-green-400' : ''}>Meta</span>
                    </div>
                </div>
            )}
        </div>
    );
};