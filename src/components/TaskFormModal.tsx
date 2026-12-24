import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X, Loader2 } from 'lucide-react';
import type { Task, TaskInput, Priority } from '@/lib/types';
import { PRIORITIES, validateTaskForm } from '@/lib/validation';

interface TaskFormModalProps {
  open: boolean;
  task: Task | null;
  busy: boolean;
  onClose: () => void;
  onSubmit: (input: TaskInput) => void;
}

export default function TaskFormModal({ open, task, busy, onClose, onSubmit }: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [errors, setErrors] = useState<Partial<Record<keyof TaskInput, string>>>({});

  useEffect(() => {
    if (open) {
      setTitle(task?.title ?? '');
      setDescription(task?.description ?? '');
      setDueDate(task?.due_date ?? '');
      setPriority(task?.priority ?? 'medium');
      setErrors({});
    }
  }, [open, task]);

  if (!open) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validateTaskForm(title, description, dueDate, priority);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmit({ title: title.trim(), description, due_date: dueDate, priority });
  }

  const inputClass = (invalid: boolean) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm text-green-950 bg-white placeholder:text-green-600/50 focus:outline-none focus:ring-2 focus:ring-green-600 transition ${
      invalid ? 'border-red-300 focus:ring-red-500' : 'border-green-200 focus:border-green-600'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-green-950/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-green-100 p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 id="task-form-title" className="text-lg font-semibold text-green-950">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="text-green-400 hover:text-green-700 rounded p-1 focus:outline-none focus:ring-2 focus:ring-green-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="task-title" className="block text-sm font-medium text-green-900 mb-1.5">
              Title <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              maxLength={121}
              className={inputClass(!!errors.title)}
              aria-invalid={!!errors.title}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-700" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className="mb-4">
            <label htmlFor="task-description" className="block text-sm font-medium text-green-900 mb-1.5">
              Description
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details (optional)"
              rows={3}
              maxLength={1001}
              className={inputClass(!!errors.description) + ' resize-y'}
              aria-invalid={!!errors.description}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-700" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label htmlFor="task-due" className="block text-sm font-medium text-green-900 mb-1.5">
                Due date
              </label>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputClass(!!errors.due_date)}
                aria-invalid={!!errors.due_date}
              />
              {errors.due_date && (
                <p className="mt-1 text-sm text-red-700" role="alert">
                  {errors.due_date}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="task-priority" className="block text-sm font-medium text-green-900 mb-1.5">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className={inputClass(false) + ' appearance-none'}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-lg border border-green-200 px-4 py-2 text-sm font-medium text-green-800 hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600 disabled:opacity-60 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-60 transition"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
