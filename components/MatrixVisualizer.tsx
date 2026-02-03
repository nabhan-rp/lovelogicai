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
    x: language === 'id' ? 'Partner A (Baperan <-> Ga Peka)' : 'Partner A (Sensitivity)',
    y: language === 'id' ? 'Partner B (Posesif <-> Friendly)' : 'Partner B (Expressiveness)',
  };

  return (
    <div className="w-full h-[400px] bg-code-bg border border-gray-700 rounded-lg p-4 flex flex-col" style={{ minHeight: '400px' }}>
      <h3 className="text-code-accent font-mono mb-2 text-center text-sm uppercase tracking-wider flex-shrink-0">
        Interaction Matrix (Payoff Grid)
      </h3>
      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <XAxis 
              type="number" 
              dataKey="x" 
              name="Partner A (Inbound)" 
              domain={[-100, 100]} 
              tickCount={5}
              stroke="#8b949e"
              label={{ value: labels.x, position: 'bottom', fill: '#8b949e' }}
            />
            <YAxis 
              type="number" 
              dataKey="y" 
              name="Partner B (Outbound)" 
              domain={[-100, 100]} 
              tickCount={5}
              stroke="#8b949e"
              label={{ value: labels.y, angle: -90, position: 'insideLeft', fill: '#8b949e' }}
            />
            <ZAxis type="number" dataKey="z" range={[400, 400]} />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }} 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-gray-800 border border-gray-600 p-2 rounded shadow-lg">
                      <p className="text-white font-bold">{data.name}</p>
                      <p className="text-gray-400 text-xs">Pos: [{data.x}, {data.y}]</p>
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
