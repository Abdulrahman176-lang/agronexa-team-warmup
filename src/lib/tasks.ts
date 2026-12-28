import { useEffect, useState } from 'react';
import type { Task, TaskInput, StatusFilter, Priority, TaskActivity } from '@/lib/types';
import { supabase } from '@/lib/supabase';

type TaskAction = 'created' | 'updated' | 'completed' | 'reopened' | 'deleted';

async function logActivity(userId: string, taskId: string | null, taskTitle: string, action: TaskAction) {
  const { error } = await supabase.from('task_activity').insert({
    user_id: userId,
    task_id: taskId,
    task_title: taskTitle,
    action,
  });
  if (error) {
    // Activity logging is best-effort; never block the task operation itself.
    console.error('Failed to record activity:', error.message);
  }
}

export function useTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function load() {
      const { data, error: err } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId as string)
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (err) {
        setError('Could not load your tasks. Please check your connection and try again.');
        setTasks([]);
      } else {
        setTasks((data ?? []) as Task[]);
      }
      setLoading(false);
    }

    load();

    const channel = supabase
      .channel(`tasks-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${userId}` },
        () => {
          load();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [userId]);

  async function createTask(input: TaskInput): Promise<string | null> {
    const title = input.title.trim();
    const { data, error: err } = await supabase
      .from('tasks')
      .insert({
        title,
        description: input.description.trim() || null,
        due_date: input.due_date || null,
        priority: input.priority,
      })
      .select('id')
      .maybeSingle();
    if (err) return err.code === '23505' ? 'A task with this title already exists.' : 'Could not create the task. Please try again.';
    if (userId && data?.id) await logActivity(userId, data.id, title, 'created');
    return null;
  }

  async function updateTask(id: string, input: TaskInput): Promise<string | null> {
    const title = input.title.trim();
    const { error: err } = await supabase
      .from('tasks')
      .update({
        title,
        description: input.description.trim() || null,
        due_date: input.due_date || null,
        priority: input.priority,
      })
      .eq('id', id);
    if (err) return err.code === '23505' ? 'A task with this title already exists.' : 'Could not save your changes. Please try again.';
    if (userId) await logActivity(userId, id, title, 'updated');
    return null;
  }

  async function setTaskStatus(id: string, status: 'open' | 'completed', title: string): Promise<string | null> {
    const { error: err } = await supabase
      .from('tasks')
      .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
      .eq('id', id);
    if (err) return 'Could not update the task status. Please try again.';
    if (userId) await logActivity(userId, id, title, status === 'completed' ? 'completed' : 'reopened');
    return null;
  }

  async function deleteTask(id: string, title: string): Promise<string | null> {
    const { error: err } = await supabase.from('tasks').delete().eq('id', id);
    if (err) return 'Could not delete the task. Please try again.';
    if (userId) await logActivity(userId, null, title, 'deleted');
    return null;
  }

  return { tasks, loading, error, createTask, updateTask, setTaskStatus, deleteTask };
}

export function useActivity(userId: string | undefined) {
  const [activity, setActivity] = useState<TaskActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setActivity([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    async function load() {
      const { data } = await supabase
        .from('task_activity')
        .select('*')
        .eq('user_id', userId as string)
        .order('created_at', { ascending: false })
        .limit(20);
      if (cancelled) return;
      if (!cancelled) setActivity((data ?? []) as TaskActivity[]);
      if (!cancelled) setLoading(false);
    }

    load();

    const channel = supabase
      .channel(`activity-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'task_activity', filter: `user_id=eq.${userId}` },
        () => {
          load();
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return { activity, loading };
}

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export type SortKey = 'newest' | 'oldest' | 'due' | 'priority';

export function matchesFilters(task: Task, status: StatusFilter, query: string, priority: string): boolean {
  if (status !== 'all' && task.status !== status) return false;
  if (priority !== 'all' && task.priority !== priority) return false;
  const q = query.trim().toLowerCase();
  if (q) {
    const haystack = `${task.title} ${task.description ?? ''}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

export function sortTasks(tasks: Task[], key: SortKey): Task[] {
  const sorted = [...tasks];
  switch (key) {
    case 'oldest':
      return sorted.sort((a, b) => a.created_at.localeCompare(b.created_at));
    case 'due':
      return sorted.sort((a, b) => {
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return a.due_date.localeCompare(b.due_date);
      });
    case 'priority':
      return sorted.sort((a, b) => {
        const p = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        if (p !== 0) return p;
        if (a.due_date && b.due_date) return a.due_date.localeCompare(b.due_date);
        if (a.due_date) return -1;
        if (b.due_date) return 1;
        return 0;
      });
    case 'newest':
    default:
      return sorted.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
}

export function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === 'completed') return false;
  const today = new Date();
  const due = new Date(task.due_date + 'T23:59:59');
  return due < today;
}

export function isDueToday(task: Task): boolean {
  if (!task.due_date || task.status === 'completed') return false;
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return task.due_date === todayStr;
}

export function exportTasksCsv(tasks: Task[]): void {
  function csvCell(value: string | null): string {
    const v = value ?? '';
    return `"${v.replace(/"/g, '""')}"`;
  }
  const header = 'Title,Description,Status,Priority,Due Date,Created At,Completed At';
  const rows = tasks.map((t) =>
    [t.title, t.description, t.status, t.priority, t.due_date ?? '', t.created_at, t.completed_at ?? '']
      .map(csvCell)
      .join(',')
  );
  const blob = new Blob([`${header}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `agronexa-tasks-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
