// MPPI/CEM policyoptimering
import { Action, GoalConstraint, GoalManifold, LambdaConfig, IntentConfig, PolicyOptimizationRequest, PolicyOptimizationResponse, StateSnapshot, TrajectoryPoint, WorldModel } from "@/types";
import { SimpleWorldModel } from "./world-model";

export class PolicyOptimizer {
  private model: WorldModel;
  private kappa: number = 0.1; // temperatur för softmax

  constructor(model: WorldModel) {
    this.model = model;
  }

  // Beräkna action cost S[x,u]
  private computeActionCost(
    trajectory: TrajectoryPoint[],
    actions: Action[][],
    goals: GoalManifold,
    Lambda: LambdaConfig,
    intent: IntentConfig,
    x0: StateSnapshot
  ): number {
    const T = trajectory.length;
    let totalCost = 0;

    for (let t = 0; t < T; t++) {
      const eta = t / T; // normaliserad tid [0,1]
      const x = trajectory[t].x;
      const u = actions[t] || [];

      // Lambda-viktning: gamma(eta) = exp(-beta * integral(Lambda))
      const lambdaValue = this.computeLambda(Lambda, eta);
      const gamma = Math.exp(-Lambda.Lambda.params.beta * eta * lambdaValue);

      // Kontrollkostnad: ||sigma^{-1}(dx - f)||^2
      const dx = t > 0 ? this.computeDelta(x, trajectory[t - 1].x) : {};
      const f = this.model.f(t > 0 ? trajectory[t - 1].x : x0.x, u, eta);
      const sigma = this.model.sigma(x, eta);

      let controlCost = 0;
      for (const kpiId of Object.keys(x)) {
        const dxVal = dx[kpiId] || 0;
        const fVal = f[kpiId] || 0;
        const sigmaVal = sigma[kpiId] || 1;
        const residual = (dxVal - fVal) / sigmaVal;
        controlCost += 0.5 * residual * residual;
      }

      // Potentiell kostnad V(x, eta)
      let potentialCost = 0;
      for (const constraint of goals.constraints) {
        const value = x[constraint.kpi] || 0;
        const target = constraint.value;
        let violation = 0;

        if (constraint.op === ">=" && value < target) {
          violation = target - value;
        } else if (constraint.op === "<=" && value > target) {
          violation = value - target;
        } else if (constraint.op === "==") {
          violation = Math.abs(value - target);
        }

        if (violation > 0) {
          // Penalty ökar med avstånd från mål
          potentialCost += violation * violation * (1 - eta); // mindre straff närmare slutet
        }
      }

      // Intentions-/meningsterm: -<theta, phi(x)>
      let intentReward = 0;
      for (let i = 0; i < intent.phi.length; i++) {
        const feature = intent.phi[i];
        const weight = intent.theta[i] || 0;
        const featureValue = this.computeFeature(feature, x);
        intentReward += weight * featureValue;
      }

      totalCost += gamma * (controlCost + potentialCost - intentReward);
    }

    // Terminal cost: extra straff om mål inte nås
    const finalState = trajectory[trajectory.length - 1].x;
    for (const constraint of goals.constraints) {
      const value = finalState[constraint.kpi] || 0;
      const target = constraint.value;

      if (constraint.op === ">=" && value < target - constraint.tolerance) {
        totalCost += 100 * (target - value) * (target - value);
      } else if (constraint.op === "<=" && value > target + constraint.tolerance) {
        totalCost += 100 * (value - target) * (value - target);
      } else if (constraint.op === "==" && Math.abs(value - target) > constraint.tolerance) {
        totalCost += 100 * (value - target) * (value - target);
      }
    }

    return totalCost;
  }

  private computeDelta(x1: Record<string, number>, x0: Record<string, number>): Record<string, number> {
    const delta: Record<string, number> = {};
    for (const kpiId of Object.keys(x1)) {
      delta[kpiId] = x1[kpiId] - (x0[kpiId] || 0);
    }
    return delta;
  }

  private computeLambda(Lambda: LambdaConfig, eta: number): number {
    if (Lambda.Lambda.type === "constant") {
      return Lambda.Lambda.params.value || 1.0;
    } else if (Lambda.Lambda.type === "exp") {
      return Math.exp(Lambda.Lambda.params.beta * eta);
    } else if (Lambda.Lambda.type === "linear") {
      return 1 + Lambda.Lambda.params.slope * eta;
    }
    return 1.0;
  }

