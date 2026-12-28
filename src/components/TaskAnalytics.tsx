import { useMemo } from 'react';
import type { Task, Priority, DashboardStats } from '@/lib/types';
import { isOverdue, isDueToday } from '@/lib/tasks';
import { BarChart3 } from 'lucide-react';

interface TaskAnalyticsProps {
  tasks: Task[];
  stats: DashboardStats;
}

const PRIORITY_LABELS: Record<Priority, string> = { low: 'Low', medium: 'Medium', high: 'High' };
const PRIORITY_BARS: Record<Priority, string> = {
  low: 'bg-green-500',
  medium: 'bg-amber-500',
  high: 'bg-red-500',
};

export default function TaskAnalytics({ tasks, stats }: TaskAnalyticsProps) {
  const byPriority = useMemo(() => {
    const counts: Record<Priority, number> = { low: 0, medium: 0, high: 0 };
    for (const t of tasks) counts[t.priority] += 1;
    return counts;
  }, [tasks]);

  const byDay = useMemo(() => {
    const days: { label: string; created: number; completed: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      const created = tasks.filter((t) => t.created_at.slice(0, 10) === key).length;
      const completed = tasks.filter((t) => t.completed_at && t.completed_at.slice(0, 10) === key).length;
      days.push({ label, created, completed });
    }
    return days;
  }, [tasks]);

  const maxDay = Math.max(1, ...byDay.map((d) => Math.max(d.created, d.completed)));
  const maxPriority = Math.max(1, ...Object.values(byPriority));

  return (
    <section aria-label="Task analytics" className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-white rounded-xl border border-green-100 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-green-700" />
          <h3 className="text-sm font-semibold text-green-950">Last 7 Days</h3>
        </div>
        <div className="flex items-end justify-between gap-2 h-36" role="img" aria-label={`Bar chart of tasks created and completed over the last 7 days. ${stats.completed} tasks completed in total.`}>
          {byDay.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1 flex-1 h-full justify-end">
              <div className="flex items-end justify-center gap-1 w-full h-full">
                <div
                  className="w-3 sm:w-4 rounded-t bg-green-300 transition-all duration-500"
                  style={{ height: `${(d.created / maxDay) * 100}%` }}
                  title={`${d.created} created`}
                />
                <div
                  className="w-3 sm:w-4 rounded-t bg-green-700 transition-all duration-500"
                  style={{ height: `${(d.completed / maxDay) * 100}%` }}
                  title={`${d.completed} completed`}
                />
              </div>
              <span className="text-[10px] text-green-700/80 font-medium">{d.label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-4 mt-3 text-xs text-green-800">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-green-300" /> Created
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-green-700" /> Completed
          </span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-green-100 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-green-700" />
          <h3 className="text-sm font-semibold text-green-950">By Priority</h3>
        </div>
        <div className="space-y-3">
          {(Object.keys(byPriority) as Priority[]).map((p) => (
            <div key={p} className="flex items-center gap-3">
              <span className="w-14 text-xs font-medium text-green-900 shrink-0">{PRIORITY_LABELS[p]}</span>
              <div className="flex-1 h-3 rounded-full bg-green-50 overflow-hidden">
                <div
                  className={`h-full rounded-full ${PRIORITY_BARS[p]} transition-all duration-500`}
                  style={{ width: `${(byPriority[p] / maxPriority) * 100}%` }}
                />
              </div>
              <span className="w-6 text-right text-xs font-bold text-green-950 shrink-0">{byPriority[p]}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-3 border-t border-green-100 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span className="text-red-700 font-medium">{stats.overdue} overdue</span>
          <span className="text-amber-700 font-medium">{stats.dueToday} due today</span>
        </div>
      </div>
    </section>
  );
}
