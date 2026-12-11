<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ConfirmDialog from '@/components/feedback/ConfirmDialog.vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import TaskFormModal from '@/components/tasks/TaskFormModal.vue'
import TaskFilters from '@/components/tasks/TaskFilters.vue'
import TaskList from '@/components/tasks/TaskList.vue'
import { useSession } from '@/composables/useSession'
import { useTaskFilters } from '@/composables/useTaskFilters'
import { useTasks } from '@/composables/useTasks'
import { useToast } from '@/composables/useToast'
import type { Task } from '@/types/tasks/task'

const { user, loadUser } = useSession()
const toast = useToast()
const { tasks, meta, loading, loadError, busyIds, loadTasks, upsert, toggleStatus, deleteTask } =
  useTasks()

const {
  status: statusFilter,
  priority: priorityFilter,
  search,
  sortBy,
  sortDirection,
  filters,
  activeCount,
  hasActiveFilters,
  clearFilters,
} = useTaskFilters()

const visibleTasks = tasks
const statusCounts = computed(() => meta.value.status_counts)

let filterTimeout: ReturnType<typeof setTimeout> | undefined

watch(filters, () => {
  if (filterTimeout) clearTimeout(filterTimeout)
  filterTimeout = setTimeout(() => {
    void loadTasks(filters.value)
  }, 250)
})

// Modal de crear / editar
const showForm = ref(false)
const editingId = ref<number | null>(null)

// Confirmación de eliminar
const showConfirm = ref(false)
const deletingTask = ref<Task | null>(null)
const deleting = ref(false)

const firstName = computed(() => user.value?.name.trim().split(/\s+/)[0] ?? '')

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
})

const overdueCount = computed(() => meta.value.summary.overdue_count)
const progress = computed(() =>
  meta.value.summary.total_count
    ? Math.round((meta.value.summary.completed_count / meta.value.summary.total_count) * 100)
    : 0,
)

function openCreate() {
  editingId.value = null
  showForm.value = true
}

function openEdit(id: number) {
  editingId.value = id
  showForm.value = true
}

async function onSaved(task: Task, mode: 'create' | 'edit') {
  upsert(task)
  if (mode === 'create') toast.success('¡Tarea creada!', task.title)
  else toast.success('Cambios guardados', task.title)
  await loadTasks(filters.value)
}

function askDelete(id: number) {
  deletingTask.value = tasks.value.find((t) => t.id === id) ?? null
  showConfirm.value = deletingTask.value !== null
}

async function confirmDelete() {
  if (!deletingTask.value) return
  deleting.value = true
  const ok = await deleteTask(deletingTask.value.id)
  deleting.value = false
  if (ok) {
    showConfirm.value = false
    await loadTasks(filters.value)
  }
}

async function handleToggleStatus(id: number) {
  await toggleStatus(id)
  await loadTasks(filters.value)
}

function loadCurrentTasks() {
  return loadTasks(filters.value)
}

async function refresh() {
  await loadCurrentTasks()
  if (!loadError.value) toast.info('Tablero actualizado')
}

onMounted(() => {
  loadUser().catch(() => {})
  loadCurrentTasks()
})

onBeforeUnmount(() => {
  if (filterTimeout) clearTimeout(filterTimeout)
})
</script>

