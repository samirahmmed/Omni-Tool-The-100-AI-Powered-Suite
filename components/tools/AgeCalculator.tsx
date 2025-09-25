import React, { useState, useMemo } from 'react';

export const AgeCalculator: React.FC = () => {
    const [birthDate, setBirthDate] = useState('');
    
    const age = useMemo(() => {
        if (!birthDate) return null;

        try {
            const start = new Date(birthDate);
            if (isNaN(start.getTime())) return { error: "Invalid date format." };

            const end = new Date();

            if (start > end) return { error: "Birth date cannot be in the future." };
            
            let years = end.getFullYear() - start.getFullYear();
            let months = end.getMonth() - start.getMonth();
            let days = end.getDate() - start.getDate();

            if (days < 0) {
                months--;
                // Get the number of days in the previous month
                const prevMonthLastDay = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
                days += prevMonthLastDay;
            }
            if (months < 0) {
                years--;
                months += 12;
            }

            return { years, months, days, error: null };
        } catch {
            return { error: "Could not parse date." };
        }

    }, [birthDate]);

    return (
        <div className="flex flex-col items-center space-y-6">
            <label htmlFor="birthdate-input" className="text-lg font-semibold text-white">Enter your date of birth</label>
            <input
                id="birthdate-input"
                type="date"
                value={birthDate}
                onChange={e => setBirthDate(e.target.value)}
                className="bg-black/30 border-2 neon-border rounded-lg p-3 text-white font-roboto-mono text-xl w-full max-w-xs text-center"
                style={{colorScheme: 'dark'}}
                max={new Date().toISOString().split("T")[0]} // Prevent future dates
            />

            {age ? (
                age.error ? (
                    <div role="alert" className="animate-fade-in-up p-4 bg-red-900/50 text-red-300 rounded-lg text-center w-full max-w-xs">
                        {age.error}
                    </div>
                ) : (
                    <div key={birthDate} className="animate-fade-in-up grid grid-cols-3 gap-4 text-center w-full max-w-md">
                        <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                            <h4 className="text-sm text-gray-400">Years</h4>
                            <p className="text-4xl font-bold neon-text font-roboto-mono">{age.years}</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                            <h4 className="text-sm text-gray-400">Months</h4>
                            <p className="text-4xl font-bold neon-text font-roboto-mono">{age.months}</p>
                        </div>
                        <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                            <h4 className="text-sm text-gray-400">Days</h4>
                            <p className="text-4xl font-bold neon-text font-roboto-mono">{age.days}</p>
                        </div>
                    </div>
                )
            ) : (
                <div className="text-center text-gray-500 py-8 h-32 flex items-center justify-center">
                    <p>Your age will be calculated here.</p>
                </div>
            )}
        </div>
    );
};