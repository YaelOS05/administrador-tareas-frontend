
<script setup lang="ts">
import { PRIORITY_LABELS, type Task } from '@/types/tasks/task';
import { computed } from 'vue'
// import { PRIORITY_LABELS, type Task } from '../types/'
const props = defineProps<{
  task: Task
}>()

const emit = defineEmits<{
  toggle: [id: number]
}>()

const isDone = computed(() => props.task.status === 'Completada')
const description = computed(() => props.task.description?.trim() ?? '')

// "YYYY-MM-DD" se interpreta como fecha local para evitar desfases de zona horaria
function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  if (y === undefined || m === undefined || d === undefined) {
    throw new RangeError(`Invalid local date: ${iso}`)
  }
  return new Date(y, m - 1, d)
}

const dueLabel = computed(() => {
  if (!props.task.dueDate) return ''
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(
    parseLocalDate(props.task.dueDate),
  )
})

const isOverdue = computed(() => {
  if (!props.task.dueDate || isDone.value) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return parseLocalDate(props.task.dueDate) < today
})
</script>

<template>
  <article
    class="task-card"
    :class="{ 'task-card--done': isDone }"
    :data-priority="task.priority.toLowerCase()"
  >
    <header class="task-card__header">
      <button
        type="button"
        class="task-card__check"
        :aria-pressed="isDone"
        :aria-label="isDone ? 'Marcar como pendiente' : 'Marcar como completada'"
        @click="emit('toggle', task.id)"
      >
        <svg v-if="isDone" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <h3 class="task-card__title">{{ task.title }}</h3>

      <span class="task-card__badge">{{ PRIORITY_LABELS[task.priority] }}</span>
    </header>

    <p v-if="description" class="task-card__description">{{ description }}</p>

    <footer v-if="dueLabel" class="task-card__footer" :class="{ 'is-overdue': isOverdue }">
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
        <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
      </svg>
      <span>{{ isOverdue ? 'Venció' : 'Vence' }} {{ dueLabel }}</span>
    </footer>
  </article>
</template>

<style scoped>
.task-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5) var(--space-5) var(--space-4) calc(var(--space-5) + 4px);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);
  animation: fade-up 0.35s both;
}

/* Franja de color según la prioridad */
.task-card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
  background: var(--priority-baja-bar);
}

.task-card[data-priority='media']::before { background: var(--priority-media-bar); }
.task-card[data-priority='alta']::before { background: var(--priority-alta-bar); }

.task-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
  border-color: #dcd6ff;
}

.task-card__header {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
}

.task-card__check {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  padding: 0;
  border: 2px solid var(--color-border-strong);
  border-radius: 50%;
  background: transparent;
  color: var(--color-on-success);
  cursor: pointer;
  transition: all var(--transition);
}

.task-card__check:hover {
  border-color: var(--color-success);
  background: var(--color-success-bg);
}

.task-card__check:focus-visible {
  outline: 2px solid var(--color-success);
  outline-offset: 2px;
}

.task-card--done .task-card__check {
  background: var(--color-success);
  border-color: var(--color-success);
}

.task-card__title {
  flex: 1;
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.task-card--done {
  background: #fcfcfe;
}

.task-card--done .task-card__title {
  color: var(--color-text-muted);
  text-decoration: line-through;
}

.task-card__badge {
  flex: none;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 700;
  background: var(--priority-baja-bg);
  color: var(--priority-baja-text);
}

.task-card[data-priority='alta'] .task-card__badge {
  background: var(--priority-alta-bg);
  color: var(--priority-alta-text);
}

.task-card[data-priority='media'] .task-card__badge {
  background: var(--priority-media-bg);
  color: var(--priority-media-text);
}

.task-card__description {
  margin: 0;
  padding-left: calc(22px + var(--space-3));
  font-size: var(--text-sm);
  line-height: 1.55;
  color: var(--color-text-soft);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.task-card--done .task-card__description {
  color: var(--color-text-muted);
}

.task-card__footer {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 6px;
  margin-top: var(--space-1);
  margin-left: calc(22px + var(--space-3));
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 600;
  background: var(--color-bg);
  color: var(--color-text-soft);
}

.task-card__footer.is-overdue {
  background: var(--priority-alta-bg);
  color: var(--priority-alta-text);
}

.task-card--done .task-card__footer {
  color: var(--color-text-muted);
}
</style>
