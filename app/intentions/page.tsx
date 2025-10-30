// Intentions & Lambda Control sida
"use client";

import { useState, useEffect } from "react";
import { useAppStore } from "@/lib/store";
import { IntentConfig, LambdaConfig } from "@/types";
import Link from "next/link";

export default function IntentionsPage() {
  const { intent, lambda, setIntent, setLambda } = useAppStore();
  const [localIntent, setLocalIntent] = useState<IntentConfig>(intent);
  const [localLambda, setLocalLambda] = useState<LambdaConfig>(lambda);

  useEffect(() => {
    setLocalIntent(intent);
    setLocalLambda(lambda);
  }, [intent, lambda]);

  const availableFeatures = [
    { id: "creative_hours", label: "Kreativa timmar" },
    { id: "quality", label: "Kvalitet" },
    { id: "flow", label: "Flow/Närvaro" },
  ];

  const updateIntentWeight = (index: number, value: number) => {
    const newWeights = [...localIntent.theta];
    newWeights[index] = value;
    // Normalisera
    const sum = newWeights.reduce((a, b) => a + b, 0);
    const normalized = newWeights.map((w) => w / sum);
    setLocalIntent({ ...localIntent, theta: normalized });
  };

  const saveIntent = () => {
    setIntent(localIntent);
    alert("Intentions sparade!");
  };

  const saveLambda = () => {
    setLambda(localLambda);
    alert("Lambda-konfiguration sparad!");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Intentions & Lambda Control
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Välj meningsvikter (θ) och tids-skalning (Λ)
          </p>
        </header>

        <nav className="mb-6 flex gap-4 border-b border-zinc-200 dark:border-zinc-800">
          <Link
            href="/"
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Dashboard
          </Link>
          <Link
            href="/vision"
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Vision Builder
          </Link>
          <Link
            href="/actions"
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Actions Composer
          </Link>
          <Link
            href="/intentions"
            className="pb-2 px-2 border-b-2 border-zinc-900 dark:border-zinc-50 font-medium"
          >
            Intentions & Lambda
          </Link>
        </nav>

        <div className="space-y-6">
          {/* Intentions Panel */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
              Intention Weights (Meaning)
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
              Välj features (φ) och vikter (θ) som påverkar policyoptimering. Högre vikt = mer
              fokus på denna aspekt.
            </p>

            <div className="space-y-4">
              {localIntent.phi.map((featureId, index) => {
                const feature = availableFeatures.find((f) => f.id === featureId);
                return (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-48">
                      <label className="text-sm text-zinc-900 dark:text-zinc-50">
                        {feature?.label || featureId}
                      </label>
                    </div>
                    <div className="flex-1">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={localIntent.theta[index] || 0}
                        onChange={(e) =>
                          updateIntentWeight(index, parseFloat(e.target.value))
                        }
                        className="w-full"
                      />
                    </div>
                    <div className="w-20 text-right">
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {(localIntent.theta[index] * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={saveIntent}
              className="mt-6 px-6 py-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200"
            >
              Spara Intentions
            </button>
          </div>

          {/* Lambda Control */}
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
              Time Density (Λ): how much the future counts
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
              Högre Λ → framtids-termer väger mer (tjockare tidsrymd → fler lokalt möjliga grenar).
              Lower Λ → mer diskontering av framtiden.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">
                  Typ
                </label>
                <select
                  value={localLambda.Lambda.type}
                  onChange={(e) =>
                    setLocalLambda({
                      ...localLambda,
                      Lambda: {
                        ...localLambda.Lambda,
                        type: e.target.value as LambdaConfig["Lambda"]["type"],
                      },
                    })
                  }
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                >
                  <option value="constant">Konstant</option>
                  <option value="exp">Exponentiell</option>
                  <option value="linear">Linjär</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">
                  Beta (β) - diskonteringsparameter
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={localLambda.Lambda.params.beta || 0.05}
                  onChange={(e) =>
                    setLocalLambda({
                      ...localLambda,
                      Lambda: {
                        ...localLambda.Lambda,
                        params: {
                          ...localLambda.Lambda.params,
                          beta: parseFloat(e.target.value) || 0.05,
                        },
                      },
                    })
                  }
                  className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Lägre β = mindre diskontering, högre β = mer diskontering av framtiden
                </p>
              </div>

              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700">
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  <strong>Formel:</strong> γ(η) = exp(-β · ∫₀^η Λ(z) dz)
                </p>
              </div>
            </div>

            <button
              onClick={saveLambda}
              className="mt-6 px-6 py-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200"
            >
              Spara Lambda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

