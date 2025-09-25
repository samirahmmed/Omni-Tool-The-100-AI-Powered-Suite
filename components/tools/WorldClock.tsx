import React, { useState, useEffect } from 'react';

export const WorldClock: React.FC = () => {
    const timezones = ['America/New_York', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney', 'Asia/Dubai', 'UTC'];
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="space-y-4">
            {timezones.map(tz => (
                <div key={tz} className="bg-black/20 p-4 rounded-lg border border-white/10 flex justify-between items-center">
                    <span className="text-lg text-white">{tz.replace(/_/g, ' ')}</span>
                    <span className="text-2xl font-roboto-mono neon-text">{time.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>
            ))}
        </div>
    );
};
