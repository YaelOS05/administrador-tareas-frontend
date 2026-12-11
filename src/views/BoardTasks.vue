
<script setup lang="ts">
import TaskList from '@/components/tasks/TaskList.vue'
import type { Task } from '@/types/tasks/task';
import { ref } from 'vue'

const tasks = ref<Task[]>([
  { id: 1, title: 'Entregar reporte mensual', description: 'Revisar cifras de ventas, agregar la gráfica comparativa y enviarlo a finanzas antes del cierre.', priority: 'Alta', dueDate: '2026-12-12', status: 'Pendiente' },
  { id: 2, title: 'Comprar material para el taller', description: 'Pegamento, lijas y pintura blanca.', priority: 'Media', dueDate: '2026-12-20', status: 'Pendiente' },
  { id: 3, title: 'Ordenar el escritorio', priority: 'Baja', status: 'Pendiente' },
  { id: 4, title: 'Agendar cita con el dentista', priority: 'Media', dueDate: '2026-12-05', status: 'Completada' },
])

function toggleStatus(id: number) {
  const task = tasks.value.find((t) => t.id === id)
  if (task) task.status = task.status === 'Completada' ? 'Pendiente' : 'Completada'
}
</script>

<template>
  <main style="max-width: 960px; margin: 0 auto; padding: 24px 16px">
    <TaskList :tasks="tasks" @toggle="toggleStatus" />
  </main>
</template>
