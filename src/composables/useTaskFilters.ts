import { computed, ref } from "vue";
import type { TaskListFilters, TaskPriorityFilter, TaskStatusFilter } from "@/types/request/taskRequest";

/**
 * Mantiene los filtros del formulario y prepara la consulta enviada al API.
 */
export type StatusFilter = TaskStatusFilter;
export type PriorityFilter = TaskPriorityFilter;

export function useTaskFilters() {
    const status = ref<TaskStatusFilter>("todas");
    const priority = ref<TaskPriorityFilter>("todas");
    const search = ref("");

    const filters = computed<TaskListFilters>(() => ({
        status: status.value,
        priority: priority.value,
        search: search.value.trim(),
    }));

    const activeCount = computed(
        () =>
            Number(status.value !== "todas") +
            Number(priority.value !== "todas") +
            Number(filters.value.search !== ""),
    );
    const hasActiveFilters = computed(() => activeCount.value > 0);

    function clearFilters(): void {
        status.value = "todas";
        priority.value = "todas";
        search.value = "";
    }

    return { status, priority, search, filters, activeCount, hasActiveFilters, clearFilters };
}
