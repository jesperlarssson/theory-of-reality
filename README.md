# Guided Reality - Multiblock Control

Ett webbaserat verktyg som hjälper användare att definiera visioner, modellera tillstånd, och optimera vägval (policy) för att maximera sannolikheten att nå önskade framtidsprojektioner.

## Teoretisk Grund

Systemet använder en formalism baserad på:
- **Stokastisk dynamik**: Tillstånd x(η) modelleras som stokastiska processer
- **Path-integral/Schrödinger-bridge-kontroll**: Policyoptimering via sampling och väg-viktning
- **Tids-skalningsfaktor Λ(η)**: Vikter framtidsnytta med diskontering γ(η) = exp(-β∫Λ)

### Dynamik

Tillståndet x(η) följer en SDE:
```
ẋ = f(x,u,η) + σ(x,η)ξ
```

där:
- **x**: Tillstånd (KPI:er + latenta faktorer)
- **u**: Kontroller (handlingar)
- **f**: Driftfunktion (AR(1) + regressorer)
- **σ**: Brusfunktion
- **ξ**: Vit brus

### Kostnadsfunktion

Action cost som minimeras:
```
S[x,u] = ∫[0,T] ½||σ⁻¹(ẋ-f)||² + V(x,η) - ⟨θ,φ(x,η)⟩ dη
```

där:
- Första termen: Kontrollkostnad (avvikelse från fri drift)
- V(x,η): Mjuka constraints/straff för att missa mål
- ⟨θ,φ⟩: Intentions-/meningsterm (features som ska förstärkas)

## Funktioner

### 1. Dashboard
- **Probability to Hit Goals**: Visar sannolikhet att nå alla mål
- **Most Likely Trajectory**: Grafer med 10/50/90-percentiler för varje KPI
- **This Week's Control Plan**: Veckovisa rekommenderade actions
- **Risk Monitor**: Tornado-diagram visar känslighet per KPI

### 2. Vision Builder
Definiera målhorisont och constraints som utgör målmångfaldet (M*).

### 3. Actions Composer
Komponera veckoplan med drag-and-drop (under utveckling).

### 4. Intentions & Lambda Control
- **Intentions**: Välj features (φ) och vikter (θ) för menings-/välmåendometrik
- **Lambda Control**: Justera tids-skalning (Λ) för att vikta framtidsnytta

## API Endpoints

### POST /api/state/ingest
Inmatar ett tillståndssnapshot för historik och världsmodelluppdatering.

```json
{
  "ts": "2025-10-30",
  "x": {"vo2max": 46.2, "focus_hours": 18, ...},
  "cov": {"vo2max": 2.0, "focus_hours": 5.0, ...}
}
```

### POST /api/policy/optimize
Optimerar policy med MPPI/CEM.

Request:
```json
{
  "current_state": {...},
  "horizon_weeks": 16,
  "actions_catalog": [...],
  "constraints": {...},
  "intent": {"phi": [...], "theta": [...]},
  "Lambda": {...},
  "sampler": {"N": 512, "method": "MPPI"}
}
```

Response:
```json
{
  "weekly_plan": [...],
  "most_likely_trajectory": [...],
  "success_probability": 0.73,
  "sensitivity": [...]
}
```

### POST /api/scenario/simulate
Kör what-if-analys med modifierade parametrar.

## Installation

```bash
npm install
npm run dev
```

Öppna [http://localhost:3000](http://localhost:3000).

## Användning

1. **Sätt nuvarande tillstånd**: Dashboard initialiserar med default-värden, men du kan uppdatera via `/api/state/ingest`.

2. **Definiera mål**: Gå till Vision Builder och lägg till constraints (t.ex. "VO₂max >= 50").

3. **Konfigurera Intentions & Lambda**: Justera vilka features som ska betonas och hur framtiden ska diskonteras.

4. **Optimera Policy**: Klicka på "Optimera Policy" på Dashboard. Systemet kör MPPI-optimering och returnerar en veckoplan.

5. **Följ planen**: Exportera veckoplan till kalender (iCal-export kommer snart).

6. **Uppdatera tillstånd**: Varje vecka, ingest nytt tillstånd för att uppdatera världsmodellen och reoptimera.

## Datastrukturer

### KPI
```typescript
{
  id: "vo2max",
  name: "VO₂max",
  unit: "ml/kg/min",
  source: ["manual", "HealthKit", "Strava"],
  bounds: {min: 0, max: 90},
  noise_prior: {sigma: 1.5},
  category: "health"
}
```

### Action
```typescript
{
  id: "training_block",
  name: "Träningspass (90 min)",
  delta_model: {vo2max: 0.3, stress: -0.05},
  costs: {focus_hours: -1.5},
  noise: {sigma: {vo2max: 0.1}},
  duration_minutes: 90,
  category: "health"
}
```

### Goal Manifold
```typescript
{
  horizon_weeks: 16,
  constraints: [
    {kpi: "vo2max", op: ">=", value: 50, tolerance: 0.8},
    {kpi: "pilots_live", op: ">=", value: 2, tolerance: 0.2}
  ],
  weighting: "gaussian"
}
```

## Algoritmer

### Världsmodell
- AR(1) process per KPI med regressorer för actions
- Bayesiansk uppdatering (för MVP: enkel linjär regression)

### Policyoptimering (MPPI)
1. Sampla N policies från proposal-distribution
2. Simulera vägar via världsmodell
3. Beräkna kostnad S för varje väg
4. Vikta: w ∝ exp(-S/κ)
5. Uppdatera policy-distribution med vikter
6. Upprepa 8 iterationer
7. Returnera optimal policy + most likely trajectory

### MPC (Model Predictive Control)
- Kör policy 1 vecka
- Ingest utfall
- Uppdatera världsmodell
- Reoptimera

## Roadmap

- [ ] Full Bayesiansk uppdatering av världsmodell (Kalman filter)
- [ ] Schrödinger Bridge implementation
- [ ] Drag-and-drop Actions Composer
- [ ] iCal export/import
- [ ] HealthKit/Strava integration
- [ ] Scenario sliders med real-time visualisering
- [ ] Postgres databas (nu: in-memory)
- [ ] Kryptering i vila/transport
- [ ] Coach-view/delning

## Antaganden & Transparens

Systemet är transparent om:
- Världsmodellens parametrar (AR coefficients, noise levels)
- Policyoptimeringens antaganden (kappa, N samples)
- Känslighetsanalys visar vilka KPI:er som påverkar mest

Alla antaganden visas i UI för användarens översyn.

## Licens

MIT
