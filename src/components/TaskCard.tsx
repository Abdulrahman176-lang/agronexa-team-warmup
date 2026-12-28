import { Calendar, Clock, Grip, Pencil, Trash2, RotateCcw, CheckCircle2, Circle, AlertTriangle, CalendarClock } from 'lucide-react';
import type { Task, Priority, Status } from '@/lib/types';
import { isOverdue, isDueToday } from '@/lib/tasks';

const priorityStyles: Record<Priority, string> = {
  low: 'bg-green-50 text-green-700 border-green-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-red-50 text-red-700 border-red-200',
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + 'T00:00:00');
  return Math.round((due.getTime() - today.getTime()) / 86400000);
}

export default function TaskCard({
  task,
  busy,
  onToggle,
  onEdit,
  onDelete,
}: {
  task: Task;
  busy: boolean;
  onToggle: (id: string, next: Status) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  const overdue = isOverdue(task);
  const dueToday = isDueToday(task);
  const dueSoon = !overdue && !dueToday && task.due_date && task.status === 'open' && daysUntil(task.due_date) <= 3 && daysUntil(task.due_date) >= 0;
  const completed = task.status === 'completed';

  return (
    <div
      className={`group bg-white rounded-xl border p-4 sm:p-5 shadow-sm transition-all hover:shadow-md ${
        completed ? 'border-green-100 bg-green-50/40' : overdue ? 'border-red-200' : 'border-green-100'
      } ${busy ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => onToggle(task.id, completed ? 'open' : 'completed')}
          aria-label={completed ? `Reopen task: ${task.title}` : `Mark task complete: ${task.title}`}
          className="mt-0.5 text-green-600 hover:text-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 rounded-full disabled:opacity-50 transition"
        >
          {completed ? <CheckCircle2 className="w-6 h-6 text-green-600" /> : <Circle className="w-6 h-6" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${priorityStyles[task.priority]}`}
            >
              <Grip className="w-3 h-3 mr-1" />
              {task.priority}
            </span>
            {completed ? (
              <span className="inline-flex items-center rounded-full border border-green-200 bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
                Completed
              </span>
            ) : overdue ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                <AlertTriangle className="w-3 h-3" />
                Overdue
              </span>
            ) : dueToday ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                <CalendarClock className="w-3 h-3" />
                Due Today
              </span>
            ) : dueSoon ? (
              <span className="inline-flex items-center rounded-full border border-green-200 bg-white px-2 py-0.5 text-xs font-medium text-green-700">
                Due Soon
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-green-200 bg-white px-2 py-0.5 text-xs font-medium text-green-700">
                Open
              </span>
            )}
          </div>

          <h3 className={`text-base font-semibold break-words ${completed ? 'text-green-700 line-through' : 'text-green-950'}`}>
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-1 text-sm text-green-800/80 whitespace-pre-line break-words">{task.description}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-green-700/80">
            {task.due_date && (
              <span className={`inline-flex items-center gap-1 ${overdue ? 'text-red-600 font-medium' : dueToday ? 'text-amber-700 font-medium' : ''}`}>
                <Calendar className="w-3.5 h-3.5" />
                Due {formatDate(task.due_date)}
                {overdue && ' (overdue)'}
                {dueToday && ' (today)'}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Created {new Date(task.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            disabled={busy}
            aria-label={`Edit task: ${task.title}`}
            className="rounded-lg p-2 text-green-600 hover:bg-green-50 hover:text-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 disabled:opacity-50 transition"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            disabled={busy}
            aria-label={`Delete task: ${task.title}`}
            className="rounded-lg p-2 text-green-600 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-600 disabled:opacity-50 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {completed && (
        <div className="mt-3 pl-9">
          <button
            type="button"
            disabled={busy}
            onClick={() => onToggle(task.id, 'open')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-green-200 bg-white px-3 py-1.5 text-xs font-medium text-green-800 hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600 disabled:opacity-50 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reopen Task
          </button>
        </div>
      )}
    </div>
  );
}
