'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Era = 'default' | '1920' | '1950' | '1980' | '2000';
type Mode = 'light' | 'dark';

interface ThemeContextType {
  era: Era;
  setEra: (era: Era) => void;
  mode: Mode;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [era, setEra] = useState<Era>('default');
  const [mode, setMode] = useState<Mode>('dark'); // Default to dark mode

  useEffect(() => {
    // Update data-era attribute
    if (era === 'default') {
      document.documentElement.removeAttribute('data-era');
    } else {
      document.documentElement.setAttribute('data-era', era);
    }
    // Update data-mode attribute
    document.documentElement.setAttribute('data-mode', mode);
  }, [era, mode]);

  const toggleMode = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ era, setEra, mode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
