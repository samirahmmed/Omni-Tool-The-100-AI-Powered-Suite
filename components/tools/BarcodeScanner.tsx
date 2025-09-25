
import React, { useState, useRef, useEffect } from 'react';
import { Button } from './common';

declare global {
  interface Window {
    BarcodeDetector: any;
  }
}

export const BarcodeScanner: React.FC = () => {
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startScan = async () => {
        if (!('BarcodeDetector' in window)) {
            setError('Barcode Detector API is not supported in this browser.');
            return;
        }

        setError(null);
        setResult(null);
        setIsScanning(true);

        try {
            streamRef.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            if (videoRef.current) {
                videoRef.current.srcObject = streamRef.current;
                videoRef.current.play();
                detectBarcode();
            }
        } catch (err) {
            setError('Could not access camera. Please grant permission.');
            setIsScanning(false);
        }
    };
    
    const stopScan = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        setIsScanning(false);
    };

    const detectBarcode = async () => {
        const barcodeDetector = new window.BarcodeDetector();
        const detect = async () => {
            if (videoRef.current && isScanning && videoRef.current.readyState === 4) {
                try {
                    const barcodes = await barcodeDetector.detect(videoRef.current);
                    if (barcodes.length > 0) {
                        setResult(barcodes[0].rawValue);
                        stopScan();
                    } else {
                        requestAnimationFrame(detect);
                    }
                } catch (err) {
                    setError('Error detecting barcode.');
                    stopScan();
                }
            } else if(isScanning) {
                 requestAnimationFrame(detect);
            }
        };
        detect();
    };

    useEffect(() => {
        // Cleanup on unmount
        return () => stopScan();
    }, []);

    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="w-full max-w-md h-64 bg-black rounded-lg overflow-hidden relative">
                <video ref={videoRef} className={`w-full h-full object-cover ${!isScanning ? 'hidden' : ''}`} playsInline />
                {!isScanning && <div className="flex items-center justify-center h-full text-gray-500">Camera is off</div>}
            </div>
            {!isScanning ? (
                <Button onClick={startScan}>Start Scan</Button>
            ) : (
                <Button onClick={stopScan} className="!bg-red-600">Stop Scan</Button>
            )}
            {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-center">{error}</div>}
            {result && (
                <div className="text-center bg-black/30 p-4 rounded-lg border-2 neon-border">
                    <h3 className="text-lg text-gray-300">Scan Result</h3>
                    <p className="text-xl font-bold font-roboto-mono my-2 neon-text break-all">{result}</p>
                </div>
            )}
        </div>
    );
};
