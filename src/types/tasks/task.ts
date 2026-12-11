export type Priority = 'Baja' | 'Media' | 'Alta'
export type Status = 'Pendiente' | 'Completada'

export interface Task {
  id: number
  title: string
  description?: string
  priority: Priority
  dueDate?: string // formato 'YYYY-MM-DD'
  status: Status
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  Baja: 'Baja',
  Media: 'Media',
  Alta: 'Alta',
}

export function isValidTitle(title: string): boolean {
  return title.trim() !== ''
}