import React, { useState, useContext } from 'react';
import { Button } from './common';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

const TIME_TO_FALL_ASLEEP = 15; // minutes
const SLEEP_CYCLE_DURATION = 90; // minutes

export const SleepCycleCalculator: React.FC = () => {
    const [mode, setMode] = useState<'wakeUp' | 'bedTime'>('wakeUp');
    const [targetTime, setTargetTime] = useState('');
    const [results, setResults] = useState<string[]>([]);
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const calculateWakeUpTimes = () => {
        const now = new Date();
        const times: string[] = [];
        for (let i = 6; i >= 3; i--) { // 3-6 cycles
            const wakeTime = new Date(now.getTime() + (TIME_TO_FALL_ASLEEP * 60000) + (i * SLEEP_CYCLE_DURATION * 60000));
            times.push(wakeTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
        }
        setResults(times);
    };

    const calculateBedTimes = () => {
        if (!targetTime) return;
        const [hours, minutes] = targetTime.split(':').map(Number);
        const wakeUpDate = new Date();
        wakeUpDate.setHours(hours, minutes, 0, 0);

        const times: string[] = [];
        for (let i = 6; i >= 3; i--) {
            const bedTime = new Date(wakeUpDate.getTime() - (TIME_TO_FALL_ASLEEP * 60000) - (i * SLEEP_CYCLE_DURATION * 60000));
            times.push(bedTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }));
        }
        setResults(times);
    };

    const handleCalculate = () => {
        if (mode === 'wakeUp') {
            calculateWakeUpTimes();
        } else {
            calculateBedTimes();
        }
    };
    
    const handleSave = () => {
        if(tool && results.length > 0) {
            const title = mode === 'wakeUp' ? 'Recommended Wake Up Times:' : 'Recommended Bed Times:';
            const content = `${title}\n- ${results.join('\n- ')}`;
            saveItem(tool.id, content);
        }
    };

    return (
        <div className="flex flex-col items-center space-y-6">
            <div className="flex bg-black/30 border-2 neon-border rounded-lg p-1">
                <button onClick={() => { setMode('wakeUp'); setResults([]); }} className={`w-full px-4 py-1 rounded-md transition-colors ${mode === 'wakeUp' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Calculate Wake-Up Time</button>
                <button onClick={() => { setMode('bedTime'); setResults([]); }} className={`w-full px-4 py-1 rounded-md transition-colors ${mode === 'bedTime' ? 'bg-[var(--primary-color)] text-black' : 'text-gray-300'}`}>Calculate Bedtime</button>
            </div>
            
            {mode === 'wakeUp' ? (
                <h3 className="text-lg text-center text-white">Find the best time to wake up if you go to bed now.</h3>
            ) : (
                <div className="flex flex-col items-center gap-2">
                    <label htmlFor="wake-time" className="text-lg text-white">I need to wake up at:</label>
                    <input type="time" id="wake-time" value={targetTime} onChange={e => setTargetTime(e.target.value)} className="bg-black/30 border-2 neon-border rounded-lg p-2 text-white font-roboto-mono text-xl" style={{colorScheme: 'dark'}}/>
                </div>
            )}
            
            <Button onClick={handleCalculate} className="max-w-xs">Calculate</Button>

            {results.length > 0 && (
                <div className="animate-fade-in-up w-full max-w-md text-center space-y-4">
                     <p className="text-gray-400">{mode === 'wakeUp' ? "You should wake up at:" : "You should go to bed at:"}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {results.map((time, index) => (
                            <div key={index} className="bg-black/30 p-4 rounded-lg border-2 neon-border">
                                <p className="text-2xl font-bold font-roboto-mono text-[var(--primary-color)]">{time}</p>
                                <span className="text-xs text-gray-400">{6-index} sleep cycles</span>
                            </div>
                        ))}
                    </div>
                     <Button onClick={handleSave} className="!w-auto text-sm !py-1 px-4 !bg-white/10 !text-white hover:!bg-white/20">Save Recommendations</Button>
                </div>
            )}
        </div>
    );
};
