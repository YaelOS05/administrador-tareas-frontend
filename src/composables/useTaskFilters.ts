import { computed, ref } from "vue";
import type {
    TaskListFilters,
    TaskPriorityFilter,
    TaskSortBy,
    TaskSortDirection,
    TaskStatusFilter,
} from "@/types/request/taskRequest";

/**
 * Mantiene los filtros del formulario y prepara la consulta enviada al API.
 */
export type StatusFilter = TaskStatusFilter;
export type PriorityFilter = TaskPriorityFilter;

export function useTaskFilters() {
    const status = ref<TaskStatusFilter>("todas");
    const priority = ref<TaskPriorityFilter>("todas");
    const search = ref("");
    const sortBy = ref<TaskSortBy>("default");
    const sortDirection = ref<TaskSortDirection>("asc");

    const filters = computed<TaskListFilters>(() => ({
        status: status.value,
        priority: priority.value,
        search: search.value.trim(),
        sort_by: sortBy.value,
        sort_direction: sortDirection.value,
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

    return {
        status,
        priority,
        search,
        sortBy,
        sortDirection,
        filters,
        activeCount,
        hasActiveFilters,
        clearFilters,
    };
}
