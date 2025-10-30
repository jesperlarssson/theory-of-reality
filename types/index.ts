// Core types för Guided Reality systemet

export interface KPI {
  id: string;
  name: string;
  unit: string;
  source: ("manual" | "HealthKit" | "Strava" | "calendar" | "finance")[];
  bounds: { min: number; max: number };
  noise_prior: { sigma: number };
  category: "health" | "creative" | "economy" | "relationship" | "learning";
}

export interface StateSnapshot {
  ts: string; // ISO date string
  x: Record<string, number>; // KPI id -> value
  cov: Record<string, number>; // KPI id -> variance
}

export interface Action {
  id: string;
  name: string;
  delta_model: Record<string, number>; // KPI id -> expected delta
  costs: Record<string, number>; // KPI id -> cost/drain
  noise: { sigma: Record<string, number> }; // KPI id -> noise std
  duration_minutes: number;
  category: "health" | "creative" | "economy" | "relationship" | "learning" | "recovery";
}

export interface GoalConstraint {
  kpi: string;
  op: ">=" | "<=" | "==" | "between";
  value: number;
  value2?: number; // för "between"
  tolerance: number;
}

export interface GoalManifold {
  horizon_weeks: number;
  constraints: GoalConstraint[];
  weighting: "gaussian" | "hard";
}

export interface LambdaConfig {
  Lambda: {
    type: "exp" | "linear" | "constant";
    params: Record<string, number>;
  };
  discount: string; // description
}

export interface IntentConfig {
  phi: string[]; // feature names (KPI ids eller derived features)
  theta: number[]; // weights (normaliserade)
}

export interface PolicyOptimizationRequest {
  current_state: StateSnapshot;
  horizon_weeks: number;
  actions_catalog: Action[];
  constraints: GoalManifold;
  intent: IntentConfig;
  Lambda: LambdaConfig;
  sampler: {
    N: number;
    method: "MPPI" | "CEM";
  };
}

export interface TrajectoryPoint {
  week: number;
  x: Record<string, number>;
  confidence_bands?: {
    p10: Record<string, number>;
    p50: Record<string, number>;
    p90: Record<string, number>;
  };
}

export interface PolicyOptimizationResponse {
  weekly_plan: Array<{
    week: number;
    actions: Array<{
      action_id: string;
      frequency: number; // antal gånger denna vecka
    }>;
  }>;
  most_likely_trajectory: TrajectoryPoint[];
  success_probability: number;
  sensitivity: Array<{
    kpi: string;
    elasticity: number; // hur mycket P ändras per Δ i KPI
  }>;
}

export interface ScenarioRequest {
  base_state: StateSnapshot;
  modifications: {
    noise_level?: number; // multiplier på sigma
    commitments?: number; // multiplier på tillgänglig tid
    resources?: number; // multiplier på resurser
    [key: string]: any;
  };
  constraints: GoalManifold;
  current_policy?: PolicyOptimizationResponse;
}

export interface ScenarioResponse {
  success_probability_delta: number;
  new_probability: number;
  trajectory_delta: TrajectoryPoint[];
}

// Världsmodell (dynamik)
export interface WorldModel {
  f: (x: Record<string, number>, u: Action[], eta: number) => Record<string, number>;
  sigma: (x: Record<string, number>, eta: number) => Record<string, number>;
  // AR(1) parametrar per KPI
  ar_params: Record<string, {
    phi: number; // autoregression coefficient
    beta: Record<string, number>; // action regressors
    intercept: number;
  }>;
}

