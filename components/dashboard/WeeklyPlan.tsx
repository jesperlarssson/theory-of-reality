// Weekly Plan komponent
"use client";

import { PolicyOptimizationResponse } from "@/types";

interface WeeklyPlanProps {
  plan: PolicyOptimizationResponse["weekly_plan"] | undefined;
  loading: boolean;
}

export function WeeklyPlan({ plan, loading }: WeeklyPlanProps) {
  if (loading) {
    return (
      <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
        <p className="text-zinc-600 dark:text-zinc-400">Optimering pågår...</p>
      </div>
    );
  }

  if (!plan || plan.length === 0) {
    return (
      <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
          This Week's Control Plan
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          Ingen plan genererad än. Optimera policy för att se veckoplan.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        This Week's Control Plan
      </h2>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {plan.slice(0, 4).map((weekPlan) => (
          <div
            key={weekPlan.week}
            className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"
          >
            <h3 className="font-medium text-zinc-900 dark:text-zinc-50 mb-2">
              Vecka {weekPlan.week}
            </h3>
            <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
              {weekPlan.actions.map((action) => (
                <li key={action.action_id}>
                  • {action.action_id.replace(/_/g, " ")}: {action.frequency}x
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <button className="mt-4 w-full px-4 py-2 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-50">
        Exportera till iCal
      </button>
    </div>
  );
}

