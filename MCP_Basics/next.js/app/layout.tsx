import './globals.css';
import React from 'react';
import type { Metadata } from 'next';
import { ThemeToggle } from '../components/theme-toggle';

export const metadata: Metadata = {
    title: 'MCP Basics',
    description: 'Chat + Tools via MCP'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="min-h-screen bg-background text-foreground antialiased">
                <header className="flex items-center justify-between px-6 py-4 border-b">
                    <h1 className="text-lg font-semibold">MCP Basics</h1>
                    <ThemeToggle />
                </header>
                <div className="p-6">
                    {children}
                </div>
            </body>
        </html>
    );
}
