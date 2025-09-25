import React, { useState, useEffect, useRef, useContext } from 'react';
import { ColorPickerModal } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const sounds = {
    'None': null,
    'Rain': 'https://www.soundjay.com/nature/rain-07.mp3',
    'Forest': 'https://www.soundjay.com/nature/forest-reverb-01.mp3',
    'Waves': 'https://www.soundjay.com/nature/ocean-wave-1.mp3',
};
type SoundName = keyof typeof sounds;

export const MeditationTimer: React.FC = () => {
    const [duration, setDuration] = useState(10); // in minutes
    const [time, setTime] = useState(duration * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
    const [themeColor, setThemeColor] = useState('var(--primary-color)');
    const [sound, setSound] = useState<SoundName>('None');
    
    const timerRef = useRef<number | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();
    
    useEffect(() => {
        if (isRunning && time > 0) {
            timerRef.current = window.setInterval(() => setTime(prev => prev - 1), 1000);
            audioRef.current?.play().catch(console.error);
        } else if (time <= 0 && isRunning) {
            setIsRunning(false);
            audioRef.current?.pause();
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
            audioRef.current?.pause();
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [isRunning, time]);
    
    useEffect(() => {
        if (audioRef.current) {
            if (sounds[sound]) {
                audioRef.current.src = sounds[sound]!;
                audioRef.current.loop = true;
                if (isRunning) audioRef.current.play().catch(console.error);
            } else {
                audioRef.current.src = "";
            }
        }
    }, [sound, isRunning]);

    const handleDurationChange = (minutes: number) => {
        if (isRunning) return;
        setDuration(minutes);
        setTime(minutes * 60);
    };

    const handleSave = () => {
        if (tool) {
            saveItem(tool.id, `Completed a ${duration}-minute meditation session.`);
        }
    };

    const handleColorSelect = (color: string) => {
        setThemeColor(color);
        setIsColorPickerOpen(false);
    };

    const progress = (time / (duration * 60)) * 100;

    return (
        <div className="flex flex-col items-center space-y-6">
            <ColorPickerModal isOpen={isColorPickerOpen} onClose={() => setIsColorPickerOpen(false)} onColorSelect={handleColorSelect} />
            <audio ref={audioRef} />
            <div className="flex gap-2">
                {[5, 10, 15, 20].map(min => (
                    <button key={min} onClick={() => handleDurationChange(min)} className={`px-4 py-2 rounded-full border-2 transition-colors ${duration === min ? 'neon-border text-[var(--primary-color)]' : 'border-gray-600'}`}>
                        {min} min
                    </button>
                ))}
                <input type="number" value={duration} onChange={e => handleDurationChange(Number(e.target.value))} className="w-24 bg-black/30 border-2 neon-border rounded-full py-2 px-3 text-white focus:outline-none text-center" />
            </div>
            <div className="relative w-64 h-64 flex items-center justify-center">
                 <svg className="w-full h-full transform -rotate-90" aria-hidden="true">
                    <circle cx="128" cy="128" r="110" stroke="rgba(255,255,255,0.1)" strokeWidth="15" fill="transparent" />
                    <circle cx="128" cy="128" r="110" stroke={themeColor} strokeWidth="15" fill="transparent"
                        strokeDasharray={2 * Math.PI * 110} strokeDashoffset={(2 * Math.PI * 110) * (1 - progress / 100)} strokeLinecap="round"
                        className="transition-all duration-1000" />
                </svg>
                <p className="absolute text-7xl font-roboto-mono neon-text">{formatTime(time)}</p>
            </div>
             <div className="flex gap-4">
                <select value={sound} onChange={e => setSound(e.target.value as SoundName)} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                    {Object.keys(sounds).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={() => setIsColorPickerOpen(true)} className="p-3 bg-white/10 rounded-lg hover:bg-white/20">Color</button>
            </div>
            <div className="flex gap-4">
                <button onClick={() => setIsRunning(!isRunning)} className={`w-32 py-3 text-lg font-bold rounded-lg transition-colors ${isRunning ? 'bg-red-500/80 text-white' : 'bg-[var(--primary-color)] text-black'}`}>
                    {isRunning ? 'Pause' : 'Start'}
                </button>
                <button onClick={handleSave} className="w-32 py-3 text-lg font-bold rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors">Save Log</button>
            </div>
        </div>
    );
};