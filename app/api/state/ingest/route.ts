// API route för state ingestion
import { NextRequest, NextResponse } from "next/server";
import { StateSnapshot } from "@/types";
import { SimpleWorldModel } from "@/lib/world-model";

// Enkel in-memory storage för MVP (ersätt med Postgres senare)
let stateHistory: StateSnapshot[] = [];
let worldModel = new SimpleWorldModel();

export async function POST(request: NextRequest) {
  try {
    const body: StateSnapshot = await request.json();
    
    // Validera
    if (!body.ts || !body.x || !body.cov) {
      return NextResponse.json(
        { error: "Invalid state snapshot format" },
        { status: 400 }
      );
    }

    // Lägg till i historik
    stateHistory.push(body);
    
    // Uppdatera världsmodell (async, för MVP gör vi inget just nu)
    // worldModel.updateParams(stateHistory);

    return NextResponse.json({
      success: true,
      message: "State ingested successfully",
      history_length: stateHistory.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to ingest state", details: String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    history: stateHistory,
    count: stateHistory.length,
  });
}

