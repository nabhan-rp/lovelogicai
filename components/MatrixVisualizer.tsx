import React from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, Cell } from 'recharts';
import { Language } from '../types';

const data = [
  // Baperan (-100) Row
  { x: -100, y: -100, z: 1, name: 'Drama Queen/King', color: '#ff4d4d' }, // Toxic
  { x: -50, y: -100, z: 1, name: 'One-Sided Pain', color: '#ff7b72' },
  { x: 0, y: -100, z: 1, name: 'Ghosting Zone', color: '#ffa657' },
  { x: 50, y: -100, z: 1, name: 'False Hope (PHP)', color: '#ff7b72' },
  { x: 100, y: -100, z: 1, name: 'Missed Connection', color: '#8b949e' },

  // Posesif (-50) Row
  { x: -100, y: -50, z: 1, name: 'Toxic Attachment', color: '#ff4d4d' },
  { x: -50, y: -50, z: 1, name: 'Obsessive Loop', color: '#ff7b72' },
  { x: 0, y: -50, z: 1, name: 'Pressure Cooker', color: '#ffa657' },
  { x: 50, y: -50, z: 1, name: 'World War III', color: '#ff4d4d' }, // Crash
  { x: 100, y: -50, z: 1, name: 'Confusion', color: '#8b949e' },

  // Rata-rata (0) Row
  { x: -100, y: 0, z: 1, name: 'Overwhelmed', color: '#ffa657' },
  { x: -50, y: 0, z: 1, name: 'Restricted', color: '#ffa657' },
  { x: 0, y: 0, z: 1, name: 'Healthy Match', color: '#2ea043' }, // Good
  { x: 50, y: 0, z: 1, name: 'High Potential', color: '#2ea043' }, // Good
  { x: 100, y: 0, z: 1, name: 'Tiring', color: '#8b949e' },

  // Friendly (50) Row
  { x: -100, y: 50, z: 1, name: 'Accidental Heartbreaker', color: '#ff7b72' },
  { x: -50, y: 50, z: 1, name: 'System Crash', color: '#ff4d4d' }, // Crash
  { x: 0, y: 50, z: 1, name: 'Stable & Fun', color: '#2ea043' }, // Good
  { x: 50, y: 50, z: 1, name: 'Infinite Loop (Friendzone)', color: '#79c0ff' }, // Neutral Good
  { x: 100, y: 50, z: 1, name: 'Challenge Accepted', color: '#d2a8ff' },

  // Tidak Peka (100) Row
  { x: -100, y: 100, z: 1, name: 'Disconnect', color: '#8b949e' },
  { x: -50, y: 100, z: 1, name: 'Wall vs Force', color: '#8b949e' },
  { x: 0, y: 100, z: 1, name: 'Leads Nowhere', color: '#8b949e' },
  { x: 50, y: 100, z: 1, name: 'Curiosity Loop', color: '#d2a8ff' },
  { x: 100, y: 100, z: 1, name: 'Silent Mode', color: '#8b949e' },
];

interface MatrixVisualizerProps {
  language?: Language;
}

const MatrixVisualizer: React.FC<MatrixVisualizerProps> = ({ language = 'id' }) => {
  const labels = {
    x: language === 'id' ? 'Partner A (Sifat/Inbound)' : 'Partner A (Traits)',
    y: language === 'id' ? 'Partner B (Respon/Outbound)' : 'Partner B (Response)',
  };

  const getLabel = (value: any) => {
    const val = Number(value);
    if (language === 'id') {
      if (val === -100) return 'Baperan (-100)';
      if (val === -50) return 'Posesif (-50)';
      if (val === 0) return 'Normal (0)';
      if (val === 50) return 'Friendly (50)';
      if (val === 100) return 'Gk Peka (100)';
    } else {
      if (val === -100) return 'Sensitive (-100)';
      if (val === -50) return 'Possessive (-50)';
      if (val === 0) return 'Normal (0)';
      if (val === 50) return 'Friendly (50)';
      if (val === 100) return 'Oblivious (100)';
    }
    return val.toString();
  };

  return (
    <div className="w-full h-[500px] bg-code-bg border border-gray-700 rounded-lg p-4 flex flex-col" style={{ minHeight: '500px' }}>
      <h3 className="text-code-accent font-mono mb-2 text-center text-sm uppercase tracking-wider flex-shrink-0">
        Interaction Matrix (Payoff Grid)
      </h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
          <ScatterChart margin={{ top: 20, right: 30, bottom: 50, left: 40 }}>
            <XAxis 
              type="number" 
              dataKey="x" 
              name="Partner A" 
              domain={[-100, 100]} 
              ticks={[-100, -50, 0, 50, 100]}
              tickFormatter={getLabel}
              stroke="#8b949e"
              height={60}
              tick={{ fontSize: 10, fill: '#8b949e' }}
              label={{ value: labels.x, position: 'insideBottom', offset: -10, fill: '#8b949e', fontSize: 12 }}
            />
            <YAxis 
              type="number" 
              dataKey="y" 
              name="Partner B" 
              domain={[-100, 100]} 
              ticks={[-100, -50, 0, 50, 100]}
              tickFormatter={getLabel}
              stroke="#8b949e"
              width={100}
              tick={{ fontSize: 10, fill: '#8b949e' }}
              label={{ value: labels.y, angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' }, fill: '#8b949e', fontSize: 12 }}
            />
            <ZAxis type="number" dataKey="z" range={[400, 400]} />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }} 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-gray-800 border border-gray-600 p-3 rounded shadow-lg z-50">
                      <p className="text-white font-bold mb-1">{data.name}</p>
                      <div className="text-gray-300 text-xs space-y-1 font-mono">
                        <p><span className="text-code-keyword">A:</span> {getLabel(data.x)}</p>
                        <p><span className="text-code-function">B:</span> {getLabel(data.y)}</p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Scatter data={data} shape="square">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MatrixVisualizer;