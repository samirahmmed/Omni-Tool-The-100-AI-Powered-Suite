import React, { useState, useMemo, useContext } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useUndoableState } from '../../hooks/useUndoableState';
import { Flashcard, FlashcardDeck } from '../../types';
import { Button, Input } from './common';
import { Icons } from '../Icons';
import { useSaveItem } from '../../hooks/useSaveItem';
import { ToolContext } from '../../contexts';

export const Flashcards: React.FC = () => {
    const [decks, setDecks] = useLocalStorage<FlashcardDeck[]>('omnitool-flashcard-decks', [{ id: 1, name: 'Default Deck' }]);
    const [cards, setCards] = useLocalStorage<Flashcard[]>('omnitool-flashcards', []);
    const [activeDeckId, setActiveDeckId] = useLocalStorage<number>('omnitool-flashcard-activeDeck', 1);

    const { state: front, setState: setFront, undo: undoFront, redo: redoFront, canUndo: canUndoFront, canRedo: canRedoFront } = useUndoableState('');
    const { state: back, setState: setBack, undo: undoBack, redo: redoBack, canUndo: canUndoBack, canRedo: canRedoBack } = useUndoableState('');
    const [newDeckName, setNewDeckName] = useState('');

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
    const [isShuffled, setIsShuffled] = useState(false);
    
    const tool = useContext(ToolContext);
    const { saveItem } = useSaveItem();

    const activeDeck = useMemo(() => decks.find(d => d.id === activeDeckId) || decks[0], [decks, activeDeckId]);
    const deckCards = useMemo(() => cards.filter(c => c.deckId === activeDeck?.id), [cards, activeDeck]);

    const currentCard = useMemo(() => {
        if (deckCards.length === 0) return null;
        const index = isShuffled ? shuffledIndices[currentIndex] : currentIndex;
        return deckCards[index];
    }, [deckCards, currentIndex, isShuffled, shuffledIndices]);
    
    const addDeck = () => {
        if (!newDeckName.trim()) return;
        const newDeck = { id: Date.now(), name: newDeckName };
        setDecks([...decks, newDeck]);
        setActiveDeckId(newDeck.id);
        setNewDeckName('');
    };

    const addCard = () => {
        if (!front.trim() || !back.trim() || !activeDeck) return;
        setCards([...cards, { id: Date.now(), deckId: activeDeck.id, front, back }]);
        setFront(''); setBack('');
    };
    
    const deleteCard = (id: number) => {
        setCards(cards.filter(c => c.id !== id));
        if (currentIndex >= deckCards.length - 1) setCurrentIndex(Math.max(0, deckCards.length - 2));
    };
    
    const handleNext = () => {
        if (deckCards.length === 0) return;
        setIsFlipped(false);
        setCurrentIndex(c => (c + 1) % deckCards.length);
    };

    const handlePrev = () => {
        if (deckCards.length === 0) return;
        setIsFlipped(false);
        setCurrentIndex(c => (c - 1 + deckCards.length) % deckCards.length);
    };
    
    const toggleShuffle = () => {
        if (!isShuffled) {
            setShuffledIndices(deckCards.map((_, i) => i).sort(() => Math.random() - 0.5));
        }
        setIsShuffled(!isShuffled);
        setCurrentIndex(0);
    };

    const handleSaveDeck = () => {
        if (tool && activeDeck && deckCards.length > 0) {
            const content = `Deck: ${activeDeck.name}\n\n` + deckCards.map(c => `Q: ${c.front}\nA: ${c.back}`).join('\n---\n');
            saveItem(tool.id, content);
        }
    };
    
    return (
        <div className="space-y-4 max-h-[70vh] flex flex-col">
            {/* Study View */}
            <div className="relative min-h-[12rem] flex items-center justify-center border neon-border rounded-lg cursor-pointer p-4" onClick={() => setIsFlipped(!isFlipped)}>
                <p className="text-2xl text-center">{currentCard ? (isFlipped ? currentCard.back : currentCard.front) : 'Add a card to start'}</p>
                 {currentCard && (
                    <button onClick={(e) => { e.stopPropagation(); deleteCard(currentCard.id); }} className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-300"><Icons.Trash className="w-5 h-5"/></button>
                )}
            </div>
            <div className="flex justify-between items-center">
                <Button className="text-base !w-auto px-6" onClick={handlePrev}>Prev</Button>
                <div className="flex flex-col items-center">
                    <span className="font-roboto-mono">{deckCards.length > 0 ? `${currentIndex + 1} / ${deckCards.length}` : '0 / 0'}</span>
                    <button onClick={toggleShuffle} className={`text-sm ${isShuffled ? 'text-[var(--primary-color)]' : 'text-gray-400'}`}>Shuffle</button>
                </div>
                <Button className="text-base !w-auto px-6" onClick={handleNext}>Next</Button>
            </div>
            
            {/* Management View */}
            <div className="flex-grow overflow-y-auto pr-2 border-t border-white/10 pt-4 space-y-4">
                 <div className="flex gap-2 items-center">
                     <select value={activeDeckId} onChange={e => setActiveDeckId(Number(e.target.value))} className="w-full bg-black/30 border-2 neon-border rounded-lg py-2 px-3 text-white focus:outline-none">
                        {decks.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                     </select>
                     <Button onClick={handleSaveDeck} className="!w-auto text-base px-4 !py-2"><Icons.Save className="w-5 h-5"/></Button>
                 </div>
                 <div className="flex gap-2">
                    <Input value={newDeckName} onChange={e => setNewDeckName(e.target.value)} placeholder="New deck name" />
                    <Button onClick={addDeck} className="!w-auto text-base px-4 !py-2">Add Deck</Button>
                 </div>
                <div className="flex gap-2">
                    <div className="flex-grow space-y-1">
                        <Input value={front} onChange={e => setFront(e.target.value)} placeholder="Card Front" />
                        <Input value={back} onChange={e => setBack(e.target.value)} placeholder="Card Back" />
                    </div>
                    <Button onClick={addCard} className="!w-auto text-base px-4 self-stretch">Add Card</Button>
                </div>
            </div>
        </div>
    );
};