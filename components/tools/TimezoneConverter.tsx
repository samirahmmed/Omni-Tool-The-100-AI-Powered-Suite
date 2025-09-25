import React, { useState, useMemo } from 'react';

// FIX: Replaced Intl.supportedValuesOf('timeZone') with a static list of common timezones
// to resolve the TypeScript error and ensure compatibility with older environments.
const timezones = [
  'UTC',
  'GMT',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Australia/Sydney',
  'Pacific/Auckland',
  'Africa/Cairo',
  'Africa/Johannesburg',
];

const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }> = ({ options, ...props }) => (
    <select {...props} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
        {options.map(opt => <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>)}
    </select>
);

export const TimezoneConverter: React.FC = () => {
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const [fromTz, setFromTz] = useState(timezones.includes(userTimeZone) ? userTimeZone : 'UTC');
    const [toTz, setToTz] = useState('Europe/London');
    const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16));
    
    const { fromResult, toResult } = useMemo(() => {
        try {
            const date = new Date(dateTime);
            if (isNaN(date.getTime())) return { fromResult: 'Invalid Date', toResult: 'Invalid Date' };

            const fromFormatter = new Intl.DateTimeFormat('en-US', {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: 'numeric', minute: 'numeric', hour12: true,
                timeZone: fromTz,
                timeZoneName: 'short'
            });
            
            const toFormatter = new Intl.DateTimeFormat('en-US', {
                 year: 'numeric', month: 'short', day: 'numeric',
                hour: 'numeric', minute: 'numeric', hour12: true,
                timeZone: toTz,
                timeZoneName: 'short'
            });

            return { fromResult: fromFormatter.format(date), toResult: toFormatter.format(date) };
            
        } catch (e) {
            return { fromResult: 'Error', toResult: 'Error' };
        }
    }, [dateTime, fromTz, toTz]);
    

    return (
        <div className="space-y-6">
            <div>
                 <label htmlFor="datetime-input" className="block text-sm font-medium text-gray-300 mb-1">Select Date & Time</label>
                 <input
                    id="datetime-input"
                    type="datetime-local"
                    value={dateTime}
                    onChange={e => setDateTime(e.target.value)}
                    className="w-full bg-black/30 border-2 neon-border rounded-lg p-2 text-white font-roboto-mono text-lg"
                    style={{colorScheme: 'dark'}}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">From Timezone</label>
                    <SelectInput options={timezones} value={fromTz} onChange={e => setFromTz(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">To Timezone</label>
                     <SelectInput options={timezones} value={toTz} onChange={e => setToTz(e.target.value)} />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="text-center bg-black/30 p-6 rounded-lg border-2 neon-border">
                    <h3 className="text-lg text-gray-300">{fromTz.replace(/_/g, ' ')}</h3>
                    <p className="text-3xl font-bold font-roboto-mono my-2 neon-text">{fromResult}</p>
                </div>
                 <div className="text-center bg-black/30 p-6 rounded-lg border-2 border-dashed border-white/20">
                    <h3 className="text-lg text-gray-300">{toTz.replace(/_/g, ' ')}</h3>
                    <p className="text-3xl font-bold font-roboto-mono my-2 neon-text">{toResult}</p>
                </div>
            </div>
        </div>
    );
};