  private computeFeature(featureName: string, x: Record<string, number>): number {
    // Enkla features
    if (featureName === "creative_hours") {
      return x.focus_hours || 0;
    } else if (featureName === "quality") {
      // Placeholder: kvalitet baserad på stress (lägre stress = högre kvalitet)
      return 1 - (x.stress || 0);
    } else if (featureName === "flow") {
      // Placeholder: flow när fokus är högt och stress låg
      return (x.focus_hours || 0) * (1 - (x.stress || 0));
    }
    return x[featureName] || 0;
  }

  // Simulera en väg under given policy
  private simulatePath(
    x0: StateSnapshot,
    weeklyActions: Action[][],
    T: number
  ): TrajectoryPoint[] {
    const trajectory: TrajectoryPoint[] = [];
    let currentX = { ...x0.x };

    for (let week = 0; week < T; week++) {
      const actions = weeklyActions[week] || [];
      const eta = week / T;

      // Beräkna drift
      const f = this.model.f(currentX, actions, eta);
      const sigma = this.model.sigma(currentX, eta);

      // Uppdatera tillstånd med brus
      const nextX: Record<string, number> = {};
      for (const kpiId of Object.keys(currentX)) {
        const drift = f[kpiId] || 0;
        const noise = sigma[kpiId] || 0;
        // Euler-Maruyama: x_{t+1} = x_t + f*dt + sigma*N(0,dt)
        const dt = 1.0; // 1 vecka
        const noiseSample = noise * Math.sqrt(dt) * (Math.random() - 0.5) * 2 * Math.sqrt(3); // approximativ uniform
        nextX[kpiId] = currentX[kpiId] + drift * dt + noiseSample;
      }

      trajectory.push({
        week: week + 1,
        x: { ...nextX },
      });

      currentX = nextX;
    }

    return trajectory;
  }

