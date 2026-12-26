import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cacheThemeLocally } from '@/src/data/storage';
import type { ThemeDefinition, ThemeId } from '@/src/types';
import { DEFAULT_THEME_ID, THEME_MAP, isValidThemeId } from './themes';

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeDefinition;
  setTheme: (next: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDocument(themeId: ThemeId): void {
  const def = THEME_MAP[themeId] ?? THEME_MAP[DEFAULT_THEME_ID];
  const root = document.documentElement;
  root.setAttribute('data-theme', def.id);
  root.setAttribute('data-theme-mode', def.mode);
  if (def.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', def.bgColor);
  }
}

export function ThemeProvider({
  initialTheme,
  onThemeChange,
  children,
}: {
  initialTheme?: ThemeId;
  onThemeChange?: (next: ThemeId) => void;
  children: React.ReactNode;
}) {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    if (initialTheme && isValidThemeId(initialTheme)) return initialTheme;
    try {
      const cached = localStorage.getItem('budday_theme_v1');
      if (isValidThemeId(cached)) return cached;
    } catch {
      // Ignore storage restrictions
    }
    return DEFAULT_THEME_ID;
  });

  useEffect(() => {
    applyThemeToDocument(themeId);
    cacheThemeLocally(themeId);
  }, [themeId]);

  useEffect(() => {
    if (initialTheme && isValidThemeId(initialTheme) && initialTheme !== themeId) {
      setThemeId(initialTheme);
    }
  }, [initialTheme, themeId]);

  const setTheme = useCallback(
    (next: ThemeId) => {
      if (!isValidThemeId(next)) return;
      setThemeId(next);
      applyThemeToDocument(next);
      cacheThemeLocally(next);
      onThemeChange?.(next);
    },
    [onThemeChange]
  );

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: THEME_MAP[themeId],
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
