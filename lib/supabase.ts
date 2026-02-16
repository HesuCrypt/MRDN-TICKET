import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Task, Priority, TaskStatus } from '../types';

// Helper to safely access environment variables in various environments (Vite, CRA, etc.)
const getEnv = (key: string, viteKey?: string): string | undefined => {
  // Check import.meta.env (Vite)
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (viteKey && import.meta.env[viteKey]) return import.meta.env[viteKey];
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
  }

  // Check process.env (Create React App / Webpack)
  if (typeof process !== 'undefined' && process.env) {
    if (process.env[key]) return process.env[key];
  }

  return undefined;
};

const supabaseUrl = getEnv('REACT_APP_SUPABASE_URL', 'VITE_SUPABASE_URL');
const supabaseKey = getEnv('REACT_APP_SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY');

const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const supabase: SupabaseClient | null = (supabaseUrl && supabaseKey && isValidUrl(supabaseUrl))
  ? createClient(supabaseUrl, supabaseKey)
  : null;

// --- Mock Data / Local Storage Fallback for Demo ---
const LOCAL_STORAGE_KEY = 'monotask_v2_data';

const getLocalTasks = (): Task[] => {
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
};

const setLocalTasks = (tasks: Task[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(tasks));
};

// --- Service Layer ---

export const taskService = {
  async getTasks(): Promise<Task[]> {
    if (supabase) {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        // We sort by created_at descending by default in DB fetch
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase fetch error:', error);
        throw error;
      }
      return data as Task[];
    } else {
      console.log('Using LocalStorage fallback');
      return getLocalTasks();
    }
  },

  async createTask(task: Omit<Task, 'id' | 'created_at'>): Promise<Task> {
    if (supabase) {
      // Allow Supabase to handle ID and created_at generation
      const { data, error } = await supabase
        .from('tasks')
        .insert([{
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          comments: task.comments || []
        }])
        .select()
        .single();

      if (error) {
        console.error('Supabase create error:', error);
        throw error;
      }
      return data as Task;
    } else {
      // Fallback implementation
      const newTask: Task = {
        ...task,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        comments: []
      };

      const tasks = getLocalTasks();
      const updated = [newTask, ...tasks];
      setLocalTasks(updated);
      return newTask;
    }
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    if (supabase) {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Supabase update error:', error);
        throw error;
      }
      return data as Task;
    } else {
      const tasks = getLocalTasks();
      const index = tasks.findIndex(t => t.id === id);
      if (index === -1) throw new Error('Task not found');

      const updatedTask = { ...tasks[index], ...updates };
      tasks[index] = updatedTask;
      setLocalTasks(tasks);
      return updatedTask;
    }
  },

  async deleteTask(id: string): Promise<void> {
    if (supabase) {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Supabase delete error:', error);
        throw error;
      }
    } else {
      const tasks = getLocalTasks();
      const filtered = tasks.filter(t => t.id !== id);
      setLocalTasks(filtered);
    }
  }
};
