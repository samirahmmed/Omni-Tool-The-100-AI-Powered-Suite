import React, { useState } from 'react';
import { TextArea, ResultBox } from './common';

export const ImageToBase64: React.FC = () => {
    const [base64, setBase64] = useState('');
    const [error, setError] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError('');
        const reader = new FileReader();
        reader.onload = (event) => {
            setBase64(event.target?.result as string);
        };
        reader.onerror = () => {
            setError('Failed to read file.');
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="space-y-4">
            <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary-color)] file:text-black hover:file:bg-[var(--secondary-color)]" />
            {error && <p className="text-red-400">{error}</p>}
            <ResultBox className="min-h-[10rem] break-all font-roboto-mono" copyText={base64}>
                {base64 || 'Select an image to see its Base64 representation.'}
            </ResultBox>
        </div>
    );
};
