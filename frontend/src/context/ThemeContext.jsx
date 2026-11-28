import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

function resolveIsDark(theme) {
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('app_theme') || 'system';
    });

    const [isDark, setIsDark] = useState(() => resolveIsDark(localStorage.getItem('app_theme') || 'system'));

    useEffect(() => {
        const root = document.documentElement;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        function applyTheme() {
            const activeDark = resolveIsDark(theme);
            if (activeDark) {
                root.classList.add('dark');
                root.style.backgroundColor = '#16161e';
                root.style.colorScheme = 'dark';
            } else {
                root.classList.remove('dark');
                root.style.backgroundColor = '#f0f1f4';
                root.style.colorScheme = 'light';
            }
            setIsDark(activeDark);
        }

        applyTheme();
        localStorage.setItem('app_theme', theme);

        const listener = (e) => {
            if (theme === 'system') {
                if (e.matches) {
                    root.classList.add('dark');
                    root.style.backgroundColor = '#16161e';
                    root.style.colorScheme = 'dark';
                } else {
                    root.classList.remove('dark');
                    root.style.backgroundColor = '#f0f1f4';
                    root.style.colorScheme = 'light';
                }
                setIsDark(e.matches);
            }
        };

        mediaQuery.addEventListener('change', listener);
        return () => mediaQuery.removeEventListener('change', listener);
    }, [theme]);

    function toggleTheme() {
        setTheme(isDark ? 'light' : 'dark');
    }

    return (
        <ThemeContext.Provider value={{ theme, isDark, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
