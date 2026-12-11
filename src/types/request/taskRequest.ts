import type { Priority, Status } from "@/types/tasks/task"

export type TaskStatusFilter = "todas" | "pendientes" | "completadas"
export type TaskPriorityFilter = "todas" | Priority

export type TaskListFilters = {
    status: TaskStatusFilter
    priority: TaskPriorityFilter
    search: string
}

// POST /tasks
export type CreateTaskRequest = {
    title: string
    description?: string | null
    priority: Priority
    due_date?: string | null // formato 'YYYY-MM-DD', no anterior a hoy
    status: Status
}

// PUT/PATCH /tasks/{id}: se envían solo los campos que cambian
export type UpdateTaskRequest = Partial<CreateTaskRequest>
