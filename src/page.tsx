// page.tsx (Updated from page.txt)

"use client";

import { useCopilotAction, useCopilotChatHeadless_c } from "@copilotkit/react-core";
import { CopilotSidebar } from "@copilotkit/react-ui";
import { useState, useEffect } from "react";
import Header from "@/components/Header"; // Assuming you keep a Header
import { EnsembleGrid } from "@/components/EnsembleGrid"; // Import the new component
import { AgentOutput, AgentMetric, EnsembleGridState } from '@/types/ensemble'; // Import the new types

// --- Data Structure for the new 4x4 Grid ---

// Initial state for an empty grid (4x4)
const initialGrid: EnsembleGridState = Array(4).fill(0).map(() => 
  Array(4).fill(0).map(() => ({
    content: "Awaiting ensemble execution...",
    metrics: { paramSize: "-", tps: 0, tokensSpent: 0, cost: 0 },
  }))
);

export default function EnsembleSkunkworksPage() {
  const [themeColor, setThemeColor] = useState("purple");
  const [ensembleGrid, setEnsembleGrid] = useState<EnsembleGridState>(initialGrid);
  const [currentAnalysis, setCurrentAnalysis] = useState("Ready to run ensemble workflows.");

  useEffect(() => {
    if (typeof document !== "undefined") {
      // Use Tailwind color safe list for dynamic class names
      const twColor = themeColor === "purple" ? "purple" : "blue"; 
      document.documentElement.style.setProperty("--copilot-kit-primary-color", themeColor);
    }
  }, [themeColor]);

  // 🪁 Frontend Actions: https://docs.copilotkit.ai/coagents/frontend-actions

  useCopilotAction({
    name: "setThemeColor",
    description: "Sets the primary theme color for the UI (e.g., 'blue', 'red', 'purple').",
    parameters: [{
      name: "themeColor",
      description: "The primary color name to use for the UI theme.",
      required: true, 
    }],
    handler({ themeColor }) {
      setThemeColor(themeColor);
    },
  });

  // --- NEW CORE ACTION: Run Ensemble Workflow ---
  useCopilotAction({
    name: "runEnsembleWorkflow",
    description: "IMMEDIATELY simulate and visualize a complex 4-agent, 4-step ensemble workflow in the main grid, calculating mock token costs and metrics.",
    parameters: [{
      name: "workflowDescription",
      description: "A brief description of the ensemble workflow (e.g., 'Best of N -> LLM as Judge -> Debate').",
      required: true,
    }],
    handler: async ({ workflowDescription }) => {
      setCurrentAnalysis(`🚀 Starting workflow: ${workflowDescription}. Simulating agent execution...`);

      // --- MOCK COST/METRIC CALCULATION LOGIC ---
      // Goal: Demonstrate relative cost as requested.
      // 1 Trillion Params (Judge Model): Base Cost Multiplier = 1.0
      // 12 Billion Params (Worker Model): Base Cost Multiplier = 0.012 (1.2% of 1T)
      const COST_PER_TOKEN_BASE = 0.00000001; // £0.00000001 per token for the smallest model
      const TR_PARAM_MULTIPLIER = 1 / 100; // 1T Params is 100x the smallest model (using a simplified ratio)

      // Define Model Profiles
      const modelProfiles: AgentMetric[] = [
        // Agent 1: Worker (12B)
        { paramSize: "12B Params (Worker)", tps: 20 + Math.random() * 5, tokensSpent: 0, cost: 0 },
        // Agent 2: Worker (12B)
        { paramSize: "12B Params (Worker)", tps: 20 + Math.random() * 5, tokensSpent: 0, cost: 0 },
        // Agent 3: Worker (12B)
        { paramSize: "12B Params (Worker)", tps: 20 + Math.random() * 5, tokensSpent: 0, cost: 0 },
        // Agent 4: Judge/Refiner (1T)
        { paramSize: "1T Params (Judge)", tps: 8 + Math.random() * 2, tokensSpent: 0, cost: 0 },
      ];

      const newGrid: EnsembleGridState = [];

      for (let row = 0; row < 4; row++) {
        const rowData: AgentOutput[] = [];
        const profile = modelProfiles[row];
        const paramScale = profile.paramSize.includes("1T") ? TR_PARAM_MULTIPLIER : 1.0;

        for (let col = 0; col < 4; col++) {
          const baseTokens = Math.floor(100 + Math.random() * 200);
          const tokensSpent = baseTokens + (col * 50); // Tokens increase per step
          const cost = tokensSpent * COST_PER_TOKEN_BASE * paramScale;
          
          let content = "";
          if (row === 3 && col === 1) { // Example: Judge in Step 2
            content = "Judging the best response from agents 1, 2, and 3. Selecting Agent 2's answer for refinement.";
          } else if (row === 3 && col === 3) { // Example: Final Refinement in Step 4
             content = "Final answer generated after all steps. The ensemble successfully refined the output.";
          } else if (col < 3) {
             content = `Initial thought generation for step ${col + 1}. Generating a response fragment.`;
          } else {
             content = "Agent is inactive or waiting for next delegation step.";
          }
          
          rowData.push({
            content: content,
            metrics: {
              ...profile,
              tokensSpent,
              cost,
              paramSize: profile.paramSize, // Keep the original param size for display
            }
          });
        }
        newGrid.push(rowData);
      }

      setEnsembleGrid(newGrid);
      setCurrentAnalysis(`✅ Workflow '${workflowDescription}' simulated successfully. Check the 4x4 grid for step-by-step metrics!`);
      return `✅ Ensemble workflow simulation complete. The grid now displays the execution path and metrics.`;
    },
  });

  // The rest of the setup is simplified
  return (
    <main>
      <Header />
      <YourMainContent 
        themeColor={themeColor} 
        ensembleGrid={ensembleGrid}
        currentAnalysis={currentAnalysis}
      />
      
      {/* VoiceControl component removed as requested */}
      
      <CopilotSidebar
        clickOutsideToClose={false}
        defaultOpen={true}
        labels={{
          title: "Agentic Ensemble Skunkworks Assistant",
          initial: "👋 Hi! I'm your workflow assistant.\n\nI can help you:\n\n- **Run a Simulation**: 'Run a Best of N to Debate workflow simulation.'\n- **Change Theme**: 'Change the theme to blue.'\n\nTry typing or speaking a command!"
        }}
        suggestions={[
          {
            title: "Run Simulation: Best of N",
            message: "Use the runEnsembleWorkflow tool to simulate a 'Best of N to Judge' ensemble workflow."
          },
          {
            title: "Run Simulation: Cascading",
            message: "Use the runEnsembleWorkflow tool to simulate a 'Cascading Refinement' ensemble workflow."
          },
          {
            title: "Change Theme",
            message: "Use the setThemeColor tool to change the theme to red."
          },
        ]}
      />
    </main>
  );
}

