'use client';

import { useTheme } from "@/context/ThemeContext";
import { Sun, Moon } from 'lucide-react';

export default function ThemeSwitcher() {
  const { era, setEra, mode, toggleMode } = useTheme();

  const eras: { label: string, value: any }[] = [
    { label: 'Standard', value: 'default' },
    { label: '1920s', value: '1920' },
    { label: '1950s', value: '1950' },
    { label: '1980s', value: '1980' },
    { label: '2000s', value: '2000' },
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Era Switcher */}
      <div className="flex flex-wrap justify-center gap-2 p-4 bg-foreground/5 rounded-full backdrop-blur-md">
        {eras.map((e) => (
          <button
            key={e.value}
            onClick={() => setEra(e.value)}
            className={`
              px-4 py-1 rounded-full text-xs md:text-sm font-medium transition-all
              ${era === e.value 
                ? 'bg-primary text-white shadow-md' 
                : 'hover:bg-primary/20 text-foreground/70'}
            `}
          >
            {e.label}
          </button>
        ))}
      </div>

      {/* Mode Toggle */}
      <button
        onClick={toggleMode}
        className="p-3 rounded-full bg-foreground/5 hover:bg-foreground/10 transition-all text-foreground/80 flex items-center gap-2 text-sm font-bold"
      >
        {mode === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
        {mode === 'dark' ? 'NIGHT MODE' : 'DAY MODE'}
      </button>
    </div>
  );
}
