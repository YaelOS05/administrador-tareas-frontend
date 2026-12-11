<script setup lang="ts">
import TaskCard from './Cards.vue'
import { sortTasks } from '@/types/tasks/sortTasks'
import type { Task } from '@/types/tasks/task'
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
  <TransitionGroup tag="ul" name="list" class="task-list">
    <li v-for="task in sortedTasks" :key="task.id">
      <TaskCard :task="task" @toggle="emit('toggle', $event)" />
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
</style>