// --- Your Main Content Component (Simplified) ---

function YourMainContent({ themeColor, ensembleGrid, currentAnalysis }: {
  themeColor: string,
  ensembleGrid: EnsembleGridState,
  currentAnalysis: string,
}) {
  // Use a Tailwind color safe list for dynamic class names
  const twColor = themeColor === "purple" ? "purple" : "blue"; 

  return (
    <div className="flex h-screen bg-gray-50">
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-7xl mx-auto">
          <header className="mb-6">
            <h1 className={`text-4xl font-extrabold mb-2 text-${twColor}-700`}>
              Agentic Ensemble Skunkworks
            </h1>
            <h2 className="text-xl font-medium text-gray-600 mb-2">
              Visualizing the cost, speed, and execution path of LLM ensembles.
            </h2>
            {currentAnalysis && (
              <div className={`mt-3 p-3 rounded-lg border border-gray-300 bg-white shadow-sm`}>
                <p className="text-gray-700 text-sm">
                  {currentAnalysis}
                </p>
              </div>
            )}
          </header>

          {/* Main 4x4 Ensemble Grid */}
          <div className="mb-8">
            <EnsembleGrid gridData={ensembleGrid} color={twColor} />
          </div>

          {/* Explanation/Metrics Footer (Optional) */}
          <footer className="mt-8 pt-4 border-t border-gray-200">
             <p className="text-sm text-gray-500">
                **Metric Simulation:** The token cost is a simulated, relative value based on a larger base cost for the 1 Trillion parameter model (Judge) and a 1.2% relative cost for the 12 Billion parameter models (Workers), as defined in the project specification. Actual LLM costs vary by vendor and model.
             </p>
          </footer>
        </div>
      </main>
    </div>
  );
}