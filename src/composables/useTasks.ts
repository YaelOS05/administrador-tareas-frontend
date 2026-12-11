import { computed, ref } from "vue";
import api from "@/api";
import { handleApiError } from "@/api/HandleApiError";
import { toTask } from "@/types/response/taskResponse";
import type { Task } from "@/types/tasks/task";
import { useToast } from "./useToast";

// Lista de tareas del tablero y las acciones sobre ella (cargar, completar, eliminar)
export function useTasks() {
    const toast = useToast();

    const tasks = ref<Task[]>([]);
    const loading = ref(false);
    const loadError = ref<string | null>(null);
    // Tareas con una petición en curso (para deshabilitar su tarjeta)
    const busyIds = ref<number[]>([]);

    const pending = computed(() => tasks.value.filter((t) => t.status === "Pendiente"));
    const done = computed(() => tasks.value.filter((t) => t.status === "Completada"));

    const isBusy = (id: number) => busyIds.value.includes(id);
    const setBusy = (id: number, busy: boolean) => {
        busyIds.value = busy ? [...busyIds.value, id] : busyIds.value.filter((x) => x !== id);
    };

    async function loadTasks(): Promise<void> {
        loading.value = true;
        loadError.value = null;
        try {
            tasks.value = (await api.tasks.getAll()).map(toTask);
        } catch (err) {
            loadError.value = handleApiError(err).message;
        } finally {
            loading.value = false;
        }
    }

    // Agrega la tarea nueva o reemplaza la editada
    function upsert(task: Task): void {
        const index = tasks.value.findIndex((t) => t.id === task.id);
        if (index === -1) tasks.value.unshift(task);
        else tasks.value.splice(index, 1, task);
    }

    // Cambio optimista: se ve al instante y se revierte si el backend falla
    async function toggleStatus(id: number): Promise<void> {
        const task = tasks.value.find((t) => t.id === id);
        if (!task || isBusy(id)) return;

        const previous = task.status;
        const next = previous === "Completada" ? "Pendiente" : "Completada";
        task.status = next;
        setBusy(id, true);
        try {
            upsert(toTask(await api.tasks.update(id, { status: next })));
            if (next === "Completada") toast.success("¡Tarea completada! 🎉", task.title);
            else toast.info("Tarea marcada como pendiente", task.title);
        } catch (err) {
            task.status = previous;
            toast.error("No se pudo actualizar la tarea", handleApiError(err).message);
        } finally {
            setBusy(id, false);
        }
    }

    async function deleteTask(id: number): Promise<boolean> {
        const task = tasks.value.find((t) => t.id === id);
        if (!task) return false;

        setBusy(id, true);
        try {
            await api.tasks.delete(id);
            tasks.value = tasks.value.filter((t) => t.id !== id);
            toast.success("Tarea eliminada", task.title);
            return true;
        } catch (err) {
            toast.error("No se pudo eliminar la tarea", handleApiError(err).message);
            return false;
        } finally {
            setBusy(id, false);
        }
    }

    return { tasks, pending, done, loading, loadError, busyIds, loadTasks, upsert, toggleStatus, deleteTask };
}
