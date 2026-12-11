import type { Priority, Status } from "@/types/tasks/task"

export type TaskStatusFilter = "todas" | "pendientes" | "completadas"
export type TaskPriorityFilter = "todas" | Priority
export type TaskSortBy = "default" | "created_at" | "due_date" | "priority"
export type TaskSortDirection = "asc" | "desc"

export type TaskListFilters = {
    status: TaskStatusFilter
    priority: TaskPriorityFilter
    search: string
    sort_by: TaskSortBy
    sort_direction: TaskSortDirection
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