<template>
  <div class="page">
    <AppNavbar />

    <main class="container page__content">
      <header class="board-header">
        <div>
          <p class="board-header__greeting">{{ greeting }}{{ firstName ? `, ${firstName}` : '' }} 👋</p>
          <h1 class="board-header__title">Tu tablero de tareas</h1>
        </div>

        <button type="button" class="btn btn-primary" @click="openCreate">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
          Nueva tarea
        </button>
      </header>

      <section class="stats" aria-label="Resumen">
        <div class="stat stat--violet">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          </span>
          <div>
            <p class="stat__value">{{ loading ? '–' : meta.summary.total_count }}</p>
            <p class="stat__label">Tareas en total</p>
          </div>
        </div>
        <div class="stat stat--amber">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2" /><path d="M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          </span>
          <div>
            <p class="stat__value">{{ loading ? '–' : meta.summary.pending_count }}</p>
            <p class="stat__label">Pendientes</p>
          </div>
        </div>
        <div class="stat stat--pink">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 8v5M12 16.5h.01M10.3 3.9L2.6 17.5A2 2 0 004.3 20.5h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </span>
          <div>
            <p class="stat__value">{{ loading ? '–' : overdueCount }}</p>
            <p class="stat__label">Tareas vencidas</p>
          </div>
        </div>
        <div class="stat stat--teal">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </span>
          <div style="flex: 1">
            <p class="stat__value">{{ loading ? '–' : `${progress}%` }}</p>
            <p class="stat__label">Completado</p>
            <div class="progress" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
              <div class="progress__bar" :style="{ width: `${progress}%` }"></div>
            </div>
          </div>
        </div>
      </section>

      <div class="board-toolbar">
        <h2 class="board-toolbar__title">Tus tareas</h2>

        <button type="button" class="btn btn-ghost btn-sm" :disabled="loading" @click="refresh">
          <span v-if="loading" class="spinner" aria-hidden="true"></span>
          <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M20 12a8 8 0 11-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          {{ loading ? 'Cargando...' : 'Actualizar' }}
        </button>
      </div>

      <TaskFilters
        v-model:status="statusFilter"
        v-model:priority="priorityFilter"
        v-model:search="search"
        v-model:sort-by="sortBy"
        v-model:sort-direction="sortDirection"
        :status-counts="statusCounts"
        :active-count="activeCount"
        :result-count="visibleTasks.length"
        :total-count="meta.summary.total_count"
        @clear="clearFilters"
      />

      <!-- Cargando -->
      <div v-if="loading && !tasks.length" class="skeleton-grid" aria-busy="true" aria-label="Cargando tareas">
        <div v-for="n in 6" :key="n" class="skeleton"></div>
      </div>

      <!-- Error al cargar -->
      <div v-else-if="loadError" class="empty-state empty-state--error">
        <span class="empty-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 8v5M12 16.5h.01M10.3 3.9L2.6 17.5A2 2 0 004.3 20.5h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
        <p class="empty-state__title">No pudimos cargar tus tareas</p>
        <p class="empty-state__text">{{ loadError }}</p>
        <button type="button" class="btn btn-primary btn-sm" @click="loadCurrentTasks">Reintentar</button>
      </div>

      <!-- Aún no hay tareas -->
      <div v-else-if="!meta.summary.total_count" class="empty-state">
        <span class="empty-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><path d="M9 11l3 3 8-8M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
        <p class="empty-state__title">Aún no tienes tareas</p>
        <p class="empty-state__text">Crea tu primera tarea y empieza a organizar tu día.</p>
        <button type="button" class="btn btn-primary btn-sm" @click="openCreate">Crear mi primera tarea</button>
      </div>

      <!-- Hay tareas, pero ninguna cumple los filtros -->
      <div v-else-if="!visibleTasks.length" class="empty-state">
        <span class="empty-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" /><path d="M20 20l-3.5-3.5M8.5 11h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </span>
        <p class="empty-state__title">Sin resultados</p>
        <p class="empty-state__text">
          <template v-if="search.trim()">No encontramos tareas que coincidan con «{{ search.trim() }}».</template>
          <template v-else>Ninguna tarea cumple con los filtros seleccionados.</template>
        </p>
        <button v-if="hasActiveFilters" type="button" class="btn btn-outline btn-sm" @click="clearFilters">
          Limpiar filtros
        </button>
      </div>


      <TaskList
        v-else
        :tasks="visibleTasks"
        :busy-ids="busyIds"
        @toggle="handleToggleStatus"
        @edit="openEdit"
        @delete="askDelete"
      />
    </main>

    <TaskFormModal v-model:open="showForm" :task-id="editingId" @saved="onSaved" />

    <ConfirmDialog
      v-model:open="showConfirm"
      title="¿Eliminar esta tarea?"
      :message="`«${deletingTask?.title ?? ''}» se eliminará de tu tablero. Esta acción no se puede deshacer.`"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-4);
}

.empty-state--error .empty-state__icon {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}
</style>
