import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  MessageSquare, Send, Compass, HelpCircle, 
  ArrowDownCircle, RefreshCw, UserCheck 
} from 'lucide-react';
import Tilt from 'react-parallax-tilt';
import { ChatMessage, Itinerary } from '../types.js';

interface ChatBotProps {
  itinerary: Itinerary | null;
}

const QUICK_PROMPTS = [
  'What packing essentials do I need?',
  'Suggest some budget dining tips.',
  'Tell me about local transport options.',
  'Are there any cultural tipping norms?'
];

export default function ChatBot({ itinerary }: ChatBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hey! I'm WanderBot, your intelligent travel companion. Ask me anything about your trip, packing checklists, dining reviews, or transport updates!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          itinerary,
          history: messages.slice(-10) // Send last 10 messages for conversational context
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to reach WanderBot');
      }

      const botMsg: ChatMessage = {
        id: `bot-msg-${Date.now()}`,
        sender: 'bot',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          text: `Sorry, I hit a snag: ${err.message}. Please verify your Gemini API key in secrets.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} scale={1.01} transitionSpeed={2000} className="shadow-[0_20px_50px_rgba(0,0,0,0.08)] rounded-[2rem]">
    <div className="bg-white/90 backdrop-blur-md text-stone-900 rounded-[2rem] border border-stone-200/80 flex flex-col h-[520px] overflow-hidden" id="chatbot-container">
      {/* Chat Header */}
      <div className="p-5 bg-stone-50 border-b border-stone-100 flex items-center justify-between" id="chat-header">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-orange-50 text-orange-600 border border-orange-200">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-sm font-serif italic text-stone-900 flex items-center gap-1.5">
              WanderBot AI
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block animate-pulse" />
            </h3>
            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider mt-0.5">
              {itinerary ? `Guides on ${itinerary.destination.split(',')[0]}` : 'General Travel Guide'}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4" id="chat-messages-feed">
        {messages.map((msg) => {
          const isBot = msg.sender === 'bot';
          return (
            <div 
              key={msg.id}
              className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
            >
              <div className={`max-w-[85%] rounded-xl p-3.5 text-xs leading-relaxed ${
                isBot 
                  ? 'bg-stone-50 text-stone-800 border border-stone-200/60 font-light' 
                  : 'bg-orange-500 text-white font-medium'
              }`}>
                {/* Parse newline to paragraphs simply */}
                {msg.text.split('\n').map((para, i) => (
                  <p key={i} className={i > 0 ? 'mt-2' : ''}>
                    {para}
                  </p>
                ))}
              </div>
              <span className="text-[9px] text-stone-400 font-bold mt-1.5 px-1 font-mono">
                {msg.timestamp}
              </span>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-start gap-1">
            <div className="bg-stone-50 border border-stone-200/60 text-stone-500 rounded-xl p-3.5 text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Panel */}
      <div className="p-4 bg-stone-50 border-t border-stone-100" id="chat-quick-prompts">
        <span className="text-[9px] font-bold text-stone-400 uppercase tracking-[0.20em] block mb-2.5 px-1">
          Ask WanderBot Contextually:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              id={`chat-prompt-${prompt.replace(/\s+/g, '-').toLowerCase()}`}
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="text-[10px] font-semibold px-3 py-1.5 rounded-lg bg-white border border-stone-200 hover:border-orange-500 hover:bg-orange-500 hover:text-white text-stone-600 transition-all cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Form */}
      <form 
        onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
        className="p-4 bg-white border-t border-stone-100 flex gap-2"
        id="chat-input-form"
      >
        <input
          id="chat-text-input"
          type="text"
          placeholder="Ask WanderBot about packing, transport, food..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-stone-50 text-stone-900 placeholder-stone-400 text-xs px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
        />
        <button
          id="chat-send-btn"
          type="submit"
          className="p-3 bg-orange-500 text-white hover:bg-orange-600 rounded-xl transition-all cursor-pointer flex items-center justify-center"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
    </Tilt>
  );
}
