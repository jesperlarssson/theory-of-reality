// Client Provider Component som kan användas från Server Components
"use client";

import React, { useState, useCallback } from "react";
import { AppContext } from "@/lib/app-context";
import type { StateSnapshot, GoalManifold, PolicyOptimizationResponse, IntentConfig, LambdaConfig, Action, KPI } from "@/types";

const defaultIntent: IntentConfig = {
  phi: ["creative_hours", "quality"],
  theta: [0.6, 0.4],
};

const defaultLambda: LambdaConfig = {
  Lambda: { type: "exp", params: { beta: 0.05 } },
  discount: "gamma(eta)=exp(-beta * integral(Lambda))",
};

export function ClientAppProvider({ children }: { children: React.ReactNode }) {
  const [currentState, setCurrentState] = useState<StateSnapshot | null>(null);
  const [goals, setGoals] = useState<GoalManifold | null>(null);
  const [intent, setIntent] = useState<IntentConfig>(defaultIntent);
  const [lambda, setLambda] = useState<LambdaConfig>(defaultLambda);
  const [actionsCatalog, setActionsCatalog] = useState<Action[]>([]);
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [policy, setPolicy] = useState<PolicyOptimizationResponse | null>(null);
  const [history, setHistory] = useState<StateSnapshot[]>([]);

  const addHistoryPoint = useCallback((state: StateSnapshot) => {
    setHistory((prev) => [...prev, state]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentState,
        goals,
        intent,
        lambda,
        actionsCatalog,
        kpis,
        policy,
        history,
        setCurrentState,
        setGoals,
        setIntent,
        setLambda,
        setPolicy,
        addHistoryPoint,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
