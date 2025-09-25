import React, { useState, useEffect, useRef, useCallback } from 'react';

const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    const milliseconds = Math.floor((time % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
};

const Stopwatch: React.FC = () => {
    const [time, setTime] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (isRunning) {
            const startTime = Date.now() - time;
            timerRef.current = window.setInterval(() => {
                setTime(Date.now() - startTime);
            }, 10);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning]);

    const handleStartStop = () => setIsRunning(!isRunning);
    const handleReset = () => {
        setIsRunning(false);
        setTime(0);
    };

    return (
        <div className="flex flex-col items-center space-y-6">
            <p className="text-7xl font-roboto-mono neon-text tracking-wider">{formatTime(time)}</p>
            <div className="flex gap-4">
                <button onClick={handleStartStop} className={`w-28 py-2 text-lg font-bold rounded-lg transition-colors ${isRunning ? 'bg-red-500/80 text-white' : 'bg-[var(--primary-color)] text-black'}`}>{isRunning ? 'Stop' : 'Start'}</button>
                <button onClick={handleReset} className="w-28 py-2 text-lg font-bold rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20">Reset</button>
            </div>
        </div>
    );
};

const TimerComponent: React.FC = () => {
    const [initialTime, setInitialTime] = useState(300000); // 5 minutes in ms
    const [timeLeft, setTimeLeft] = useState(initialTime);
    const [isRunning, setIsRunning] = useState(false);
    const timerRef = useRef<number | null>(null);

    const minutes = Math.floor(timeLeft / 60000);
    const seconds = Math.floor((timeLeft % 60000) / 1000);

    const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isRunning) return;
        const newMinutes = parseInt(e.target.value, 10) || 0;
        const currentSeconds = Math.floor((timeLeft % 60000) / 1000);
        const newTime = newMinutes * 60000 + currentSeconds * 1000;
        setInitialTime(newTime);
        setTimeLeft(newTime);
    };

    const handleSecondsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isRunning) return;
        const newSeconds = parseInt(e.target.value, 10) || 0;
        const currentMinutes = Math.floor(timeLeft / 60000);
        const newTime = currentMinutes * 60000 + newSeconds * 1000;
        setInitialTime(newTime);
        setTimeLeft(newTime);
    };

    const startTimer = useCallback(() => {
        if (timeLeft <= 0) return;
        setIsRunning(true);
        const endTime = Date.now() + timeLeft;
        timerRef.current = window.setInterval(() => {
            const remaining = endTime - Date.now();
            if (remaining <= 0) {
                if(timerRef.current) clearInterval(timerRef.current);
                setIsRunning(false);
                setTimeLeft(0);
            } else {
                setTimeLeft(remaining);
            }
        }, 100);
    }, [timeLeft]);

    const stopTimer = useCallback(() => {
        setIsRunning(false);
        if (timerRef.current) clearInterval(timerRef.current);
    }, []);

    const handleReset = () => {
        stopTimer();
        setTimeLeft(initialTime);
    };
    
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    return (
        <div className="flex flex-col items-center space-y-6">
            <div className="flex items-center gap-2">
                <input
                    type="number"
                    value={minutes.toString().padStart(2, '0')}
                    onChange={handleMinutesChange}
                    disabled={isRunning}
                    className="w-32 bg-transparent text-7xl font-roboto-mono neon-text text-center focus:outline-none appearance-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-7xl font-roboto-mono neon-text">:</span>
                <input
                    type="number"
                    value={seconds.toString().padStart(2, '0')}
                    onChange={handleSecondsChange}
                    disabled={isRunning}
                    className="w-32 bg-transparent text-7xl font-roboto-mono neon-text text-center focus:outline-none appearance-none [-moz-appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
            </div>
            <div className="flex gap-4">
                <button onClick={isRunning ? stopTimer : startTimer} className={`w-28 py-2 text-lg font-bold rounded-lg transition-colors ${isRunning ? 'bg-orange-500/80 text-white' : 'bg-[var(--primary-color)] text-black'}`}>{isRunning ? 'Pause' : 'Start'}</button>
                <button onClick={handleReset} className="w-28 py-2 text-lg font-bold rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20">Reset</button>
            </div>
        </div>
    );
};


export const Timer: React.FC = () => {
    const [activeTab, setActiveTab] = useState('Stopwatch');

    return (
        <div className="flex flex-col items-center">
            <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1 mb-6">
                {['Stopwatch', 'Timer'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-8 py-2 rounded-md transition-colors text-lg ${activeTab === tab ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>
            {activeTab === 'Stopwatch' ? <Stopwatch /> : <TimerComponent />}
        </div>
    );
};