import { reactive, ref } from "vue";
import api from "@/api";
import { handleApiError } from "@/api/HandleApiError";
import { toTask } from "@/types/response/taskResponse";
import type { CreateTaskRequest } from "@/types/request/taskRequest";
import type { Priority, Status, Task } from "@/types/tasks/task";
import { hasErrors, maxLength, notBefore, required, toFieldErrors, validateForm } from "@/utils/validators";

export type TaskForm = {
    title: string;
    description: string;
    priority: Priority;
    due_date: string;
    status: Status;
};

type TaskFormErrors = Partial<Record<keyof TaskForm, string>>;

// Fecha de hoy en formato 'YYYY-MM-DD' (zona horaria local)
export function todayIso(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const emptyForm = (): TaskForm => ({
    title: "",
    description: "",
    priority: "Media",
    due_date: "",
    status: "Pendiente",
});

// Formulario para crear o editar una tarea
export function useTaskForm() {
    const form = reactive<TaskForm>(emptyForm());
    const errors = ref<TaskFormErrors>({});
    const generalError = ref<string | null>(null);
    const saving = ref(false);
    const loadingTask = ref(false);
    const editingId = ref<number | null>(null);

    function reset(): void {
        Object.assign(form, emptyForm());
        errors.value = {};
        generalError.value = null;
        editingId.value = null;
    }

    // Trae la tarea del backend (GET /tasks/{id}) para editar la versión más reciente
    async function loadForEdit(id: number): Promise<void> {
        reset();
        editingId.value = id;
        loadingTask.value = true;
        try {
            const task = toTask(await api.tasks.find(id));
            Object.assign(form, {
                title: task.title,
                description: task.description ?? "",
                priority: task.priority,
                due_date: task.dueDate ?? "",
                status: task.status,
            });
        } catch (err) {
            generalError.value = handleApiError(err).message;
        } finally {
            loadingTask.value = false;
        }
    }

    function rules() {
        return {
            title: [required("El título es obligatorio."), maxLength(255, "El título admite máximo 255 caracteres.")],
            description: [maxLength(255, "La descripción admite máximo 255 caracteres.")],
            // Al crear, el backend no acepta fechas pasadas
            due_date: editingId.value ? [] : [notBefore(todayIso(), "La fecha de entrega no puede ser anterior a hoy.")],
        };
    }

    // Devuelve la tarea guardada, o null si hubo errores
    async function submit(): Promise<Task | null> {
        generalError.value = null;
        errors.value = validateForm(form, rules());
        if (hasErrors(errors.value)) return null;

        const request: CreateTaskRequest = {
            title: form.title.trim(),
            description: form.description.trim() || null,
            priority: form.priority,
            due_date: form.due_date || null,
            status: form.status,
        };

        saving.value = true;
        try {
            const response = editingId.value
                ? await api.tasks.update(editingId.value, request)
                : await api.tasks.create(request);
            return toTask(response);
        } catch (err) {
            const apiError = handleApiError(err);
            errors.value = toFieldErrors<TaskForm>(apiError);
            if (!hasErrors(errors.value)) generalError.value = apiError.message;
            return null;
        } finally {
            saving.value = false;
        }
    }

    return { form, errors, generalError, saving, loadingTask, editingId, reset, loadForEdit, submit };
}
