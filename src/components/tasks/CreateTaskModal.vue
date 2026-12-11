<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive } from 'vue'
import AlertMessage from '@/components/form/AlertMessage.vue'
import InputField from '@/components/form/InputField.vue'
import type { Priority } from '@/types/tasks/task'

// Solo es la idea visual: el formulario aún no crea tareas
const open = defineModel<boolean>('open', { required: true })

const priorities: Priority[] = ['Baja', 'Media', 'Alta']

const form = reactive({
  title: '',
  description: '',
  priority: 'Media' as Priority,
  dueDate: '',
})

function close() {
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) close()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-backdrop" @click.self="close">
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="create-task-title">
          <header class="modal__header">
            <div>
              <h2 id="create-task-title" class="title">Nueva tarea</h2>
              <p class="subtitle">Describe lo que necesitas hacer.</p>
            </div>
            <button type="button" class="btn btn-ghost btn-icon" aria-label="Cerrar" @click="close">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </header>

          <form class="form-content modal__body" novalidate @submit.prevent>
            <AlertMessage
              type="info"
              message="🚧 Muy pronto podrás guardar tus tareas desde aquí. Por ahora es una vista previa."
            />

            <InputField id="task-title" v-model="form.title" label="Título" placeholder="Ej. Entregar reporte mensual" />

            <div class="form-group">
              <label class="label" for="task-description">Descripción</label>
              <textarea
                id="task-description"
                v-model="form.description"
                class="textarea"
                placeholder="Agrega detalles (opcional)"
              ></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <span class="label">Prioridad</span>
                <div class="priority-picker" role="radiogroup" aria-label="Prioridad">
                  <button
                    v-for="p in priorities"
                    :key="p"
                    type="button"
                    role="radio"
                    class="priority-picker__option"
                    :class="{ 'is-selected': form.priority === p }"
                    :data-priority="p.toLowerCase()"
                    :aria-checked="form.priority === p"
                    @click="form.priority = p"
                  >
                    {{ p }}
                  </button>
                </div>
              </div>

              <InputField id="task-due" v-model="form.dueDate" label="Fecha límite" type="date" />
            </div>
          </form>

          <footer class="modal__footer">
            <button type="button" class="btn btn-outline" @click="close">Cancelar</button>
            <button type="button" class="btn btn-primary" disabled title="Disponible próximamente">
              Crear tarea
              <span class="chip chip--light">Pronto</span>
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.chip--light {
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
}
</style>
