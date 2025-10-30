// API route för policyoptimering
import { NextRequest, NextResponse } from "next/server";
import { PolicyOptimizationRequest, PolicyOptimizationResponse } from "@/types";
import { PolicyOptimizer } from "@/lib/policy-optimizer";
import { SimpleWorldModel } from "@/lib/world-model";

const worldModel = new SimpleWorldModel();
const optimizer = new PolicyOptimizer(worldModel);

export async function POST(request: NextRequest) {
  try {
    const body: PolicyOptimizationRequest = await request.json();
    
    // Validera
    if (!body.current_state || !body.constraints || !body.actions_catalog) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Optimera policy
    const startTime = Date.now();
    const result: PolicyOptimizationResponse = optimizer.optimize(body);
    const duration = Date.now() - startTime;

    return NextResponse.json({
      ...result,
      computation_time_ms: duration,
    });
  } catch (error) {
    console.error("Policy optimization error:", error);
    return NextResponse.json(
      { error: "Failed to optimize policy", details: String(error) },
      { status: 500 }
    );
  }
}

