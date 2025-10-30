// Vision Builder sida
"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { GoalManifold, GoalConstraint } from "@/types";
import { defaultKPIs } from "@/lib/data";
import Link from "next/link";

export default function VisionBuilder() {
  const { goals, setGoals } = useAppStore();
  const [horizonWeeks, setHorizonWeeks] = useState(goals?.horizon_weeks || 16);
  const [constraints, setConstraints] = useState<GoalConstraint[]>(
    goals?.constraints || []
  );

  const addConstraint = () => {
    setConstraints([
      ...constraints,
      {
        kpi: defaultKPIs[0].id,
        op: ">=",
        value: 0,
        tolerance: 0.1,
      },
    ]);
  };

  const updateConstraint = (index: number, field: keyof GoalConstraint, value: any) => {
    const updated = [...constraints];
    updated[index] = { ...updated[index], [field]: value };
    setConstraints(updated);
  };

  const removeConstraint = (index: number) => {
    setConstraints(constraints.filter((_, i) => i !== index));
  };

  const saveGoals = () => {
    const goalManifold: GoalManifold = {
      horizon_weeks: horizonWeeks,
      constraints,
      weighting: "gaussian",
    };
    setGoals(goalManifold);
    alert("Mål sparade! Gå tillbaka till Dashboard för att optimera policy.");
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-6">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Vision Builder
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Definiera din Future Manifold (M*)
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
            className="pb-2 px-2 border-b-2 border-zinc-900 dark:border-zinc-50 font-medium"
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
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Intentions & Lambda
          </Link>
        </nav>

        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">
              Tids-horisont (veckor)
            </label>
            <input
              type="number"
              min="4"
              max="52"
              value={horizonWeeks}
              onChange={(e) => setHorizonWeeks(parseInt(e.target.value) || 16)}
              className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
            />
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Målrestriktioner
              </h2>
              <button
                onClick={addConstraint}
                className="px-4 py-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 rounded-lg text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200"
              >
                + Lägg till mål
              </button>
            </div>

            <div className="space-y-4">
              {constraints.map((constraint, index) => (
                <div
                  key={index}
                  className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700"
                >
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                        KPI
                      </label>
                      <select
                        value={constraint.kpi}
                        onChange={(e) => updateConstraint(index, "kpi", e.target.value)}
                        className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 text-sm"
                      >
                        {defaultKPIs.map((kpi) => (
                          <option key={kpi.id} value={kpi.id}>
                            {kpi.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                        Operator
                      </label>
                      <select
                        value={constraint.op}
                        onChange={(e) =>
                          updateConstraint(index, "op", e.target.value as GoalConstraint["op"])
                        }
                        className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 text-sm"
                      >
                        <option value=">=">≥</option>
                        <option value="<=">≤</option>
                        <option value="==">=</option>
                        <option value="between">Mellan</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                        Värde
                      </label>
                      <input
                        type="number"
                        value={constraint.value}
                        onChange={(e) =>
                          updateConstraint(index, "value", parseFloat(e.target.value) || 0)
                        }
                        className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 text-sm"
                      />
                    </div>

                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                          Tolerans
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={constraint.tolerance}
                          onChange={(e) =>
                            updateConstraint(index, "tolerance", parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 text-sm"
                        />
                      </div>
                      <button
                        onClick={() => removeConstraint(index)}
                        className="px-3 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 rounded text-sm"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {constraints.length === 0 && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
                  Inga mål definierade än. Klicka på "+ Lägg till mål" för att börja.
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              onClick={saveGoals}
              disabled={constraints.length === 0}
              className="px-6 py-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Spara mål
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

