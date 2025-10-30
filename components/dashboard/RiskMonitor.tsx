// Risk Monitor komponent
"use client";

import { PolicyOptimizationResponse } from "@/types";

interface RiskMonitorProps {
  sensitivity: PolicyOptimizationResponse["sensitivity"];
  successProbability: number;
}

export function RiskMonitor({ sensitivity, successProbability }: RiskMonitorProps) {
  // Sortera efter elasticity
  const sortedSensitivity = [...sensitivity].sort((a, b) => b.elasticity - a.elasticity);

  const getRiskColor = (prob: number) => {
    if (prob >= 0.7) return "bg-green-500";
    if (prob >= 0.4) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Risk Monitor
      </h2>
      
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-3 h-3 rounded-full ${getRiskColor(successProbability)}`} />
          <span className="text-sm text-zinc-600 dark:text-zinc-400">
            Nuvarande risknivå: {(successProbability * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-3">
          Känslighetsanalys (Tornado)
        </h3>
        <div className="space-y-2">
          {sortedSensitivity.slice(0, 5).map((item) => (
            <div key={item.kpi} className="flex items-center gap-3">
              <span className="text-sm text-zinc-600 dark:text-zinc-400 w-32 truncate">
                {item.kpi.replace(/_/g, " ")}
              </span>
              <div className="flex-1 bg-zinc-200 dark:bg-zinc-700 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${Math.min(item.elasticity * 100, 100)}%` }}
                />
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400 w-16 text-right">
                {(item.elasticity * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-400">
          Hög elasticitet = större påverkan på målsannolikhet vid förändringar i denna KPI.
        </p>
      </div>
    </div>
  );
}

