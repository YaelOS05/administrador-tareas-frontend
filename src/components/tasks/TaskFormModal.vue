<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
import AlertMessage from '@/components/form/AlertMessage.vue'
import InputField from '@/components/form/InputField.vue'
import { todayIso, useTaskForm } from '@/composables/useTaskForm'
import type { Priority, Status, Task } from '@/types/tasks/task'

const open = defineModel<boolean>('open', { required: true })

const props = defineProps<{
  // null = crear; un id = editar esa tarea
  taskId: number | null
}>()

const emit = defineEmits<{
  saved: [task: Task, mode: 'create' | 'edit']
}>()

const { form, errors, generalError, saving, loadingTask, reset, loadForEdit, submit } = useTaskForm()

const priorities: Priority[] = ['Baja', 'Media', 'Alta']
const statuses: Status[] = ['Pendiente', 'Completada']

const isEdit = computed(() => props.taskId !== null)
const minDate = computed(() => (isEdit.value ? undefined : todayIso()))
const busy = computed(() => saving.value || loadingTask.value)

watch(open, (isOpen) => {
  if (!isOpen) return
  if (props.taskId !== null) loadForEdit(props.taskId)
  else reset()
})

function close() {
  if (!saving.value) open.value = false
}

async function handleSubmit() {
  const task = await submit()
  if (!task) return
  emit('saved', task, isEdit.value ? 'edit' : 'create')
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
        <form
          class="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-form-title"
          novalidate
          @submit.prevent="handleSubmit"
        >
          <header class="modal__header">
            <div>
              <h2 id="task-form-title" class="title">{{ isEdit ? 'Editar tarea' : 'Nueva tarea' }}</h2>
              <p class="subtitle">
                {{ isEdit ? 'Actualiza los datos de tu tarea.' : 'Describe lo que necesitas hacer.' }}
              </p>
            </div>
            <button type="button" class="btn btn-ghost btn-icon" aria-label="Cerrar" :disabled="saving" @click="close">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </header>

          <!-- Cargando la tarea a editar -->
          <div v-if="loadingTask" class="modal__body" aria-busy="true">
            <div class="skeleton skeleton--line"></div>
            <div class="skeleton skeleton--input"></div>
            <div class="skeleton skeleton--line"></div>
            <div class="skeleton skeleton--area"></div>
            <div class="skeleton skeleton--input"></div>
          </div>

          <div v-else class="form-content modal__body">
            <AlertMessage v-if="generalError" :message="generalError" />

            <InputField
              id="task-title"
              v-model="form.title"
              label="Título"
              placeholder="Ej. Entregar reporte mensual"
              :error="errors.title"
            />

            <div class="form-group">
              <label class="label label--split" for="task-description">
                Descripción
                <span class="counter" :class="{ 'is-over': form.description.length > 255 }">
                  {{ form.description.length }}/255
                </span>
              </label>
              <textarea
                id="task-description"
                v-model="form.description"
                class="textarea"
                :class="{ 'input-error': errors.description }"
                placeholder="Agrega detalles (opcional)"
              ></textarea>
              <p v-if="errors.description" class="error-text">{{ errors.description }}</p>
            </div>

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
              <p v-if="errors.priority" class="error-text">{{ errors.priority }}</p>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="label" for="task-due">Fecha límite</label>
                <input
                  id="task-due"
                  v-model="form.due_date"
                  class="input"
                  :class="{ 'input-error': errors.due_date }"
                  type="date"
                  :min="minDate"
                />
                <p v-if="errors.due_date" class="error-text">{{ errors.due_date }}</p>
              </div>

              <div class="form-group">
                <span class="label">Estado</span>
                <div class="status-picker" role="radiogroup" aria-label="Estado">
                  <button
                    v-for="s in statuses"
                    :key="s"
                    type="button"
                    role="radio"
                    class="status-picker__option"
                    :class="{ 'is-selected': form.status === s }"
                    :aria-checked="form.status === s"
                    @click="form.status = s"
                  >
                    {{ s }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <footer class="modal__footer">
            <button type="button" class="btn btn-outline" :disabled="saving" @click="close">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="busy">
              <span v-if="saving" class="spinner" aria-hidden="true"></span>
              {{ saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear tarea' }}
            </button>
          </footer>
        </form>
      </div>
    </Transition>
  </Teleport>
</template>
