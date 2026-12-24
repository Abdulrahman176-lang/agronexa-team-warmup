import { useEffect, useState } from 'react';
import type { Task, TaskInput, StatusFilter } from '@/lib/types';
import { supabase } from '@/lib/supabase';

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
        setError('Could not load your tasks. Please try refreshing the page.');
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
    const { error: err } = await supabase.from('tasks').insert({
      title: input.title.trim(),
      description: input.description.trim() || null,
      due_date: input.due_date || null,
      priority: input.priority,
    });
    return err ? 'Could not create the task. Please try again.' : null;
  }

  async function updateTask(id: string, input: TaskInput): Promise<string | null> {
    const { error: err } = await supabase
      .from('tasks')
      .update({
        title: input.title.trim(),
        description: input.description.trim() || null,
        due_date: input.due_date || null,
        priority: input.priority,
      })
      .eq('id', id);
    return err ? 'Could not save your changes. Please try again.' : null;
  }

  async function setTaskStatus(id: string, status: 'open' | 'completed'): Promise<string | null> {
    const { error: err } = await supabase
      .from('tasks')
      .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
      .eq('id', id);
    return err ? 'Could not update the task status. Please try again.' : null;
  }

  async function deleteTask(id: string): Promise<string | null> {
    const { error: err } = await supabase.from('tasks').delete().eq('id', id);
    return err ? 'Could not delete the task. Please try again.' : null;
  }

  return { tasks, loading, error, createTask, updateTask, setTaskStatus, deleteTask };
}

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
