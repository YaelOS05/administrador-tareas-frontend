
<script setup lang="ts">
import TaskCard from './Cards.vue'
import { sortTasks } from '@/types/tasks/sortTasks';
import type { Task } from '@/types/tasks/task';
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    tasks?: Task[]
  }>(),
  { tasks: () => [] },
)

const emit = defineEmits<{
  toggle: [id: number]
}>()

const sortedTasks = computed(() => sortTasks(props.tasks))
</script>

<template>
  <ul v-if="sortedTasks.length" class="task-list">
    <li v-for="task in sortedTasks" :key="task.id">
      <TaskCard :task="task" @toggle="emit('toggle', $event)" />
    </li>
  </ul>

  <div v-else class="task-list__empty">
    <p class="task-list__empty-title">Crea tu primera tarea</p>
    <p class="task-list__empty-text">Aquí verás tus tareas pendientes y completadas.</p>
  </div>
</template>

<style scoped>
.task-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-3);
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

.task-list__empty {
  padding: var(--space-5);
  text-align: center;
  color: var(--color-text-soft);
}

.task-list__empty-title {
  margin: 0 0 var(--space-1);
  font-weight: 500;
  color: var(--color-text);
}

.task-list__empty-text {
  margin: 0;
  font-size: var(--text-sm);
}
</style>
