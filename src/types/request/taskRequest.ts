import type { Priority, Status } from "@/types/tasks/task"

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
