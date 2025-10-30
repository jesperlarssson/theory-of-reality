// Demo-data och initial setup
import { Action, KPI, StateSnapshot } from "@/types";

export const defaultKPIs: KPI[] = [
  {
    id: "vo2max",
    name: "VO₂max",
    unit: "ml/kg/min",
    source: ["manual", "HealthKit", "Strava"],
    bounds: { min: 0, max: 90 },
    noise_prior: { sigma: 1.5 },
    category: "health",
  },
  {
    id: "focus_hours",
    name: "Fokus-timmar",
    unit: "h/vecka",
    source: ["manual", "calendar"],
    bounds: { min: 0, max: 50 },
    noise_prior: { sigma: 2.0 },
    category: "creative",
  },
  {
    id: "cash",
    name: "Kassa",
    unit: "SEK",
    source: ["manual", "finance"],
    bounds: { min: 0, max: 1000000 },
    noise_prior: { sigma: 5000 },
    category: "economy",
  },
  {
    id: "stress",
    name: "Stress",
    unit: "0-1",
    source: ["manual"],
    bounds: { min: 0, max: 1 },
    noise_prior: { sigma: 0.1 },
    category: "health",
  },
  {
    id: "pilots_live",
    name: "Pilotkunder live",
    unit: "st",
    source: ["manual"],
    bounds: { min: 0, max: 10 },
    noise_prior: { sigma: 0.3 },
    category: "economy",
  },
  {
    id: "collection_launched",
    name: "Kollektion lanserad",
    unit: "0/1",
    source: ["manual"],
    bounds: { min: 0, max: 1 },
    noise_prior: { sigma: 0.2 },
    category: "creative",
  },
];

export const defaultActions: Action[] = [
  {
    id: "training_block",
    name: "Träningspass (90 min)",
    delta_model: { vo2max: 0.3, stress: -0.05 },
    costs: { focus_hours: -1.5 },
    noise: { sigma: { vo2max: 0.1, stress: 0.02 } },
    duration_minutes: 90,
    category: "health",
  },
  {
    id: "focus_block",
    name: "Fokusblock (120 min)",
    delta_model: { focus_hours: 2.0 },
    costs: { stress: 0.03 },
    noise: { sigma: { focus_hours: 0.3 } },
    duration_minutes: 120,
    category: "creative",
  },
  {
    id: "outreach_block",
    name: "Outreach block (90 min)",
    delta_model: { focus_hours: 1.5, pilots_live: 0.1, cash: 2000 },
    costs: { stress: 0.05 },
    noise: { sigma: { focus_hours: 0.3, pilots_live: 0.1, cash: 500 } },
    duration_minutes: 90,
    category: "economy",
  },
  {
    id: "creative_block",
    name: "Skapandepass (180 min)",
    delta_model: { focus_hours: 3.0, collection_launched: 0.02 },
    costs: { stress: 0.04 },
    noise: { sigma: { focus_hours: 0.5, collection_launched: 0.01 } },
    duration_minutes: 180,
    category: "creative",
  },
  {
    id: "recovery_block",
    name: "Återhämtning (120 min)",
    delta_model: { stress: -0.08 },
    costs: {},
    noise: { sigma: { stress: 0.02 } },
    duration_minutes: 120,
    category: "recovery",
  },
];

export const defaultState: StateSnapshot = {
  ts: new Date().toISOString(),
  x: {
    vo2max: 46.2,
    focus_hours: 18,
    cash: 120000,
    stress: 0.32,
    pilots_live: 0,
    collection_launched: 0,
  },
  cov: {
    vo2max: 2.0,
    focus_hours: 5.0,
    cash: 8000,
    stress: 0.1,
    pilots_live: 0.2,
    collection_launched: 0.1,
  },
};

