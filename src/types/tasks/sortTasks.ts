
// import type { Priority, Task } from '../types/task'

import type { Priority, Task } from "./task"

const PRIORITY_WEIGHT: Record<Priority, number> = { Alta: 0, Media: 1, Baja: 2 }
const NO_DATE = '9999-12-31'

// Pendientes primero, luego prioridad, luego fecha más cercana (sin fecha al final)
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'Pendiente' ? -1 : 1
    if (a.priority !== b.priority) return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]
    return (a.dueDate ?? NO_DATE).localeCompare(b.dueDate ?? NO_DATE)
  })
}
