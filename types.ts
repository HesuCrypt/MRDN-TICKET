export enum Priority {
  PRIORITY = 'Priority',
  NORMAL = 'Normal Task',
  LESS_PRIO = 'Less Prio',
  FUTURE = 'Future Task',
  FOR_V2 = 'For V2'
}

export enum TaskStatus {
  TODO = 'Todo',
  IN_PROGRESS = 'In Progress',
  DONE = 'Done'
}

export interface Comment {
  id: string;
  text: string;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  created_at: string;
  updated_at?: string;
  comments?: Comment[];
}

export type TaskFilter = 'ALL' | Priority;

export interface SortOption {
  field: 'created_at' | 'priority' | 'status';
  direction: 'asc' | 'desc';
}