import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import AnalyzerTool from './components/AnalyzerTool';
import MatrixVisualizer from './components/MatrixVisualizer';
import { AppSettings, Language, TargetGender, ChatMessage, AnalyzerState } from './types';

// Simple translation dictionary
const TEXTS = {
  en: {
    dashboard: '/Dashboard',
    analyzer: '/Code_Analyzer',
    chat: '/Consultant_Bot',
    status: 'System Status',
    protocol: 'Current Protocol',
    protocolName: (gender: string) => `"Target: ${gender} Analysis"`,
    glossary: 'Machine <-> Human Glossary',
    glossaryDesc: 'Translation layer for engineering terms.',
    footer: 'Running on',
    latency: 'Latency',
    target: 'Target Object'
  },
  id: {
    dashboard: '/Dasbor',
    analyzer: '/Analisis_Kode',
    chat: '/Bot_Konsultan',
    status: 'Status Sistem',
    protocol: 'Protokol Saat Ini',
    protocolName: (gender: string) => `"Analisis Target: ${gender === 'Male' ? 'Pria' : gender === 'Female' ? 'Wanita' : 'Netral'}"`,
    glossary: 'Kamus Mesin <-> Manusia',
    glossaryDesc: 'Layer terjemahan untuk istilah teknis.',
    footer: 'Berjalan di',
    latency: 'Latensi',
    target: 'Objek Target'
  }
};

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'analyzer'>('dashboard');
  
  // Settings State
  const [settings, setSettings] = useState<AppSettings>({
    useDeepSeekPersona: false,
    useWebSearch: false,
    modelType: 'fast', 
    language: 'id',
    targetGender: 'Neutral'
  });

  // --- LIFTED STATE FOR PERSISTENCE ---

  // 1. Chat State with LocalStorage persistence
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('lovelogic_chat_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('lovelogic_chat_history', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const clearChatHistory = () => {
    if (window.confirm(settings.language === 'id' ? 'Hapus semua riwayat chat?' : 'Clear all chat history?')) {
      setChatMessages([]);
      localStorage.removeItem('lovelogic_chat_history');
    }
  };

  // 2. Analyzer State (No LocalStorage needed, just persist across tabs)
  const [analyzerState, setAnalyzerState] = useState<AnalyzerState>({
    formData: {
      chatFrequency: 50,
      vulnerability: 50,
      jealousyLevel: 0,
      priorityInterrupt: false,
      publicTouch: false,
      scenario: ''
    },
    result: null,
    loading: false
  });

  const t = TEXTS[settings.language];

  return (
    <div className="min-h-screen bg-code-bg text-code-text font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 p-4 flex flex-col md:flex-row justify-between items-center bg-gray-900/50 backdrop-blur gap-4 md:gap-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-code-accent rounded flex items-center justify-center text-black font-bold font-mono text-xl">
            {`{}`}
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-white">LoveLogic<span className="text-code-accent">.ai</span></h1>
            <p className="text-xs text-gray-500 font-mono">Romance Engineering System</p>
          </div>
        </div>
        
        {/* Settings Mini-Bar */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono">
           {/* Language Toggle */}
           <div className="flex items-center bg-gray-800 rounded p-1 border border-gray-700">
             <button 
               onClick={() => setSettings(s => ({...s, language: 'id'}))}
               className={`px-2 py-0.5 rounded transition-colors ${settings.language === 'id' ? 'bg-gray-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
             >
               ID
             </button>
             <span className="text-gray-600 mx-1">|</span>
             <button 
               onClick={() => setSettings(s => ({...s, language: 'en'}))}
               className={`px-2 py-0.5 rounded transition-colors ${settings.language === 'en' ? 'bg-gray-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
             >
               EN
             </button>
           </div>

           {/* Gender Selector */}
           <div className="flex items-center gap-2 bg-gray-800 rounded px-2 py-1 border border-gray-700">
             <span className="text-gray-500 hidden sm:inline">{t.target}:</span>
             <select 
                value={settings.targetGender}
                onChange={(e) => setSettings(s => ({...s, targetGender: e.target.value as TargetGender}))}
                className="bg-gray-900 text-code-string border border-gray-600 rounded px-1 py-0.5 text-xs focus:outline-none focus:border-code-accent"
             >
               <option value="Neutral">{settings.language === 'id' ? 'Netral (Umum)' : 'Neutral (General)'}</option>
               <option value="Male">{settings.language === 'id' ? 'Pria (Logika)' : 'Male (Logic)'}</option>
               <option value="Female">{settings.language === 'id' ? 'Wanita (Perasaan)' : 'Female (Subtext)'}</option>
             </select>
           </div>

           <label className="flex items-center space-x-2 cursor-pointer group">
            <span className={settings.modelType === 'fast' ? 'text-code-accent' : 'text-gray-500'}>
              Gemma
            </span>
            <div className="relative inline-block w-8 h-4 rounded-full bg-gray-700">
              <input 
                type="checkbox" 
                className="opacity-0 w-0 h-0"
                checked={settings.modelType === 'smart'}
                onChange={() => setSettings(s => ({...s, modelType: s.modelType === 'fast' ? 'smart' : 'fast'}))}
              />
              <span 
                className={`absolute left-0 top-0 bottom-0 w-4 h-4 rounded-full transition-transform duration-200 transform bg-white ${
                  settings.modelType === 'smart' ? 'translate-x-full bg-code-function' : ''
                }`}
              ></span>
            </div>
            <span className={settings.modelType === 'smart' ? 'text-code-function' : 'text-gray-500'}>
              Gemini
            </span>
          </label>

          <button 
            onClick={() => setSettings(s => ({...s, useDeepSeekPersona: !s.useDeepSeekPersona}))}
            className={`px-3 py-1 rounded border transition-colors ${
              settings.useDeepSeekPersona 
                ? 'border-red-500 text-red-400 bg-red-900/20' 
                : 'border-gray-700 text-gray-500 hover:border-gray-500'
            }`}
          >
            {settings.useDeepSeekPersona ? 'STYLE: STRICT LOGIC' : 'STYLE: FRIENDLY'}
          </button>

           <button 
            onClick={() => setSettings(s => ({...s, useWebSearch: !s.useWebSearch}))}
            className={`px-3 py-1 rounded border transition-colors ${
              settings.useWebSearch 
                ? 'border-blue-500 text-blue-400 bg-blue-900/20' 
                : 'border-gray-700 text-gray-500 hover:border-gray-500'
            }`}
            title="Requires Pro Model"
          >
            WEB_SEARCH: {settings.useWebSearch ? 'ON' : 'OFF'}
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className="flex border-b border-gray-800 bg-gray-900 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 min-w-[120px] py-3 text-sm font-mono uppercase tracking-wider transition-colors ${
            activeTab === 'dashboard' ? 'bg-gray-800 text-code-accent border-b-2 border-code-accent' : 'text-gray-500 hover:bg-gray-800/50'
          }`}
        >
          {t.dashboard}
        </button>
        <button 
          onClick={() => setActiveTab('analyzer')}
          className={`flex-1 min-w-[120px] py-3 text-sm font-mono uppercase tracking-wider transition-colors ${
            activeTab === 'analyzer' ? 'bg-gray-800 text-code-accent border-b-2 border-code-accent' : 'text-gray-500 hover:bg-gray-800/50'
          }`}
        >
          {t.analyzer}
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex-1 min-w-[120px] py-3 text-sm font-mono uppercase tracking-wider transition-colors ${
            activeTab === 'chat' ? 'bg-gray-800 text-code-accent border-b-2 border-code-accent' : 'text-gray-500 hover:bg-gray-800/50'
          }`}
        >
          {t.chat}
        </button>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 overflow-hidden relative">
        {/* Conditional Rendering to prevent Recharts warnings */}
        
        {activeTab === 'dashboard' && (
          <div className="h-full">
            <div className="max-w-4xl mx-auto space-y-6 animate-fade-in overflow-y-auto h-full pb-10">
              <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
                <h2 className="text-2xl text-white font-bold mb-2">{t.status}: <span className="text-code-accent">ONLINE</span></h2>
                <p className="text-gray-400 mb-4">
                  {t.protocol}: <span className="text-code-string">{t.protocolName(settings.targetGender)}</span>
                </p>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-800 p-4 rounded border border-gray-700 text-center">
                    <div className="text-3xl font-mono text-code-keyword mb-1">-100</div>
                    <div className="text-xs text-gray-500 uppercase">Baperan (Sensitive)</div>
                  </div>
                  <div className="bg-gray-800 p-4 rounded border border-gray-700 text-center">
                    <div className="text-3xl font-mono text-code-accent mb-1">50</div>
                    <div className="text-xs text-gray-500 uppercase">Friendly (Public)</div>
                  </div>
                  <div className="bg-gray-800 p-4 rounded border border-gray-700 text-center">
                    <div className="text-3xl font-mono text-code-string mb-1">100</div>
                    <div className="text-xs text-gray-500 uppercase">Tidak Peka (Latency)</div>
                  </div>
                </div>
                
                <MatrixVisualizer language={settings.language} />
                
                {/* Dictionary/Hints Section */}
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <h3 className="text-code-function font-mono text-lg mb-4">{t.glossary} <span className="text-gray-500 text-sm">({t.glossaryDesc})</span></h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-mono">
                    <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-code-keyword">Bandwidth</span> <span className="text-gray-500">→</span> <span className="text-white">{settings.language === 'id' ? 'Frekuensi Chat / Perhatian' : 'Chat Frequency / Attention'}</span>
                    </div>
                    <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-code-keyword">Latency</span> <span className="text-gray-500">→</span> <span className="text-white">{settings.language === 'id' ? 'Waktu Balas Chat' : 'Reply Time / Delay'}</span>
                    </div>
                    <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-code-keyword">Firewall</span> <span className="text-gray-500">→</span> <span className="text-white">{settings.language === 'id' ? 'Sikap Dingin / Cemburu / Jaga Jarak' : 'Trust Issues / Guard Up'}</span>
                    </div>
                    <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-code-keyword">Encryption</span> <span className="text-gray-500">→</span> <span className="text-white">{settings.language === 'id' ? 'Kode-kodean / Gengsi / Rahasia' : 'Hidden Feelings / Secrets'}</span>
                    </div>
                    <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-code-keyword">DDoS Attack</span> <span className="text-gray-500">→</span> <span className="text-white">{settings.language === 'id' ? 'Love Bombing (Berlebihan)' : 'Love Bombing / Overwhelming'}</span>
                    </div>
                     <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-code-keyword">404 Not Found</span> <span className="text-gray-500">→</span> <span className="text-white">{settings.language === 'id' ? 'Ghosting (Hilang)' : 'Ghosting'}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {activeTab === 'analyzer' && (
          <div className="h-full">
            <AnalyzerTool 
              settings={settings} 
              state={analyzerState}
              setState={setAnalyzerState}
            />
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="h-full max-w-5xl mx-auto">
             <ChatInterface 
               settings={settings} 
               messages={chatMessages}
               setMessages={setChatMessages}
               onClear={clearChatHistory}
             />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 p-2 text-center text-xs text-gray-600 font-mono">
        {t.footer} {settings.modelType === 'smart' ? 'Gemini 3 Pro' : 'Gemini 2.0 Flash Lite (Gemma Equiv)'} | {t.latency}: ~40ms
      </footer>
    </div>
  );
}

export default App;