// context/translation-context.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { translateText } from '@/lib/translate'; // Your API function

interface TranslationContextProps {
    translate: (text: string) => Promise<string>;
}

const TranslationContext = createContext<TranslationContextProps | undefined>(undefined);

export const TranslationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {


    async function translate(text: string) {
        const language = (Cookies.get('NEXT_LOCALE') || 'en');
        if (language === 'en') return text; // No need to translate if it's English
        try {
            return await translateText(text, language);
        } catch (error) {
            console.error('Translation error:', error);
            return text;
        }
    }

    return (
        <TranslationContext.Provider value={{ translate }}>
            {children}
        </TranslationContext.Provider>
    );
};

export function useGoogleTranslation() {
    const context = useContext(TranslationContext);
    if (!context) {
        throw new Error('useGoogleTranslation must be used within a TranslationProvider');
    }
    return context;
}
