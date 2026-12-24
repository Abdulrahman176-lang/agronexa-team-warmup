export type Priority = 'low' | 'medium' | 'high';
export type Status = 'open' | 'completed';
export type StatusFilter = 'all' | 'open' | 'completed';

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
}
