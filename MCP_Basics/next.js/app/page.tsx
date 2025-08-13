'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/button';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCall?: { tool: string; input: Record<string, unknown> } | null;
  toolResult?: unknown;
  toolError?: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  // Focus input on initial mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Refocus input whenever loading finishes (assistant responded)
  useEffect(() => {
    if (!loading) inputRef.current?.focus();
  }, [loading]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Request failed');
      }
      const json = await res.json();
      const { reply, toolCall, toolResult, toolError } = json.data || {};
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: reply || '(no reply)',
        toolCall,
        toolResult,
        toolError
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Error: ' + (err as Error).message
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Chat</h1>
      <div
        ref={listRef}
        className="border rounded p-4 h-[55vh] overflow-y-auto space-y-4 bg-background"
      >
        {messages.map((m) => (
          <div key={m.id} className="text-sm">
            <div
              className={
                m.role === 'user' ? 'font-medium text-primary' : 'font-semibold text-emerald-600'
              }
            >
              {m.role === 'user' ? 'You' : 'Assistant'}
            </div>
            <div className="whitespace-pre-wrap mb-1">{m.content}</div>
            {m.toolCall && (
              <details className="mb-1">
                <summary className="cursor-pointer text-xs text-muted-foreground">
                  Tool Call
                </summary>
                <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                  {JSON.stringify(m.toolCall, null, 2)}
                </pre>
              </details>
            )}
            {m.toolError && <div className="text-xs text-red-500">Tool Error: {m.toolError}</div>}
            {m.toolResult !== undefined && !m.toolError && (
              <details>
                <summary className="cursor-pointer text-xs text-muted-foreground">
                  Tool Result
                </summary>
                <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                  {JSON.stringify(m.toolResult, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-center text-sm text-muted-foreground mt-12">
            Start the conversation by asking something.
          </div>
        )}
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          ref={inputRef}
          className="flex-1 border rounded px-3 py-2 text-sm bg-background"
          placeholder="Ask something..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          {loading ? 'Sending...' : 'Send'}
        </Button>
      </form>
    </main>
  );
}
