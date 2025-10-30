// Probability Card komponent
"use client";

import { PolicyOptimizationResponse } from "@/types";

interface ProbabilityCardProps {
  policy: PolicyOptimizationResponse | null;
}

export function ProbabilityCard({ policy }: ProbabilityCardProps) {
  const probability = policy?.success_probability ?? 0;

  const getColor = (p: number) => {
    if (p >= 0.7) return "text-green-600 dark:text-green-400";
    if (p >= 0.4) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getBgColor = (p: number) => {
    if (p >= 0.7) return "bg-green-50 dark:bg-green-950";
    if (p >= 0.4) return "bg-yellow-50 dark:bg-yellow-950";
    return "bg-red-50 dark:bg-red-950";
  };

  return (
    <div className={`p-6 rounded-lg border ${getBgColor(probability)} border-zinc-200 dark:border-zinc-800`}>
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Probability to Hit Goals
      </h2>
      <div className="flex items-baseline gap-2">
        <span className={`text-5xl font-bold ${getColor(probability)}`}>
          {(probability * 100).toFixed(1)}%
        </span>
        <span className="text-zinc-600 dark:text-zinc-400 text-sm">sannolikhet</span>
      </div>
      {policy && (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Baserat på {policy.most_likely_trajectory.length} veckors planering och Monte Carlo-simuleringar.
        </p>
      )}
      {!policy && (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Ingen policy optimerad än. Gå till Vision Builder för att sätta mål.
        </p>
      )}
    </div>
  );
}

