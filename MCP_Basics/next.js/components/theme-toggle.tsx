"use client";
import { useState, useEffect, useCallback } from 'react';
import { Button } from './ui/button';
import { Sun, Moon, Monitor } from 'lucide-react';

type ThemeMode = 'light' | 'dark' | 'system';
const STORAGE_KEY = 'theme-mode';

function getSystemPref(): 'light' | 'dark' {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(mode: ThemeMode) {
    const effective = mode === 'system' ? getSystemPref() : mode;
    if (effective === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
}

export function ThemeToggle() {
    const [mode, setMode] = useState<ThemeMode>('system');
    const [mounted, setMounted] = useState(false);

    // Initialize from localStorage
    useEffect(() => {
        const saved = (typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY)) as ThemeMode | null;
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
            setMode(saved);
            applyTheme(saved);
        } else {
            applyTheme('system');
        }
        setMounted(true);
    }, []);

    // Respond to mode changes
    useEffect(() => {
        if (!mounted) return;
        applyTheme(mode);
        localStorage.setItem(STORAGE_KEY, mode);
    }, [mode, mounted]);

    // Listen to system changes if in system mode
    useEffect(() => {
        if (mode !== 'system') return;
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = () => applyTheme('system');
        mq.addEventListener('change', handler);
        return () => mq.removeEventListener('change', handler);
    }, [mode]);

    const cycle = useCallback(() => {
        setMode(prev => (prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light'));
    }, []);

    const effective = mode === 'system' ? getSystemPref() : mode;

    // Avoid hydration mismatch by rendering nothing until mounted
    if (!mounted) {
        return (
            <Button variant="ghost" size="sm" aria-label="Loading theme" disabled className="w-10 justify-center" />
        );
    }

    return (
        <Button
            variant="ghost"
            size="sm"
            aria-label={`Toggle theme (current: ${mode})`}
            onClick={cycle}
            className="relative w-10 justify-center"
            title={`Theme: ${mode}`}
        >
            {/* Sun (light) */}
            <Sun
                className={`h-5 w-5 transition-all ${effective === 'light' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'} `}
            />
            {/* Moon (dark) */}
            <Moon
                className={`h-5 w-5 absolute transition-all ${effective === 'dark' && mode !== 'system' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 rotate-90 scale-75'}`}
            />
            {/* Monitor (system) - visible when mode === system (fades between light/dark) */}
            <Monitor
                className={`h-5 w-5 absolute transition-all ${mode === 'system' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}
            />
            <span className="sr-only">Toggle theme (light → dark → system)</span>
        </Button>
    );
}
