import React, { useMemo, useState, useContext, ReactNode } from 'react';

// Define types for the logo, currency options, and full settings structure
interface Logo {
    id: number;
    thumbnail: string;
    original: string;
}

interface CurrencyOptions {
    formation: string;
    fractions: number;
}

export interface SettingsState {
    siteTitle: string;
    siteSubtitle: string;
    currency: string;
    currencyOptions: CurrencyOptions;
    logo: Logo;
}

// Extend SettingsState to include update function
export interface SettingsContextType extends SettingsState {
    updateSettings: React.Dispatch<React.SetStateAction<SettingsState>>;
}

// Initial settings in case none are passed
const initialState: SettingsState = {
    siteTitle: 'PickBazar',
    siteSubtitle: '',
    currency: 'USD',
    currencyOptions: {
        formation: 'en-US',
        fractions: 2,
    },
    logo: {
        id: 1,
        thumbnail: '/logo.svg',
        original: '/logo.svg',
    },
};

// Create the context with fallback typing
export const SettingsContext = React.createContext<SettingsContextType | undefined>(undefined);
SettingsContext.displayName = 'SettingsContext';

// Provider component
export const SettingsProvider: React.FC<{ initialValue: SettingsState; children?: ReactNode }> = ({
    initialValue,
    children,
}) => {
    const [state, updateSettings] = useState<SettingsState>(initialValue ?? initialState);

    const value = useMemo(
        () => ({
            ...state,
            updateSettings,
        }),
        [state]
    );

    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

// Hook for consuming the settings context
export const useSettings = (): SettingsContextType => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
