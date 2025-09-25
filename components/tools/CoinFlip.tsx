import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

export const CoinFlip: React.FC = () => {
    const [result, setResult] = useState<'Heads' | 'Tails' | null>(null);
    const [isFlipping, setIsFlipping] = useState(false);
    const [history, setHistory] = useLocalStorage<string[]>('omnitool-coinflip-history', []);
    const [rotation, setRotation] = useState(0);
    
    useEffect(() => {
        const styleId = 'coin-flip-styles';
        if (document.getElementById(styleId)) return; // Style already injected

        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
            .coin-container {
                perspective: 1000px;
                width: 150px;
                height: 150px;
            }
            .coin {
                width: 100%;
                height: 100%;
                position: relative;
                transform-style: preserve-3d;
                transition: transform 2s cubic-bezier(0.25, 1, 0.5, 1);
            }
            .coin-face {
                position: absolute;
                width: 100%;
                height: 100%;
                backface-visibility: hidden;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 2rem;
                font-weight: bold;
                border-radius: 50%;
                border: 4px solid var(--primary-color);
                box-shadow: 0 0 20px var(--glow-color);
            }
            .heads {
                background: linear-gradient(45deg, #f0f0f0, #c0c0c0);
                color: #333;
            }
            .tails {
                background: linear-gradient(45deg, #e0aa3e, #b8860b);
                color: #fff;
                transform: rotateY(180deg);
            }
        `;
        document.head.appendChild(style);

        return () => {
            const styleElement = document.getElementById(styleId);
            if (styleElement) {
                // Optional: remove styles on component unmount, but it's fine to leave them.
                // styleElement.remove(); 
            }
        };
    }, []);


    const flipCoin = () => {
        if (isFlipping) return;

        setIsFlipping(true);
        const newResult = Math.random() < 0.5 ? 'Heads' : 'Tails';
        
        const newRotation = rotation + 1800 + (newResult === 'Tails' ? 180 : 0);
        setRotation(newRotation);

        setTimeout(() => {
            setResult(newResult);
            setHistory(prev => [newResult, ...prev.slice(0, 9)]); // Keep last 10 results
            setIsFlipping(false);
        }, 2000); // Animation duration
    };

    return (
        <div className="flex flex-col items-center space-y-8">
            <div className="coin-container">
                <div className="coin" style={{ transform: `rotateY(${rotation}deg)` }}>
                    <div className="coin-face heads">H</div>
                    <div className="coin-face tails">T</div>
                </div>
            </div>

            <button onClick={flipCoin} disabled={isFlipping} className="w-full max-w-xs bg-[var(--primary-color)] text-black font-bold py-3 px-6 rounded-lg hover:bg-[var(--secondary-color)] transition-all text-lg disabled:opacity-50">
                {isFlipping ? 'Flipping...' : 'Flip Coin'}
            </button>
            
            {result && !isFlipping && (
                 <div className="animate-fade-in-up text-center bg-black/30 p-4 rounded-lg border-2 neon-border">
                    <h3 className="text-lg text-gray-300">Result</h3>
                    <p className="text-5xl font-bold font-roboto-mono neon-text">{result}</p>
                </div>
            )}
            
            {history.length > 0 && (
                <div className="animate-fade-in-up">
                    <h4 className="text-md text-gray-400 text-center mb-2">History</h4>
                    <div className="flex gap-2">
                        {history.map((h, i) => (
                            <span key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${h === 'Heads' ? 'bg-gray-400 text-black' : 'bg-yellow-600 text-white'}`}>
                                {h[0]}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