  // MPPI optimization
  optimize(request: PolicyOptimizationRequest): PolicyOptimizationResponse {
    const { current_state, horizon_weeks, actions_catalog, constraints, intent, Lambda, sampler } = request;
    const T = horizon_weeks;
    const N = sampler.N || 2048;

    // Initialisera policy distribution (enkel: uniform över actions)
    type Policy = Action[][];
    let policyMean: Policy = Array(T).fill(null).map(() => []);

    // MPPI iterations
    for (let iteration = 0; iteration < 8; iteration++) {
      const samples: Policy[] = [];
      const costs: number[] = [];

      // Sampla policies
      for (let n = 0; n < N; n++) {
        const sample: Policy = [];
        for (let week = 0; week < T; week++) {
          const weekActions: Action[] = [];
          // Sampla 3-7 actions per vecka (variabel)
          const numActions = 3 + Math.floor(Math.random() * 5);
          for (let i = 0; i < numActions; i++) {
            const action = actions_catalog[Math.floor(Math.random() * actions_catalog.length)];
            weekActions.push(action);
          }
          sample.push(weekActions);
        }
        samples.push(sample);
      }

      // Simulera och beräkna kostnader
      for (const sample of samples) {
        const trajectory = this.simulatePath(current_state, sample, T);
        const cost = this.computeActionCost(trajectory, sample, constraints, Lambda, intent, current_state);
        costs.push(cost);
      }

      // Beräkna vikter (softmax)
      const minCost = Math.min(...costs);
      const weights = costs.map(c => Math.exp(-(c - minCost) / this.kappa));
      const sumWeights = weights.reduce((a, b) => a + b, 0);
      const normalizedWeights = weights.map(w => w / sumWeights);

      // Uppdatera policy mean (viktade moment)
      policyMean = Array(T).fill(null).map(() => []);
      for (let i = 0; i < samples.length; i++) {
        const weight = normalizedWeights[i];
        for (let week = 0; week < T; week++) {
          // Aggregera actions per vecka (enkel: ta vanligaste)
          // I produktion: använd mixture eller sampling
          policyMean[week].push(...samples[i][week]);
        }
      }

      // Förbättring: välj mest frekventa actions per vecka
      for (let week = 0; week < T; week++) {
        const actionCounts = new Map<string, number>();
        for (const sample of samples) {
          for (const action of sample[week]) {
            actionCounts.set(action.id, (actionCounts.get(action.id) || 0) + 1);
          }
        }
        const sortedActions = Array.from(actionCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5); // Top 5 mest frekventa
        policyMean[week] = sortedActions.map(([id]) => {
          const action = actions_catalog.find(a => a.id === id);
          return action!;
        }).filter(Boolean);
      }
    }

    // Generera most likely trajectory
    const mostLikelyTrajectory = this.simulatePath(current_state, policyMean, T);
    // Beräkna confidence bands genom fler simuleringar
    const trajectories: TrajectoryPoint[][] = [];
    for (let i = 0; i < 100; i++) {
      trajectories.push(this.simulatePath(current_state, policyMean, T));
    }

    // Beräkna percentiler
    const percentileTrajectory: TrajectoryPoint[] = mostLikelyTrajectory.map((_, weekIdx) => {
      const weekValues: Record<string, number[]> = {};
      for (const traj of trajectories) {
        for (const kpiId of Object.keys(traj[weekIdx].x)) {
          if (!weekValues[kpiId]) weekValues[kpiId] = [];
          weekValues[kpiId].push(traj[weekIdx].x[kpiId]);
        }
      }

      const bands: Record<string, { p10: number; p50: number; p90: number }> = {};
      for (const kpiId of Object.keys(weekValues)) {
        const sorted = weekValues[kpiId].sort((a, b) => a - b);
        bands[kpiId] = {
          p10: sorted[Math.floor(sorted.length * 0.1)],
          p50: sorted[Math.floor(sorted.length * 0.5)],
          p90: sorted[Math.floor(sorted.length * 0.9)],
        };
      }

      return {
        ...mostLikelyTrajectory[weekIdx],
        confidence_bands: {
          p10: Object.fromEntries(Object.entries(bands).map(([k, v]) => [k, v.p10])),
          p50: Object.fromEntries(Object.entries(bands).map(([k, v]) => [k, v.p50])),
          p90: Object.fromEntries(Object.entries(bands).map(([k, v]) => [k, v.p90])),
        },
      };
    });

    // Beräkna success probability
    const successCount = trajectories.filter(traj => {
      const finalState = traj[traj.length - 1].x;
      return constraints.constraints.every(constraint => {
        const value = finalState[constraint.kpi] || 0;
        const target = constraint.value;
        if (constraint.op === ">=") return value >= target - constraint.tolerance;
        if (constraint.op === "<=") return value <= target + constraint.tolerance;
        if (constraint.op === "==") return Math.abs(value - target) <= constraint.tolerance;
        return true;
      });
    }).length;

    const successProbability = successCount / trajectories.length;

    // Sensitivity analysis (elasticity)
    const sensitivity = constraints.constraints.map(constraint => {
      const perturbedState = { ...current_state, x: { ...current_state.x } };
      perturbedState.x[constraint.kpi] = (perturbedState.x[constraint.kpi] || 0) + 1;
      const perturbedTraj = this.simulatePath(perturbedState, policyMean, T);
      const perturbedCost = this.computeActionCost(perturbedTraj, policyMean, constraints, Lambda, intent, perturbedState);
      const baseCost = this.computeActionCost(mostLikelyTrajectory, policyMean, constraints, Lambda, intent, current_state);
      const elasticity = (perturbedCost - baseCost) / baseCost;
      return { kpi: constraint.kpi, elasticity: Math.abs(elasticity) };
    });

    // Format weekly plan
    const weeklyPlan = policyMean.map((actions, week) => {
      const actionCounts = new Map<string, number>();
      for (const action of actions) {
        actionCounts.set(action.id, (actionCounts.get(action.id) || 0) + 1);
      }
      return {
        week: week + 1,
        actions: Array.from(actionCounts.entries()).map(([action_id, frequency]) => ({
          action_id,
          frequency,
        })),
      };
    });

    return {
      weekly_plan: weeklyPlan,
      most_likely_trajectory: percentileTrajectory,
      success_probability: successProbability,
      sensitivity,
    };
  }
}

