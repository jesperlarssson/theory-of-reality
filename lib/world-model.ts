// Enkel världsmodell: AR(1) + regressorer av actions
import { Action, StateSnapshot, WorldModel } from "@/types";

export class SimpleWorldModel implements WorldModel {
  ar_params: WorldModel["ar_params"];

  constructor(initialParams?: WorldModel["ar_params"]) {
    // Default AR(1) parametrar (förbättras med Bayesiansk uppdatering senare)
    this.ar_params = initialParams || {
      vo2max: { phi: 0.95, beta: { training: 0.8 }, intercept: 2.0 },
      focus_hours: { phi: 0.85, beta: { focus_block: 1.2, outreach_block: -0.5 }, intercept: 10.0 },
      cash: { phi: 0.98, beta: { outreach_block: 5000, budget_control: 2000 }, intercept: -500 },
      stress: { phi: 0.88, beta: { training: -0.05, recovery: -0.08 }, intercept: 0.1 },
      pilots_live: { phi: 0.7, beta: { outreach_block: 0.15 }, intercept: 0.0 },
      collection_launched: { phi: 0.5, beta: { creative_block: 0.08 }, intercept: 0.0 },
    };
  }

  get noise(): Record<string, number> {
    // Default noise levels
    return {
      vo2max: 1.5,
      focus_hours: 2.0,
      cash: 5000,
      stress: 0.1,
      pilots_live: 0.3,
      collection_launched: 0.2,
    };
  }

  // Dynamik: f(x, u, eta)
  f(x: Record<string, number>, u: Action[], eta: number): Record<string, number> {
    const dx: Record<string, number> = {};

    for (const kpiId of Object.keys(x)) {
      const params = this.ar_params[kpiId];
      if (!params) {
        dx[kpiId] = 0; // okänd KPI, ingen förändring
        continue;
      }

      // AR(1) term: phi * x
      let drift = params.phi * x[kpiId] - x[kpiId]; // mean-reversion towards intercept
      drift += params.intercept * (1 - params.phi);

      // Action regressor contributions
      for (const action of u) {
        const actionId = action.id.split("_")[0]; // e.g., "training" från "training_block"
        if (params.beta[actionId]) {
          drift += params.beta[actionId] * action.delta_model[kpiId] || 0;
        }
      }

      dx[kpiId] = drift;
    }

    return dx;
  }

  // Brus: sigma(x, eta)
  sigma(x: Record<string, number>, eta: number): Record<string, number> {
    const sigma_map: Record<string, number> = {};
    for (const kpiId of Object.keys(x)) {
      // Standardavvikelse ökar lite med värde (proportionalt)
      const baseNoise = this.noise[kpiId] || 1.0;
      sigma_map[kpiId] = baseNoise * (1 + 0.1 * Math.abs(x[kpiId]));
    }
    return sigma_map;
  }

  // Uppdatera parametrar från data (Bayesiansk uppdatering enklare version)
  updateParams(history: Array<{ state: StateSnapshot; actions: Action[] }>) {
    // För MVP: enkel linjär regression per KPI
    // TODO: Implementera full Bayesiansk uppdatering med Kalman filter
    for (const kpiId of Object.keys(this.ar_params)) {
      // Placeholder: behåll nuvarande params, uppdatera senare
      // I produktion: kör linjär regression x_t ~ phi*x_{t-1} + beta*u + intercept
    }
  }
}

