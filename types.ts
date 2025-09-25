import React from 'react';

export type Category = 'Productivity' | 'AI' | 'Utilities' | 'Finance' | 'Creative' | 'Health' | 'Education';

export interface Tool {
  id: string;
  name: string;
  description?: string;
  icon: React.FC<{ className?: string }>;
  category: Category;
  component: React.FC;
  requiresApiKey?: boolean;
}

export interface Theme {
    primaryColor: string;
    secondaryColor: string;
    font: 'font-inter' | 'font-orbitron' | 'font-roboto-mono';
    amoled: boolean;
}

export interface SavedTheme {
    name: string;
    settings: Theme;
}

export interface Message {
    sender: 'user' | 'ai';
    text: string;
    type?: 'normal' | 'error';
}

export interface Flashcard {
    id: number;
    deckId: number;
    front: string;
    back: string;
}

export interface FlashcardDeck {
    id: number;
    name: string;
}

export interface BudgetItem {
    id: number;
    type: 'income' | 'expense';
    description: string;
    amount: number;
    categoryId: number;
}

export interface BudgetCategory {
    id: number;
    name: string;
    color: string;
}

export interface GroundingSource {
    web: {
        uri: string;
        title: string;
    }
}

export interface AccessibilitySettings {
    highContrast: boolean;
    reduceMotion: boolean;
}

export interface InvoiceItem {
    id: number;
    description: string;
    quantity: number;
    price: number;
}

export interface SavedInvoice {
    id: number;
    name: string;
    items: InvoiceItem[];
    from: string;
    to: string;
    themeColor: string;
    createdAt: string;
}

export type ElementCategory = 'alkali-metal' | 'alkaline-earth-metal' | 'lanthanide' | 'actinide' | 'transition-metal' | 'post-transition-metal' | 'metalloid' | 'reactive-nonmetal' | 'noble-gas' | 'unknown';

export interface PeriodicElement {
    name: string;
    symbol: string;
    number: number;
    atomic_mass: number;
    category: ElementCategory;
    discovered_by: string | null;
    phase: 'Gas' | 'Liquid' | 'Solid';
    summary: string;
    xpos: number;
    ypos: number;
}

export interface SavedItem {
  id: number;
  toolId: string;
  content: string;
  type: 'text' | 'image' | 'colors' | 'code';
  timestamp: string;
}

export interface GifResult {
    url: string;
    alt: string;
}

export interface YoutubeVideo {
    videoId: string;
    title: string;
    thumbnailUrl: string;
}
