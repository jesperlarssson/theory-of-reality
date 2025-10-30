// Trajectory Chart komponent
"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrajectoryPoint } from "@/types";
import { KPI } from "@/types";

interface TrajectoryChartProps {
  trajectory: TrajectoryPoint[];
  kpis: KPI[];
}

export function TrajectoryChart({ trajectory, kpis }: TrajectoryChartProps) {
  // Välj första 3-4 KPI:er att visa
  const displayKPIs = kpis.slice(0, 4);

  const chartData = trajectory.map((point) => {
    const data: Record<string, number | string> = { week: point.week };
    for (const kpi of displayKPIs) {
      data[kpi.name] = point.x[kpi.id] ?? 0;
      if (point.confidence_bands) {
        data[`${kpi.name}_p10`] = point.confidence_bands.p10[kpi.id] ?? 0;
        data[`${kpi.name}_p90`] = point.confidence_bands.p90[kpi.id] ?? 0;
      }
    }
    return data;
  });

  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Most Likely Trajectory (10/50/90%)
      </h2>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
          <XAxis dataKey="week" stroke="#71717a" />
          <YAxis stroke="#71717a" />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #e4e4e7",
              borderRadius: "8px",
            }}
          />
          <Legend />
          {displayKPIs.map((kpi, idx) => (
            <>
              <Line
                key={`${kpi.id}_p10`}
                type="monotone"
                dataKey={`${kpi.name}_p10`}
                stroke={colors[idx]}
                strokeDasharray="2 2"
                strokeOpacity={0.3}
                dot={false}
                name={`${kpi.name} (10%)`}
              />
              <Line
                key={kpi.id}
                type="monotone"
                dataKey={kpi.name}
                stroke={colors[idx]}
                strokeWidth={2}
                dot={false}
                name={`${kpi.name} (50%)`}
              />
              <Line
                key={`${kpi.id}_p90`}
                type="monotone"
                dataKey={`${kpi.name}_p90`}
                stroke={colors[idx]}
                strokeDasharray="2 2"
                strokeOpacity={0.3}
                dot={false}
                name={`${kpi.name} (90%)`}
              />
            </>
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

