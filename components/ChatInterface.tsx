import React, { useState, useRef, useEffect } from 'react';
import { generateRomanceAnalysis } from '../services/geminiService';
import { ChatMessage, AppSettings, TargetGender } from '../types';

interface ChatInterfaceProps {
  settings: AppSettings;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onClear: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ settings, messages, setMessages, onClear }) => {
  const [input, setInput] = useState('');
  
  // Localized initial message text
  const getInitialMessage = (lang: 'en' | 'id', mode: boolean, gender: TargetGender) => {
    const targetLabel = lang === 'id' 
      ? (gender === 'Male' ? 'PRIA' : gender === 'Female' ? 'WANITA' : 'UMUM') 
      : (gender.toUpperCase());

    const protocolName = mode ? 'STRICT_LOGIC_V1' : 'FRIENDLY_BOT_V2';

    if (lang === 'id') {
      return `Sistem diinisialisasi.\nProtokol: ${protocolName}.\nTarget Analisis: ${targetLabel}.\n\nSiap menganalisis arsitektur hubungan. Silakan ceritakan situasi Anda.`;
    }
    return `System initialized.\nProtocol: ${protocolName}.\nTarget Analysis: ${targetLabel}.\n\nReady to analyze relationship architecture. Input situation data.`;
  };

  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle Initial Message Logic
  useEffect(() => {
    // Only set initial message if chat is completely empty
    if (messages.length === 0) {
      setMessages([{ 
        id: 'welcome', 
        role: 'model', 
        text: getInitialMessage(settings.language, settings.useDeepSeekPersona, settings.targetGender)
      }]);
    }
  }, [settings.language, settings.targetGender, settings.useDeepSeekPersona, messages.length, setMessages]);


  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const contextMessages = messages.map(m => ({ 
      role: m.role, 
      parts: [{ text: m.text }] 
    }));

    const result = await generateRomanceAnalysis(input, settings, contextMessages);

    const modelMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: result.text,
      groundingSources: result.sources
    };

    setMessages(prev => [...prev, modelMsg]);
    setLoading(false);
  };

  const placeholderText = settings.language === 'id' 
    ? (settings.useDeepSeekPersona ? "Tanya logika matriks (Strict Mode)..." : "Ceritakan situasinya...") 
    : (settings.useDeepSeekPersona ? "Query strict logic matrix..." : "Describe the situation...");

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-lg overflow-hidden border border-gray-700">
      {/* Header with Clear Button */}
      <div className="bg-gray-800/50 p-2 flex justify-end border-b border-gray-700">
        <button 
          onClick={onClear}
          className="text-xs text-gray-500 hover:text-red-400 font-mono transition-colors"
          title="Clear History"
        >
          [CLEAR_HISTORY]
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-[80%] rounded-lg p-3 font-mono text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-code-accent text-white' 
                  : 'bg-gray-800 text-code-text border border-gray-700'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
              
              {/* Sources Display */}
              {msg.groundingSources && msg.groundingSources.length > 0 && (
                <div className="mt-3 pt-2 border-t border-gray-600">
                  <p className="text-xs text-gray-400 mb-1">DATA SOURCES:</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.groundingSources.map((source, idx) => (
                      <a 
                        key={idx}
                        href={source.uri} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-code-string hover:underline bg-gray-900 px-2 py-1 rounded"
                      >
                        [{idx + 1}] {source.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-800 p-3 rounded-lg border border-gray-700">
              <span className="text-code-accent animate-pulse">{settings.language === 'id' ? 'Menghitung Logika...' : 'Computing Logic...'}</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gray-800 border-t border-gray-700 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={placeholderText}
          className="flex-1 bg-gray-900 text-white border border-gray-600 rounded px-4 py-2 focus:outline-none focus:border-code-accent font-mono text-sm"
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading}
          className={`px-4 py-2 rounded font-mono font-bold transition-colors ${
            loading 
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
              : 'bg-code-accent hover:bg-green-600 text-white'
          }`}
        >
          {settings.language === 'id' ? 'KIRIM' : 'SEND'}
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;