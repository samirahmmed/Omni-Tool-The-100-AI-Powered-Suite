import React, { useState, useEffect, useRef } from 'react';
import { Button } from './common';

export const SoundLevelMeter: React.FC = () => {
    const [level, setLevel] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [isListening, setIsListening] = useState(false);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    const startListening = async () => {
        try {
            setError(null);
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
            streamRef.current = stream;
            
            const context = new AudioContext();
            audioContextRef.current = context;

            const source = context.createMediaStreamSource(stream);
            const analyser = context.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);
            analyserRef.current = analyser;
            
            setIsListening(true);
            updateLevel();

        } catch (err) {
            setError("Could not access microphone. Please grant permission.");
        }
    };

    const stopListening = () => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
        if (audioContextRef.current) audioContextRef.current.close();
        setIsListening(false);
        setLevel(0);
    };

    const updateLevel = () => {
        if (analyserRef.current) {
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
            setLevel(average);
        }
        animationFrameRef.current = requestAnimationFrame(updateLevel);
    };

    useEffect(() => {
        return () => stopListening(); // Cleanup on unmount
    }, []);

    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="w-full h-48 bg-black/20 rounded-lg flex items-end p-2 border neon-border">
                 <div className="w-full bg-gradient-to-t from-red-500 via-yellow-500 to-green-500 transition-all duration-100"
                    style={{ height: `${Math.min(level, 100)}%` }}>
                </div>
            </div>
            {!isListening ? (
                <Button onClick={startListening}>Start Listening</Button>
            ) : (
                <Button onClick={stopListening} className="!bg-red-600">Stop Listening</Button>
            )}
             {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
        </div>
    );
};
