import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
}

export interface ColumnConfig {
  name: string;
  status: TaskStatus;
}

export const COLUMNS: ColumnConfig[] = [
  { name: 'To Do', status: 'todo' },
  { name: 'In Progress', status: 'in-progress' },
  { name: 'Done', status: 'done' },
];

export const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Design mockups', description: 'Create wireframes for the new landing page', priority: 'high', status: 'todo' },
  { id: '2', title: 'Setup CI/CD', description: 'Configure GitHub Actions pipeline', priority: 'medium', status: 'todo' },
  { id: '3', title: 'API integration', description: 'Connect frontend to REST endpoints', priority: 'high', status: 'in-progress' },
  { id: '4', title: 'Write unit tests', description: 'Add test coverage for auth module', priority: 'low', status: 'in-progress' },
  { id: '5', title: 'Update docs', description: 'Refresh README with setup instructions', priority: 'low', status: 'done' },
];

@Injectable({ providedIn: 'root' })
export class KanbanService {
  private tasksSubject = new BehaviorSubject<Task[]>(INITIAL_TASKS);
  tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasksSubject.value.filter(t => t.status === status);
  }

  addTask(task: Omit<Task, 'id'>): void {
    if (!task.title || !task.title.trim()) {
      return;
    }
    const newTask: Task = { ...task, id: Date.now().toString() };
    this.tasksSubject.next([...this.tasksSubject.value, newTask]);
  }

  updateTask(task: Task): void {
    const tasks = this.tasksSubject.value.map(t => t.id === task.id ? { ...task } : t);
    this.tasksSubject.next(tasks);
  }

  moveTask(taskId: string, targetStatus: TaskStatus): void {
    const task = this.tasksSubject.value.find(t => t.id === taskId);
    if (!task || task.status === targetStatus) {
      return;
    }
    const tasks = this.tasksSubject.value.map(t =>
      t.id === taskId ? { ...t, status: targetStatus } : t
    );
    this.tasksSubject.next(tasks);
  }

  reorderTask(taskId: string, direction: 'up' | 'down'): void {
    const tasks = [...this.tasksSubject.value];
    const task = tasks.find(t => t.id === taskId);
    if (!task) {
      return;
    }

    const columnTasks = tasks.filter(t => t.status === task.status);
    const indexInColumn = columnTasks.findIndex(t => t.id === taskId);

    if (direction === 'up' && indexInColumn === 0) {
      return;
    }
    if (direction === 'down' && indexInColumn === columnTasks.length - 1) {
      return;
    }

    const swapTarget = direction === 'up'
      ? columnTasks[indexInColumn - 1]
      : columnTasks[indexInColumn + 1];

    const globalIndex = tasks.findIndex(t => t.id === taskId);
    const swapGlobalIndex = tasks.findIndex(t => t.id === swapTarget.id);

    [tasks[globalIndex], tasks[swapGlobalIndex]] = [tasks[swapGlobalIndex], tasks[globalIndex]];

    this.tasksSubject.next(tasks);
  }
}
