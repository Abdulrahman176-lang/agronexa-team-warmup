import { useMemo } from 'react';
import type { TaskActivity } from '@/lib/types';
import { CheckCircle2, Pencil, Plus, RotateCcw, Trash2, History, Loader2 } from 'lucide-react';

const ACTION_META: Record<
  TaskActivity['action'],
  { label: string; icon: typeof Plus; classes: string }
> = {
  created: { label: 'Created', icon: Plus, classes: 'bg-green-100 text-green-700' },
  updated: { label: 'Updated', icon: Pencil, classes: 'bg-amber-100 text-amber-700' },
  completed: { label: 'Completed', icon: CheckCircle2, classes: 'bg-green-700 text-white' },
  reopened: { label: 'Reopened', icon: RotateCcw, classes: 'bg-green-100 text-green-800' },
  deleted: { label: 'Deleted', icon: Trash2, classes: 'bg-red-100 text-red-600' },
};

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function ActivityFeed({ activity, loading }: { activity: TaskActivity[]; loading: boolean }) {
  return (
    <section aria-label="Recent activity" className="bg-white rounded-xl border border-green-100 p-4 sm:p-5 shadow-sm mb-6">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-4 h-4 text-green-700" />
        <h3 className="text-sm font-semibold text-green-950">Recent Activity</h3>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6 text-green-700" role="status" aria-live="polite">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      ) : activity.length === 0 ? (
        <p className="text-sm text-green-700/80 py-4 text-center">
          No activity yet. Actions on your tasks will appear here.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {activity.slice(0, 8).map((item) => {
            const meta = ACTION_META[item.action];
            const Icon = meta.icon;
            return (
              <li key={item.id} className="flex items-center gap-3 text-sm">
                <span className={`flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${meta.classes}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="text-green-950 flex-1 min-w-0">
                  <span className="font-medium">{meta.label}</span>{' '}
                  <span className="text-green-800/80 break-words">{item.task_title}</span>
                </span>
                <span className="text-xs text-green-600/70 shrink-0">{timeAgo(item.created_at)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
