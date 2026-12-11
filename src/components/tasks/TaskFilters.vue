<script setup lang="ts">
import type { PriorityFilter, StatusFilter } from '@/composables/useTaskFilters'
import type { TaskSortBy, TaskSortDirection } from '@/types/request/taskRequest'

const status = defineModel<StatusFilter>('status', { required: true })
const priority = defineModel<PriorityFilter>('priority', { required: true })
const search = defineModel<string>('search', { required: true })
const sortBy = defineModel<TaskSortBy>('sortBy', { required: true })
const sortDirection = defineModel<TaskSortDirection>('sortDirection', { required: true })

defineProps<{
  statusCounts: Record<StatusFilter, number>
  activeCount: number
  resultCount: number
  totalCount: number
}>()

const emit = defineEmits<{
  clear: []
}>()

const statusOptions: { key: StatusFilter; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'pendientes', label: 'Pendientes' },
  { key: 'completadas', label: 'Completadas' },
]

const priorityOptions: { key: PriorityFilter; label: string }[] = [
  { key: 'todas', label: 'Todas' },
  { key: 'Alta', label: 'Alta' },
  { key: 'Media', label: 'Media' },
  { key: 'Baja', label: 'Baja' },
]
</script>

<template>
  <section class="filters" aria-label="Filtros de tareas">
    <div class="filters__row">
      <!-- Búsqueda por texto -->
      <div class="search">
        <svg class="search__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2" />
          <path d="M20 20l-3.5-3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
        </svg>
        <input
          v-model="search"
          class="input search__input"
          type="search"
          placeholder="Buscar en título o descripción..."
          aria-label="Buscar tareas"
          maxlength="255"
        />
        <button v-if="search" type="button" class="search__clear" aria-label="Borrar búsqueda" @click="search = ''">
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <!-- Prioridad -->
      <div class="filters__group" role="radiogroup" aria-label="Filtrar por prioridad">
        <span class="filters__label">Prioridad</span>
        <div class="pills">
          <button
            v-for="p in priorityOptions"
            :key="p.key"
            type="button"
            role="radio"
            class="pill"
            :class="{ 'is-active': priority === p.key }"
            :data-priority="p.key.toLowerCase()"
            :aria-checked="priority === p.key"
            @click="priority = p.key"
          >
            <span v-if="p.key !== 'todas'" class="pill__dot" aria-hidden="true"></span>
            {{ p.label }}
          </button>
        </div>
      </div>
    </div>

    <div class="filters__row">
      <!-- Estado -->
      <div class="tabs" role="radiogroup" aria-label="Filtrar por estado">
        <button
          v-for="s in statusOptions"
          :key="s.key"
          type="button"
          role="radio"
          class="tabs__item"
          :class="{ 'is-active': status === s.key }"
          :aria-checked="status === s.key"
          @click="status = s.key"
        >
          {{ s.label }}
          <span class="tabs__count">{{ statusCounts[s.key] }}</span>
        </button>
      </div>

      <div class="filters__group filters__sort">
        <label class="filters__label" for="task-sort-by">Ordenar</label>
        <select id="task-sort-by" v-model="sortBy" class="input sort-select">
          <option value="default">Predeterminado</option>
          <option value="created_at">Fecha de creación</option>
          <option value="due_date">Fecha límite</option>
          <option value="priority">Prioridad</option>
        </select>
        <select
          v-model="sortDirection"
          class="input sort-direction"
          aria-label="Dirección del ordenamiento"
          :disabled="sortBy === 'default'"
        >
          <option value="asc">Ascendente</option>
          <option value="desc">Descendente</option>
        </select>
      </div>

      <div class="filters__summary">
        <span v-if="activeCount" class="filters__result">
          Mostrando <strong>{{ resultCount }}</strong> de {{ totalCount }}
        </span>
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          :disabled="!activeCount"
          @click="emit('clear')"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M4 5h16l-6 8v5l-4 2v-7L4 5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="M16 16l5 5M21 16l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          Limpiar filtros
          <span v-if="activeCount" class="chip">{{ activeCount }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
