<script setup lang="ts">
import TaskCard from './Cards.vue'
import { sortTasks } from '@/types/tasks/sortTasks'
import type { Task } from '@/types/tasks/task'
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    tasks?: Task[]
    // Ids de tareas con una petición en curso
    busyIds?: number[]
  }>(),
  { tasks: () => [], busyIds: () => [] },
)

const emit = defineEmits<{
  toggle: [id: number]
  edit: [id: number]
  delete: [id: number]
}>()

const sortedTasks = computed(() => sortTasks(props.tasks))
</script>

<template>
  <TransitionGroup tag="ul" name="list" class="task-list">
    <li v-for="task in sortedTasks" :key="task.id">
      <TaskCard
        :task="task"
        :busy="busyIds.includes(task.id)"
        @toggle="emit('toggle', $event)"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </li>
  </TransitionGroup>
</template>

<style scoped>
.task-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.task-list > li {
  display: flex;
}

.task-list > li > * {
  flex: 1;
}

/* Reordenamiento suave al completar una tarea */
.list-move {
  transition: transform 0.35s ease;
}

.list-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.list-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
