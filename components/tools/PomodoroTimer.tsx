import React, { useState, useEffect, useCallback, useRef, useContext } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';
import { Icons } from '../Icons';

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

interface PomodoroSettings {
    work: number;
    short: number;
    long: number;
}

const SettingsModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    settings: PomodoroSettings;
    onSave: (s: PomodoroSettings) => void;
}> = ({ isOpen, onClose, settings, onSave }) => {
    const [localSettings, setLocalSettings] = useState(settings);
    if (!isOpen) return null;
    return (
        <div className="absolute inset-0 bg-black/80 z-10 flex items-center justify-center" onClick={onClose}>
            <div className="bg-[var(--bg-color)] p-6 rounded-lg border neon-border" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold neon-text mb-4">Timer Settings</h3>
                <div className="space-y-2">
                    {Object.keys(localSettings).map(key => (
                        <div key={key} className="flex items-center justify-between">
                            <label className="capitalize">{key} (minutes)</label>
                            <input
                                type="number"
                                value={localSettings[key as keyof PomodoroSettings]}
                                onChange={e => setLocalSettings(s => ({...s, [key]: Number(e.target.value)}))}
                                className="w-20 bg-black/30 border-2 neon-border rounded-lg py-1 px-2 text-white"
                            />
                        </div>
                    ))}
                </div>
                <div className="flex justify-end mt-4">
                    <button onClick={() => onSave(localSettings)} className="bg-[var(--primary-color)] text-black font-bold py-2 px-4 rounded-lg">Save</button>
                </div>
            </div>
        </div>
    );
}

export const PomodoroTimer: React.FC = () => {
    const [settings, setSettings] = useLocalStorage<PomodoroSettings>('omnitool-pomodoro-settings', { work: 25, short: 5, long: 15 });
    const [mode, setMode] = useState<'work' | 'short' | 'long'>('work');
    const [time, setTime] = useState(settings.work * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [isSettingsOpen, setSettingsOpen] = useState(false);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    
    const timerRef = useRef<number | null>(null);

    const switchMode = useCallback((nextMode: 'work' | 'short' | 'long') => {
        setIsRunning(false);
        setMode(nextMode);
        setTime(settings[nextMode] * 60);
    }, [settings]);

    useEffect(() => {
        if (isRunning && time > 0) {
            timerRef.current = window.setInterval(() => {
                setTime(prev => prev - 1);
            }, 1000);
        } else if (time <= 0) {
            if (timerRef.current) clearInterval(timerRef.current);
            setIsRunning(false);
            if(tool && mode === 'work') saveItem(tool.id, `Completed a ${settings.work}-minute work session.`);
            switchMode(mode === 'work' ? 'short' : 'work');
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning, time, switchMode, mode, settings, saveItem, tool]);

    const handleStartStop = () => setIsRunning(!isRunning);
    const handleReset = () => {
        setIsRunning(false);
        setTime(settings[mode] * 60);
    };

    const handleSaveSettings = (newSettings: PomodoroSettings) => {
        setSettings(newSettings);
        setSettingsOpen(false);
        if(!isRunning) {
            setTime(newSettings[mode] * 60);
        }
    }
    
    const duration = settings[mode] * 60;
    const progress = (time / duration) * 100;

    return (
        <div className="flex flex-col items-center space-y-6 relative">
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onSave={handleSaveSettings} />
            <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1 mb-6">
                 {[{id: 'work', label: 'Work'}, {id: 'short', label: 'Short Break'}, {id: 'long', label: 'Long Break'}].map(m => (
                    <button
                        key={m.id}
                        onClick={() => switchMode(m.id as any)}
                        className={`px-4 py-2 rounded-md transition-colors text-md ${mode === m.id ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}
                        aria-label={`Switch to ${m.label} mode`}
                    >
                        {m.label}
                    </button>
                 ))}
            </div>

            <div className="relative w-64 h-64 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" aria-hidden="true">
                    <circle cx="128" cy="128" r="110" stroke="rgba(255,255,255,0.1)" strokeWidth="15" fill="transparent" />
                    <circle
                        cx="128"
                        cy="128"
                        r="110"
                        stroke="var(--primary-color)"
                        strokeWidth="15"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 110}
                        strokeDashoffset={(2 * Math.PI * 110) * (1 - progress / 100)}
                        strokeLinecap="round"
                        className="transition-all duration-500"
                    />
                </svg>
                <p className="absolute text-7xl font-roboto-mono neon-text tracking-wider" role="timer" aria-live="assertive">{formatTime(time)}</p>
            </div>
            
            <div className="flex gap-4">
                <button onClick={() => setSettingsOpen(true)} className="w-16 py-3 text-lg font-bold rounded-lg bg-white/10 text-white flex items-center justify-center" aria-label="Settings"><Icons.Settings className="w-6 h-6"/></button>
                <button onClick={handleStartStop} className={`w-32 py-3 text-lg font-bold rounded-lg transition-colors ${isRunning ? 'bg-red-500/80 text-white' : 'bg-[var(--primary-color)] text-black'}`} aria-label={isRunning ? 'Pause timer' : 'Start timer'}>{isRunning ? 'Pause' : 'Start'}</button>
                <button onClick={handleReset} className="w-16 py-3 text-lg font-bold rounded-lg bg-white/10 text-white flex items-center justify-center" aria-label="Reset timer"><Icons.RotateCcw className="w-6 h-6"/></button>
            </div>
        </div>
    );
};