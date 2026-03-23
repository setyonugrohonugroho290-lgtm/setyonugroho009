/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Sparkles, User, Loader2, Flower2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages, userMessage].map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
      });

      const aiMessage: Message = { role: 'ai', content: response.text || 'Maaf, saya tidak bisa menjawab itu.' };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error calling Gemini API:", error);
      setMessages(prev => [...prev, { role: 'ai', content: 'Terjadi kesalahan. Silakan coba lagi.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] flex flex-col font-sans text-[#2D2D2D] selection:bg-[#E5E1DA]">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-[#E5E1DA] rounded-full blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[50%] h-[50%] bg-[#D4D9C8] rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="backdrop-blur-md bg-[#F9F8F6]/80 border-b border-[#E5E1DA] py-6 px-8 sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#5A5A40] rounded-full flex items-center justify-center text-white shadow-lg shadow-[#5A5A40]/10">
              <Flower2 size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-medium italic tracking-tight">Muse AI</h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8C8C8C] font-semibold">Organic Intelligence</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[#8C8C8C] text-xs font-medium">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Sistem Aktif
          </div>
        </div>
      </header>

      {/* Chat Container */}
      <main className="flex-1 overflow-y-auto px-6 py-12 relative z-10">
        <div className="max-w-2xl mx-auto space-y-10">
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="mb-8 inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-sm border border-[#E5E1DA]">
                <Sparkles size={32} className="text-[#5A5A40]" strokeWidth={1.2} />
              </div>
              <h2 className="font-serif text-4xl mb-4 italic">Selamat Datang</h2>
              <p className="text-[#8C8C8C] max-w-sm mx-auto leading-relaxed">
                Mari berbincang dengan tenang. Saya di sini untuk membantu Anda menemukan inspirasi dan jawaban.
              </p>
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                {['Tuliskan puisi pendek', 'Ide sarapan sehat', 'Jelaskan tentang seni', 'Tips menenangkan pikiran'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => { setInput(suggestion); }}
                    className="p-4 bg-white/50 hover:bg-white border border-[#E5E1DA] rounded-2xl text-sm text-[#5A5A40] transition-all hover:shadow-md active:scale-[0.98]"
                  >
                    "{suggestion}"
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className={`flex items-center gap-2 mb-2 px-2 text-[10px] uppercase tracking-widest font-bold text-[#8C8C8C]`}>
                  {message.role === 'user' ? (
                    <>Anda <User size={10} /></>
                  ) : (
                    <><Flower2 size={10} /> Muse</>
                  )}
                </div>
                <div className={`relative max-w-[90%] sm:max-w-[80%] p-6 rounded-[2rem] ${
                  message.role === 'user' 
                    ? 'bg-[#5A5A40] text-white rounded-tr-none shadow-xl shadow-[#5A5A40]/10' 
                    : 'bg-white border border-[#E5E1DA] text-[#2D2D2D] rounded-tl-none shadow-sm'
                }`}>
                  <p className={`whitespace-pre-wrap leading-relaxed ${message.role === 'ai' ? 'font-serif text-lg' : 'text-sm font-medium'}`}>
                    {message.content}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-start"
            >
              <div className="flex items-center gap-2 mb-2 px-2 text-[10px] uppercase tracking-widest font-bold text-[#8C8C8C]">
                <Flower2 size={10} className="animate-spin-slow" /> Muse Berpikir
              </div>
              <div className="bg-white border border-[#E5E1DA] p-6 rounded-[2rem] rounded-tl-none shadow-sm flex items-center gap-3">
                <div className="flex gap-1">
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0 }} className="w-1.5 h-1.5 bg-[#5A5A40] rounded-full" />
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }} className="w-1.5 h-1.5 bg-[#5A5A40] rounded-full" />
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }} className="w-1.5 h-1.5 bg-[#5A5A40] rounded-full" />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-6 sm:p-10 relative z-20">
        <div className="max-w-2xl mx-auto">
          <div className="relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Tuliskan sesuatu..."
              className="w-full bg-white border border-[#E5E1DA] rounded-[2.5rem] py-6 pl-8 pr-20 focus:ring-4 focus:ring-[#5A5A40]/5 focus:border-[#5A5A40]/30 transition-all outline-none text-lg placeholder-[#8C8C8C]/50 shadow-sm group-hover:shadow-md"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                !input.trim() || isLoading 
                  ? 'bg-[#E5E1DA] text-[#8C8C8C] cursor-not-allowed' 
                  : 'bg-[#5A5A40] text-white hover:bg-[#4A4A35] shadow-lg shadow-[#5A5A40]/20 active:scale-90'
              }`}
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} strokeWidth={2} />}
            </button>
          </div>
          <div className="flex justify-center gap-8 mt-6">
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#8C8C8C] font-bold">Tenang</p>
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#8C8C8C] font-bold">Inspiratif</p>
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#8C8C8C] font-bold">Organik</p>
          </div>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}} />
    </div>
  );
}
