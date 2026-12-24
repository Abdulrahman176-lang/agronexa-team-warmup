import type { Task, DashboardStats, StatusFilter, Priority } from '@/lib/types';
import type { TaskInput } from '@/lib/types';
import { useTasks, matchesFilters } from '@/lib/tasks';
import { useAuth } from '@/context/AuthContext';
import TaskCard from '@/components/TaskCard';
import TaskFormModal from '@/components/TaskFormModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useEffect, useMemo, useState } from 'react';
import {
  ListChecks,
  Circle,
  CheckCircle2,
  TrendingUp,
  Plus,
  Search,
  Sprout,
  LogOut,
  Inbox,
  Loader2,
  AlertCircle,
} from 'lucide-react';

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent: string }) {
  return (
    <div className="bg-white rounded-xl border border-green-100 p-4 sm:p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${accent}`}>{icon}</div>
        <div>
          <p className="text-xs font-medium text-green-700/80 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-green-950">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const { tasks, loading, error, createTask, updateTask, setTaskStatus, deleteTask } = useTasks(user?.id);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [savingTask, setSavingTask] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [signingOut, setSigningOut] = useState(false);

  const userName = (user?.user_metadata?.full_name as string | undefined) ?? user?.email?.split('@')[0] ?? 'there';

  const stats: DashboardStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    return {
      total,
      open: total - completed,
      completed,
      progress: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  }, [tasks]);

  const visibleTasks = useMemo(
    () => tasks.filter((t) => matchesFilters(t, statusFilter, search, priorityFilter)),
    [tasks, statusFilter, search, priorityFilter]
  );

  useEffect(() => {
    if (actionError) {
      const timer = setTimeout(() => setActionError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [actionError]);

  async function handleToggle(id: string, next: 'open' | 'completed') {
    const err = await withBusyPromise(id, () => setTaskStatus(id, next));
    if (err) setActionError(err);
  }

  function withBusyPromise(id: string, fn: () => Promise<string | null>): Promise<string | null> {
    return (async () => {
      setBusyIds((prev) => new Set(prev).add(id));
      const err = await fn();
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      return err;
    })();
  }

  function openCreate() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleSubmitForm(input: TaskInput) {
    setSavingTask(true);
    setActionError(null);
    const err = editingTask ? await updateTask(editingTask.id, input) : await createTask(input);
    setSavingTask(false);
    if (err) {
      setActionError(err);
    } else {
      setModalOpen(false);
      setEditingTask(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeletingTask(true);
    const err = await deleteTask(deleteTarget.id);
    setDeletingTask(false);
    setDeleteTarget(null);
    if (err) setActionError(err);
  }

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
  }

  const filterTabs: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: stats.total },
    { value: 'open', label: 'Open', count: stats.open },
    { value: 'completed', label: 'Completed', count: stats.completed },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100">
      <header className="bg-green-800 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-green-700 shrink-0">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-lg leading-tight truncate">AgroNexa Task Manager</p>
              <p className="text-xs text-green-200">Welcome back, {userName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-green-600 px-3 py-2 text-sm font-medium text-green-100 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-green-800 disabled:opacity-60 transition shrink-0"
          >
            {signingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <section aria-label="Dashboard statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatCard icon={<ListChecks className="w-5 h-5 text-green-700" />} label="Total Tasks" value={stats.total} accent="bg-green-100" />
          <StatCard icon={<Circle className="w-5 h-5 text-amber-600" />} label="Open Tasks" value={stats.open} accent="bg-amber-100" />
          <StatCard
            icon={<CheckCircle2 className="w-5 h-5 text-green-700" />}
            label="Completed"
            value={stats.completed}
            accent="bg-green-200"
          />
          <StatCard icon={<TrendingUp className="w-5 h-5 text-white" />} label="Progress" value={`${stats.progress}%`} accent="bg-green-700" />
        </section>

        <section aria-label="Progress" className="mb-6 bg-white rounded-xl border border-green-100 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-green-900">Overall Progress</p>
            <p className="text-sm font-bold text-green-700">{stats.progress}%</p>
          </div>
          <div className="h-2.5 rounded-full bg-green-100 overflow-hidden" role="progressbar" aria-valuenow={stats.progress} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-600 to-green-500 transition-all duration-500"
              style={{ width: `${stats.progress}%` }}
            />
          </div>
        </section>

        <section aria-label="Task list">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold text-green-950">Your Tasks</h2>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks by title or description..."
                aria-label="Search tasks"
                className="w-full rounded-lg border border-green-200 bg-white pl-9 pr-3 py-2.5 text-sm text-green-950 placeholder:text-green-600/50 focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-green-600 transition"
              />
            </div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
              aria-label="Filter by priority"
              className="rounded-lg border border-green-200 bg-white px-3 py-2.5 text-sm text-green-900 focus:outline-none focus:ring-2 focus:ring-green-600 transition"
            >
              <option value="all">All priorities</option>
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
          </div>

          <div className="flex gap-2 mb-5 rounded-lg bg-green-50 p-1 w-full sm:w-auto sm:inline-flex" role="tablist" aria-label="Filter tasks by status">
            {filterTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`flex-1 sm:flex-none rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                  statusFilter === tab.value ? 'bg-green-700 text-white shadow' : 'text-green-800 hover:bg-green-100'
                }`}
              >
                {tab.label}
                <span className={`ml-1.5 text-xs ${statusFilter === tab.value ? 'text-green-200' : 'text-green-600'}`}>({tab.count})</span>
              </button>
            ))}
          </div>

          {(error || actionError) && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2" role="alert">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error ?? actionError}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-green-700" role="status" aria-live="polite">
              <Loader2 className="w-8 h-8 animate-spin mb-3" />
              <p className="text-sm font-medium">Loading your tasks...</p>
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-xl border border-dashed border-green-200">
              <Inbox className="w-12 h-12 text-green-300 mb-3" />
              {tasks.length === 0 ? (
                <>
                  <p className="text-base font-semibold text-green-900 mb-1">No tasks yet</p>
                  <p className="text-sm text-green-700 mb-4">Create your first task to start tracking your work.</p>
                  <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-600 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Create Your First Task
                  </button>
                </>
              ) : (
                <>
                  <p className="text-base font-semibold text-green-900 mb-1">No tasks match your filters</p>
                  <p className="text-sm text-green-700">Try changing the search term or filters.</p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  busy={busyIds.has(task.id)}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <TaskFormModal
        open={modalOpen}
        task={editingTask}
        busy={savingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this task?"
        message={`"${deleteTarget?.title ?? ''}" will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete Task"
        busy={deletingTask}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
