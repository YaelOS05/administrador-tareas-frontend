<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import api from '@/api'
import { handleApiError } from '@/api/HandleApiError'
import AlertMessage from '@/components/form/AlertMessage.vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import CreateTaskModal from '@/components/tasks/CreateTaskModal.vue'
import TaskList from '@/components/tasks/TaskList.vue'
import { useSession } from '@/composables/useSession'
import { toTask } from '@/types/response/taskResponse'
import type { Task } from '@/types/tasks/task'

type Filter = 'todas' | 'pendientes' | 'completadas'

const { user, loadUser } = useSession()

const tasks = ref<Task[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const filter = ref<Filter>('todas')
const showCreate = ref(false)

const firstName = computed(() => user.value?.name.trim().split(/\s+/)[0] ?? '')

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
})

const pending = computed(() => tasks.value.filter((t) => t.status === 'Pendiente'))
const done = computed(() => tasks.value.filter((t) => t.status === 'Completada'))
const highPriority = computed(() => pending.value.filter((t) => t.priority === 'Alta').length)
const progress = computed(() =>
  tasks.value.length ? Math.round((done.value.length / tasks.value.length) * 100) : 0,
)

const filters = computed<{ key: Filter; label: string; count: number }[]>(() => [
  { key: 'todas', label: 'Todas', count: tasks.value.length },
  { key: 'pendientes', label: 'Pendientes', count: pending.value.length },
  { key: 'completadas', label: 'Completadas', count: done.value.length },
])

const visibleTasks = computed(() => {
  if (filter.value === 'pendientes') return pending.value
  if (filter.value === 'completadas') return done.value
  return tasks.value
})

async function loadTasks() {
  loading.value = true
  error.value = null
  try {
    tasks.value = (await api.tasks.getAll()).map(toTask)
  } catch (err) {
    error.value = handleApiError(err).message
  } finally {
    loading.value = false
  }
}

// Cambio optimista: se actualiza la vista y, si falla el backend, se revierte
async function toggleStatus(id: number) {
  const task = tasks.value.find((t) => t.id === id)
  if (!task) return
  const previous = task.status
  task.status = previous === 'Completada' ? 'Pendiente' : 'Completada'
  try {
    await api.tasks.update(id, { status: task.status })
  } catch (err) {
    task.status = previous
    error.value = handleApiError(err).message
  }
}

onMounted(() => {
  loadUser().catch(() => {})
  loadTasks()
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

        <button type="button" class="btn btn-primary" @click="showCreate = true">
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
            <p class="stat__value">{{ tasks.length }}</p>
            <p class="stat__label">Tareas en total</p>
          </div>
        </div>
        <div class="stat stat--amber">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2" /><path d="M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          </span>
          <div>
            <p class="stat__value">{{ pending.length }}</p>
            <p class="stat__label">Pendientes</p>
          </div>
        </div>
        <div class="stat stat--pink">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" /></svg>
          </span>
          <div>
            <p class="stat__value">{{ highPriority }}</p>
            <p class="stat__label">Prioridad alta</p>
          </div>
        </div>
        <div class="stat stat--teal">
          <span class="stat__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </span>
          <div style="flex: 1">
            <p class="stat__value">{{ progress }}%</p>
            <p class="stat__label">Completado</p>
            <div class="progress" role="progressbar" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
              <div class="progress__bar" :style="{ width: `${progress}%` }"></div>
            </div>
          </div>
        </div>
      </section>

      <div class="board-toolbar">
        <div class="tabs" role="tablist" aria-label="Filtrar tareas">
          <button
            v-for="f in filters"
            :key="f.key"
            type="button"
            role="tab"
            class="tabs__item"
            :class="{ 'is-active': filter === f.key }"
            :aria-selected="filter === f.key"
            @click="filter = f.key"
          >
            {{ f.label }}
            <span class="tabs__count">{{ f.count }}</span>
          </button>
        </div>
      </div>

      <AlertMessage v-if="error" :message="error" style="margin-bottom: 16px" />

      <div v-if="loading" class="skeleton-grid">
        <div v-for="n in 6" :key="n" class="skeleton"></div>
      </div>

      <div v-else-if="!visibleTasks.length" class="empty-state">
        <span class="empty-state__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="30" height="30"><path d="M9 11l3 3 8-8M20 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </span>
        <p class="empty-state__title">
          {{ tasks.length ? 'Nada por aquí' : 'Aún no tienes tareas' }}
        </p>
        <p class="empty-state__text">
          {{
            tasks.length
              ? 'No hay tareas en este filtro. Prueba con otro.'
              : 'Crea tu primera tarea y empieza a organizar tu día.'
          }}
        </p>
        <button v-if="!tasks.length" type="button" class="btn btn-primary btn-sm" @click="showCreate = true">
          Crear mi primera tarea
        </button>
      </div>

      <TaskList v-else :tasks="visibleTasks" @toggle="toggleStatus" />
    </main>

    <CreateTaskModal v-model:open="showCreate" />
  </div>
</template>

<style scoped>
.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-4);
}
</style>
