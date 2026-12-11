import type { Priority, Status, Task } from "@/types/tasks/task"

export type TaskResponse = {
    id: number
    user_id: number
    title: string
    description: string | null
    priority: Priority
    due_date: string | null // formato 'YYYY-MM-DD'
    status: Status
    created_at: string
    updated_at: string
}

// Convierte la respuesta del backend al modelo que usan los componentes
export function toTask(response: TaskResponse): Task {
    return {
        id: response.id,
        title: response.title,
        description: response.description ?? undefined,
        priority: response.priority,
        dueDate: response.due_date ?? undefined,
        status: response.status,
    }
}
