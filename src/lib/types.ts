export type Priority = 'low' | 'medium' | 'high';
export type Status = 'open' | 'completed';
export type StatusFilter = 'all' | 'open' | 'completed';
export type SortKey = 'newest' | 'oldest' | 'due' | 'priority';


export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: Priority;
  status: Status;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type ActivityAction = 'created' | 'updated' | 'completed' | 'reopened' | 'deleted';

export interface TaskActivity {
  id: string;
  user_id: string;
  task_id: string | null;
  task_title: string;
  action: ActivityAction;
  created_at: string;
}

export interface TaskInput {
  title: string;
  description: string;
  due_date: string;
  priority: Priority;
}

export interface DashboardStats {
  total: number;
  open: number;
  completed: number;
  progress: number;
  overdue: number;
  dueToday: number;
}
