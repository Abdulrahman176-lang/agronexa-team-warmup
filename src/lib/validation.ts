import type { Priority, TaskInput } from './types';

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required.';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.trim())) return 'Please enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Z]/.test(password)) return 'Password must include at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must include at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must include at least one number.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must include at least one special character.';
  return null;
}

export function validateName(name: string): string | null {
  if (!name.trim()) return 'Name is required.';
  if (name.trim().length < 2) return 'Name must be at least 2 characters long.';
  return null;
}

export function validateTaskForm(title: string, description: string, dueDate: string, priority: string): Partial<Record<keyof TaskInput, string>> {
  const errors: Partial<Record<keyof TaskInput, string>> = {};
  if (!title.trim()) errors.title = 'Task title is required.';
  else if (title.trim().length > 120) errors.title = 'Task title must be 120 characters or fewer.';
  if (description.length > 1000) errors.description = 'Description must be 1000 characters or fewer.';
  if (dueDate) {
    const d = new Date(dueDate + 'T00:00:00');
    if (Number.isNaN(d.getTime())) errors.due_date = 'Please enter a valid due date.';
  }
  if (!['low', 'medium', 'high'].includes(priority)) errors.priority = 'Please choose a valid priority.';
  return errors;
}

export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
