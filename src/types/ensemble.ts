// types/ensemble.ts 

export type AgentMetric = {
  paramSize: string; // e.g., "1T Params"
  tps: number;       // Tokens Per Second
  tokensSpent: number;
  cost: number;      // Total cost in £
};

export type AgentOutput = {
  content: string;
  metrics: AgentMetric;
};

// The grid is 4 Agents (rows) x 4 Steps (columns)
export type EnsembleGridState = AgentOutput[][];
