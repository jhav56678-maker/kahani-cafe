import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUp, Bot, MessageCircle, Send, X } from 'lucide-react';
import type { SiteConfig } from '../types/cafe.ts';

interface FloatingWidgetsProps {
  siteConfig: SiteConfig;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export function FloatingWidgets({ siteConfig }: FloatingWidgetsProps) {
  const [showTop, setShowTop] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Welcome to ${siteConfig.brandName}! Ask me for coffee pairings, menu recommendations, opening hours, or table booking tips.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 450);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatOpen]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages,
        }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        setError(data.error || 'Concierge could not respond right now.');
        return;
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
    } catch {
      setError('Unable to reach the Kahani AI Concierge service.');
    } finally {
      setLoading(false);
    }
  };

  const whatsappLink = `https://wa.me/${siteConfig.whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
    `Hello ${siteConfig.brandName}, I'd like to inquire about a table or menu order.`
  )}`;

  return (
    <>
      {/* AI Cafe Concierge Chat Panel */}
      {chatOpen && (
        <div
          role="dialog"
          aria-label="Kahani Cafe AI Concierge"
          className="fixed bottom-20 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 rounded-2xl bg-white border border-[#D8BFA3] shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
        >
          <div className="px-5 py-4 bg-[#5C3A21] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Bot className="w-5 h-5 text-[#D9A441]" />
              <div>
                <p className="font-heading text-sm font-bold">Kahani Cafe Concierge</p>
                <p className="text-xs text-white/75">Menu &amp; Table Assistant</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close AI concierge"
              onClick={() => setChatOpen(false)}
              className="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFF8EF]/70">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#5C3A21] text-white rounded-br-sm'
                      : 'bg-white border border-[#D8BFA3]/60 text-[#30251F] rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#5C3A21]/75 px-2">Thinking of a pairing...</div>
            )}
            {error && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-3 bg-white border-t border-[#D8BFA3]/60 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about coffee, desserts, hours..."
              aria-label="Message Kahani Cafe Concierge"
              className="flex-1 px-3.5 py-2 rounded-lg bg-[#FFF8EF] border border-[#D8BFA3] text-sm focus:outline-none focus:border-[#5C3A21]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 rounded-lg bg-[#5C3A21] text-white flex items-center justify-center hover:bg-[#D9A441] hover:text-[#30251F] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Action Stack (Compact, Non-Obtrusive) */}
      <div className="fixed bottom-4 right-4 sm:right-6 z-40 flex items-center gap-2.5">
        {showTop && (
          <button
            type="button"
            aria-label="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="w-11 h-11 rounded-full bg-white border border-[#D8BFA3] text-[#5C3A21] shadow-md flex items-center justify-center hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}

        {siteConfig.settings.showWhatsAppWidget && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp with Kahani Cafe"
            title="WhatsApp Chat"
            className="w-11 h-11 rounded-full bg-[#25D366] text-white shadow-md flex items-center justify-center hover:scale-105 transition-transform"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        )}

        {siteConfig.settings.showAiConcierge && (
          <button
            type="button"
            aria-label="Open Kahani Cafe AI Concierge"
            onClick={() => setChatOpen((prev) => !prev)}
            className="h-11 px-4 rounded-full bg-[#5C3A21] text-white shadow-lg flex items-center gap-2 text-xs font-medium hover:bg-[#D9A441] hover:text-[#30251F] transition-colors cursor-pointer"
          >
            <Bot className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">Cafe Concierge</span>
          </button>
        )}
      </div>
    </>
  );
}
