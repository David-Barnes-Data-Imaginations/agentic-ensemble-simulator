// EnsembleGrid.tsx (New File)

import React from 'react';
import { AgentOutput, EnsembleGridState } from '@/types/ensemble'; // We'll define this type below

interface EnsembleGridProps {
  gridData: EnsembleGridState;
  color: string;
}

const ModelCostBadge: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="flex flex-col items-center justify-center p-1 border border-gray-200 rounded-md bg-white shadow-sm w-full">
    <span className={`text-xs font-semibold text-${color}-600 uppercase`}>{label}</span>
    <span className="text-sm font-bold text-gray-800">{value}</span>
  </div>
);

const EnsembleCell: React.FC<{ output: AgentOutput; row: number; col: number; color: string }> = ({ output, row, col, color }) => {
  const { content, metrics } = output;
  const isFinalStep = col === 3;
  const cellColor = isFinalStep ? `ring-4 ring-offset-2 ring-${color}-500` : `ring-1 ring-gray-300`;

  return (
    <div className={`flex flex-col h-full bg-white rounded-lg transition-all duration-300 shadow-xl p-2 ${cellColor}`}>
      {/* Top Box: Parameter Size */}
      <div className={`p-1 text-center mb-1 rounded-t-md bg-${color}-500 text-white shadow-md`}>
        <span className="text-xs font-bold">{metrics.paramSize}</span>
      </div>

      {/* Main Text Box: Agent Output */}
      <div className="flex-1 overflow-y-auto text-xs text-gray-700 bg-gray-50 p-2 rounded-md border border-gray-200 shadow-inner min-h-[100px] max-h-[150px]">
        <span className="font-mono whitespace-pre-wrap">
          **Agent {row + 1} - Step {col + 1}**: {content}
        </span>
      </div>

      {/* Bottom 3 Boxes: Metrics */}
      <div className="flex space-x-1 mt-1">
        <ModelCostBadge label="TP/S" value={metrics.tps.toFixed(1)} color={color} />
        <ModelCostBadge label="Tokens" value={metrics.tokensSpent.toLocaleString()} color={color} />
        <ModelCostBadge label="Cost (£)" value={metrics.cost.toFixed(4)} color={color} />
      </div>
    </div>
  );
};

export const EnsembleGrid: React.FC<EnsembleGridProps> = ({ gridData, color }) => {
  return (
    <div className="p-4 bg-gray-100 rounded-xl shadow-inner border border-gray-200">
      <div className="grid grid-cols-5 gap-4">
        {/* Header Row: Steps */}
        <div className="col-span-1"></div> {/* Empty corner */}
        {Array(4).fill(0).map((_, i) => (
          <div key={`step-h-${i}`} className={`text-center font-bold text-lg text-${color}-700 border-b-2 border-${color}-400 pb-1`}>
            Step {i + 1}
          </div>
        ))}

        {/* Agent Rows */}
        {gridData.map((row, rowIndex) => (
          <React.Fragment key={`agent-row-${rowIndex}`}>
            {/* Agent Label Column */}
            <div className={`flex items-center justify-center font-bold text-xl text-${color}-700 bg-${color}-50 rounded-lg shadow-md border border-${color}-200 p-2`}>
              Agent {rowIndex + 1}
            </div>
            
            {/* Cell Columns */}
            {row.map((cellData, colIndex) => (
              <EnsembleCell 
                key={`cell-${rowIndex}-${colIndex}`} 
                output={cellData} 
                row={rowIndex} 
                col={colIndex} 
                color={color}
              />
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
