// Context definition (kan delas mellan filer)
"use client";

import { createContext } from "react";
import type { StateSnapshot, GoalManifold, PolicyOptimizationResponse, IntentConfig, LambdaConfig, Action, KPI } from "@/types";

export interface AppState {
  currentState: StateSnapshot | null;
  goals: GoalManifold | null;
  intent: IntentConfig;
  lambda: LambdaConfig;
  actionsCatalog: Action[];
  kpis: KPI[];
  policy: PolicyOptimizationResponse | null;
  history: StateSnapshot[];
  
  setCurrentState: (state: StateSnapshot) => void;
  setGoals: (goals: GoalManifold) => void;
  setIntent: (intent: IntentConfig) => void;
  setLambda: (lambda: LambdaConfig) => void;
  setPolicy: (policy: PolicyOptimizationResponse | null) => void;
  addHistoryPoint: (state: StateSnapshot) => void;
}

export const AppContext = createContext<AppState | undefined>(undefined);

