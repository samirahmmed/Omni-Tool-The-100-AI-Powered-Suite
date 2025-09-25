
import React, { useState, useEffect } from 'react';

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/10">
        <span className="text-gray-300">{label}</span>
        <span className="font-roboto-mono text-white text-right">{value}</span>
    </div>
);

export const SystemInfo: React.FC = () => {
    const [info, setInfo] = useState<Record<string, string>>({});

    useEffect(() => {
        setInfo({
            'User Agent': navigator.userAgent,
            'Platform': navigator.platform,
            'Language': navigator.language,
            'Screen Resolution': `${window.screen.width} x ${window.screen.height}`,
            'Window Size': `${window.innerWidth} x ${window.innerHeight}`,
            'Online Status': navigator.onLine ? 'Online' : 'Offline',
            'Cookies Enabled': navigator.cookieEnabled ? 'Yes' : 'No',
        });
    }, []);

    return (
        <div className="space-y-2">
            {Object.entries(info).map(([key, value]) => (
                <InfoRow key={key} label={key} value={value} />
            ))}
        </div>
    );
};
