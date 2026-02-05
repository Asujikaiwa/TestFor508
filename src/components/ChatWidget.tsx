import React, { useState, useRef, useEffect } from 'react';
import { sendMessageToGemini } from '../services/geminiService';
import type { ChatMessage } from '../services/geminiService';
import { MessageSquare, X, Send, Minus, Loader2 } from 'lucide-react';

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // กำหนด Type ให้ชัดเจน
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'สวัสดีค่ะ! ฉันคือผู้ช่วย AI ของคุณ ให้ฉันช่วยแนะนำสไตล์การแต่งตัววันนี้ไหมคะ?' }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isMinimized]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // สร้างข้อความฝั่ง User
    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // ส่งข้อความไปหา Gemini พร้อมประวัติแชท
      const responseText = await sendMessageToGemini(userMsg.text, messages);
      
      // เพิ่มคำตอบจาก Model ลงในแชท
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "ขออภัย เกิดข้อผิดพลาดในการเชื่อมต่อ" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-tr from-luxe-pink to-rose-400 rounded-full shadow-lg flex items-center justify-center text-white hover:scale-110 transition-transform z-50 animate-fade-in"
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 w-72 bg-white dark:bg-luxe-dark border border-luxe-pink/30 rounded-t-xl shadow-2xl z-50 overflow-hidden animate-slide-up">
        <div 
          className="bg-gradient-to-r from-luxe-dark to-luxe-darker p-3 flex justify-between items-center cursor-pointer"
          onClick={() => setIsMinimized(false)}
        >
          <div className="flex items-center gap-2 text-luxe-pink">
            <span className="text-xl">🤖</span>
            <span className="font-semibold">ผู้ช่วย AI</span>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 md:w-96 h-[500px] flex flex-col bg-white dark:bg-luxe-darker border border-luxe-pink/20 rounded-2xl shadow-2xl z-50 overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="bg-white/80 dark:bg-luxe-dark/80 backdrop-blur-md p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-luxe-pink/10 flex items-center justify-center text-xl">
            🤖
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-100">ผู้ช่วย AI</h3>
            <span className="text-xs text-luxe-pink flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              ออนไลน์
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsMinimized(true)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-500">
            <Minus size={18} />
          </button>
          <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-500">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-[#0a0a0a]">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-[#ff6b9d] text-white rounded-tr-none'
                  : 'bg-white dark:bg-luxe-dark text-gray-700 dark:text-gray-200 border border-gray-100 dark:border-gray-800 rounded-bl-none'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-luxe-dark p-3 rounded-2xl rounded-bl-none border border-gray-100 dark:border-gray-800 flex items-center gap-2">
              <Loader2 className="animate-spin text-luxe-pink" size={16} />
              <span className="text-xs text-gray-500">กำลังคิด...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white dark:bg-luxe-dark border-t border-gray-200 dark:border-gray-800 shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="สอบถามข้อมูล..."
            className="flex-1 bg-gray-100 dark:bg-[#151515] border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-luxe-pink/50 outline-none dark:text-white"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-luxe-pink hover:bg-rose-500 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};