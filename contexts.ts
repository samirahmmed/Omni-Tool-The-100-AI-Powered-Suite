import React, { createContext } from 'react';
import { Theme, Tool } from './types';

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
    theme: {
        primaryColor: '#00ffff',
        secondaryColor: '#ff00ff',
        font: 'font-inter',
        amoled: false,
    },
    setTheme: () => {},
});

export const ToolContext = createContext<Tool | null>(null);

export const ToolMapContext = createContext<Map<string, Tool>>(new Map());

export const ApiKeyContext = createContext<{
    apiKey: string | null;
    setApiKey: (key: string | null) => void;
    isApiKeyValid: boolean;
    setIsApiKeyValid: (isValid: boolean) => void;
}>({
    apiKey: null,
    setApiKey: () => {},
    isApiKeyValid: false,
    setIsApiKeyValid: () => {},
});

export const LanguageContext = createContext<{
    language: string;
    setLanguage: (lang: string) => void;
}>({
    language: 'English',
    setLanguage: () => {},
});
