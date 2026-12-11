import type { Priority, Status, Task } from "@/types/tasks/task"
import type { TaskStatusFilter } from "@/types/request/taskRequest"

export type TaskListMeta = {
    status_counts: Record<TaskStatusFilter, number>
    summary: {
        total_count: number
        pending_count: number
        high_priority_pending_count: number
        completed_count: number
    }
}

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
