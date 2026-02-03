import React from 'react';
import { generateRomanceAnalysis } from '../services/geminiService';
import { AppSettings, AnalyzerState } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AnalyzerToolProps {
  settings: AppSettings;
  state: AnalyzerState;
  setState: React.Dispatch<React.SetStateAction<AnalyzerState>>;
}

const AnalyzerTool: React.FC<AnalyzerToolProps> = ({ settings, state, setState }) => {
  const { formData, result, loading } = state;
  
  const setFormData = (newFormData: any) => {
    setState(prev => ({ ...prev, formData: newFormData }));
  };

  const t = {
    bandwidth: settings.language === 'id' ? 'Bandwidth (Frekuensi Chat)' : 'Bandwidth (Chat Frequency)',
    encryption: settings.language === 'id' ? 'Encryption (Keterbukaan/Rahasia)' : 'Encryption (Vulnerability)',
    firewall: settings.language === 'id' ? 'Firewall (Cemburu/Protektif)' : 'Firewall (Jealousy/Guard)',
    priority: settings.language === 'id' ? 'Priority Interrupt (Rela tunda tugas buat kamu)' : 'Priority Interrupt (Will drop tasks for you)',
    barrier: settings.language === 'id' ? 'Barrier Disabled (Sentuhan Fisik/Publik)' : 'Barrier Disabled (Public Touch)',
    logs: settings.language === 'id' ? 'Log Tambahan (Konteks)' : 'Additional Logs (Context)',
    button: settings.language === 'id' ? 'JALANKAN.EKSEKUSI()' : 'RUN.EXECUTE()',
    placeholder: settings.language === 'id' ? 'Jelaskan anomali perilaku tertentu...' : 'Describe specific behavior anomalies...'
  };

  const chartData = [
    { name: 'BW', full: 'Bandwidth', value: formData.chatFrequency, color: '#2ea043' }, // Green
    { name: 'ENC', full: 'Encryption', value: formData.vulnerability, color: '#d2a8ff' }, // Purple
    { name: 'FW', full: 'Firewall', value: formData.jealousyLevel, color: '#ff7b72' }, // Red
  ];

  const handleAnalyze = async () => {
    setState(prev => ({ ...prev, loading: true }));
    const langInstruction = settings.language === 'id' ? 'Response MUST be in Indonesian mixed with code terms.' : 'Response in English.';
    
    const prompt = `
      Perform a STRICT CODE ANALYSIS on this target (Gender Neutral).
      Language Mode: ${langInstruction}
      
      VARIABLES:
      - Bandwidth: ${formData.chatFrequency}/100
      - Encryption: ${formData.vulnerability}/100
      - Firewall: ${formData.jealousyLevel}/100
      - Priority Interrupt: ${formData.priorityInterrupt}
      - Public Barrier Disabled: ${formData.publicTouch}
      
      CONTEXT SCENARIO:
      ${formData.scenario}
      
      OUTPUT FORMAT:
      1. CODE BLOCK:
         response_code: [number]
         response_status: [Friendly | Possesif | In Love | Friendzone]
         anomali_detected: [boolean]
         logic_explanation: [short concise code comment style]
      
      2. HUMAN TRANSLATION (IMPORTANT):
         Translate the above "Code Logic" into normal human romance language. 
         Explain what "Bandwidth" and "Firewall" mean in this specific context for the user.
         Give a hint on how to proceed in plain text.
    `;

    const response = await generateRomanceAnalysis(prompt, settings);
    setState(prev => ({ ...prev, result: response.text, loading: false }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full overflow-y-auto">
      {/* Form Side */}
      <div className="bg-gray-900 p-6 rounded-lg border border-gray-700 space-y-6">
        <h2 className="text-xl font-mono text-code-function border-b border-gray-700 pb-2">
          &lt;DataEntry /&gt;
        </h2>
        
        {/* Sliders */}
        <div className="space-y-4">
          <div>
            <label className="block text-code-comment text-xs font-mono mb-1">{t.bandwidth}</label>
            <input 
              type="range" 
              min="0" max="100" 
              value={formData.chatFrequency} 
              onChange={(e) => setFormData({...formData, chatFrequency: parseInt(e.target.value)})}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-code-accent"
            />
            <div className="text-right text-xs text-code-string">{formData.chatFrequency}%</div>
          </div>
          
          <div>
            <label className="block text-code-comment text-xs font-mono mb-1">{t.encryption}</label>
            <input 
              type="range" 
              min="0" max="100" 
              value={formData.vulnerability} 
              onChange={(e) => setFormData({...formData, vulnerability: parseInt(e.target.value)})}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-code-keyword"
            />
            <div className="text-right text-xs text-code-string">{formData.vulnerability}%</div>
          </div>

          <div>
            <label className="block text-code-comment text-xs font-mono mb-1">{t.firewall}</label>
            <input 
              type="range" 
              min="0" max="100" 
              value={formData.jealousyLevel} 
              onChange={(e) => setFormData({...formData, jealousyLevel: parseInt(e.target.value)})}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <div className="text-right text-xs text-code-string">{formData.jealousyLevel}%</div>
          </div>
        </div>

        {/* Booleans */}
        <div className="flex flex-col space-y-2 md:space-y-0 md:flex-row md:space-x-4">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={formData.priorityInterrupt}
              onChange={(e) => setFormData({...formData, priorityInterrupt: e.target.checked})}
              className="form-checkbox bg-gray-800 text-code-accent border-gray-600 rounded"
            />
            <span className="text-sm font-mono text-gray-300">{t.priority}</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={formData.publicTouch}
              onChange={(e) => setFormData({...formData, publicTouch: e.target.checked})}
              className="form-checkbox bg-gray-800 text-code-accent border-gray-600 rounded"
            />
            <span className="text-sm font-mono text-gray-300">{t.barrier}</span>
          </label>
        </div>

        {/* Text Area */}
        <div>
          <label className="block text-code-comment text-xs font-mono mb-1">{t.logs}</label>
          <textarea 
            value={formData.scenario}
            onChange={(e) => setFormData({...formData, scenario: e.target.value})}
            className="w-full bg-gray-800 text-white border border-gray-600 rounded p-2 font-mono text-sm focus:border-code-accent focus:outline-none"
            rows={3}
            placeholder={t.placeholder}
          />
        </div>

        <button 
          onClick={handleAnalyze}
          disabled={loading}
          className={`w-full py-3 rounded font-mono font-bold tracking-wider transition-all ${
            loading 
            ? 'bg-gray-700 text-gray-500' 
            : 'bg-gradient-to-r from-code-accent to-green-700 hover:from-green-500 hover:to-green-600 text-white shadow-lg shadow-green-900/50'
          }`}
        >
          {loading ? 'COMPUTING...' : t.button}
        </button>
      </div>

      {/* Output Side */}
      <div className="flex flex-col space-y-4">
        {/* Visualization Chart */}
        <div className="bg-gray-900 border border-gray-700 p-4 rounded-lg flex flex-col h-1/3 min-h-[200px]">
           <h3 className="text-code-string font-mono text-xs uppercase mb-2 text-center">&lt;MetricsVisualization /&gt;</h3>
           <div className="flex-1 w-full min-h-0">
             <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                <BarChart data={chartData} margin={{top: 5, right: 10, left: -20, bottom: 0}}>
                  <XAxis dataKey="name" stroke="#8b949e" tick={{fontSize: 12}} />
                  <YAxis stroke="#8b949e" tick={{fontSize: 10}} domain={[0, 100]} />
                  <Tooltip 
                    cursor={{fill: '#1f2937'}}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-gray-800 border border-gray-600 p-2 rounded text-xs text-white">
                            {payload[0].payload.full}: {payload[0].value}%
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Terminal Output */}
        <div className="bg-black p-6 rounded-lg border border-gray-700 font-mono relative overflow-hidden flex-1 overflow-y-auto">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-code-accent to-transparent opacity-50"></div>
          <h2 className="text-xl text-code-string mb-4 sticky top-0 bg-black/80 backdrop-blur pb-2">&gt; Output Console</h2>
          
          {result ? (
            <div className="prose prose-invert max-w-none text-sm text-gray-300">
              <div className="whitespace-pre-wrap">{result}</div>
            </div>
          ) : (
            <div className="text-gray-600 italic text-sm mt-10 text-center">
              {settings.language === 'id' ? 'Menunggu input stream...' : 'Waiting for input stream...'}<br/>
              System Idle.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyzerTool;