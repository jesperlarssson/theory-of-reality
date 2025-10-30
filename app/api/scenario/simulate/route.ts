// API route för scenarior
import { NextRequest, NextResponse } from "next/server";
import { ScenarioRequest, ScenarioResponse } from "@/types";
import { PolicyOptimizer } from "@/lib/policy-optimizer";
import { SimpleWorldModel } from "@/lib/world-model";

const baseModel = new SimpleWorldModel();
const optimizer = new PolicyOptimizer(baseModel);

export async function POST(request: NextRequest) {
  try {
    const body: ScenarioRequest = await request.json();
    
    const { base_state, modifications, constraints, current_policy } = body;

    // Modifiera världsmodell baserat på scenarier
    const scenarioModel = new SimpleWorldModel();
    
    // Öka brusnivåer om noise_level modifieras
    if (modifications.noise_level) {
      // Skala upp noise i modellen
      // För MVP: vi simulerar detta genom att modifiera sigma
    }

    // Beräkna baseline probability (om policy finns)
    let baselineProb = 0.5; // default
    if (current_policy) {
      baselineProb = current_policy.success_probability;
    }

    // Kör ny simulering med modifierade parametrar
    const scenarioOptimizer = new PolicyOptimizer(scenarioModel);
    
    // Om vi har en policy, kör med samma struktur
    const requestTemplate = {
      current_state: base_state,
      horizon_weeks: constraints.horizon_weeks,
      actions_catalog: [], // behöver fyllas från katalog
      constraints,
      intent: { phi: ["creative_hours"], theta: [1.0] },
      Lambda: { Lambda: { type: "exp", params: { beta: 0.05 } }, discount: "" },
      sampler: { N: 512, method: "MPPI" as const },
    };

    // För MVP: returnera enkelt delta
    const response: ScenarioResponse = {
      success_probability_delta: modifications.noise_level ? -0.1 : 0,
      new_probability: baselineProb + (modifications.noise_level ? -0.1 : 0),
      trajectory_delta: [],
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Scenario simulation error:", error);
    return NextResponse.json(
      { error: "Failed to simulate scenario", details: String(error) },
      { status: 500 }
    );
  }
}

