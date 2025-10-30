// Dashboard huvudkomponent
"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";
import { PolicyOptimizationRequest, PolicyOptimizationResponse } from "@/types";
import { defaultKPIs, defaultActions, defaultState } from "@/lib/data";
import { ProbabilityCard } from "@/components/dashboard/ProbabilityCard";
import { TrajectoryChart } from "@/components/dashboard/TrajectoryChart";
import { WeeklyPlan } from "@/components/dashboard/WeeklyPlan";
import { RiskMonitor } from "@/components/dashboard/RiskMonitor";
import Link from "next/link";

export default function Dashboard() {
  const {
    currentState,
    goals,
    intent,
    lambda,
    policy,
    setCurrentState,
    setGoals,
    setPolicy,
  } = useAppStore();

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initiera med default state om inget finns
    if (!currentState) {
      setCurrentState(defaultState);
    }
  }, [currentState, setCurrentState]);

  const optimizePolicy = async () => {
    if (!currentState || !goals) {
      alert("Vänligen sätt nuvarande tillstånd och mål först!");
      return;
    }

    setLoading(true);
    try {
      const request: PolicyOptimizationRequest = {
        current_state: currentState,
        horizon_weeks: goals.horizon_weeks,
        actions_catalog: defaultActions,
        constraints: goals,
        intent,
        Lambda: lambda,
        sampler: { N: 512, method: "MPPI" }, // Mindre N för snabbare MVP
      };

      const response = await fetch("/api/policy/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error("Optimering misslyckades");
      }

      const result: PolicyOptimizationResponse = await response.json();
      setPolicy(result);
    } catch (error) {
      console.error("Policy optimization error:", error);
      alert("Kunde inte optimera policy: " + String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Guided Reality
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Definiera visioner, modellera tillstånd, optimera vägval
          </p>
        </header>

        <nav className="mb-6 flex gap-4 border-b border-zinc-200 dark:border-zinc-800">
          <Link
            href="/"
            className="pb-2 px-2 border-b-2 border-zinc-900 dark:border-zinc-50 font-medium"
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
            className="pb-2 px-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            Intentions & Lambda
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <ProbabilityCard policy={policy} />
            {policy && (
              <div className="mt-6">
                <TrajectoryChart trajectory={policy.most_likely_trajectory} kpis={defaultKPIs} />
              </div>
            )}
          </div>
          <div>
            <WeeklyPlan plan={policy?.weekly_plan} loading={loading} />
            <button
              onClick={optimizePolicy}
              disabled={loading || !currentState || !goals}
              className="mt-4 w-full px-4 py-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 rounded-lg font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Optimering..." : "Optimera Policy"}
            </button>
          </div>
        </div>

        {policy && (
          <div className="mt-6">
            <RiskMonitor
              sensitivity={policy.sensitivity}
              successProbability={policy.success_probability}
            />
          </div>
        )}
      </div>
    </div>
  );
}
