<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true })

defineProps<{
  title: string
  message: string
  confirmText?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  confirm: []
}>()
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-backdrop" @click.self="!loading && (open = false)">
        <div class="modal modal--sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
          <div class="confirm">
            <span class="confirm__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26">
                <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <h2 id="confirm-title" class="title">{{ title }}</h2>
            <p class="subtitle">{{ message }}</p>
          </div>

          <footer class="modal__footer modal__footer--center">
            <button type="button" class="btn btn-outline" :disabled="loading" @click="open = false">Cancelar</button>
            <button type="button" class="btn btn-danger-solid" :disabled="loading" @click="emit('confirm')">
              <span v-if="loading" class="spinner" aria-hidden="true"></span>
              {{ loading ? 'Eliminando...' : (confirmText ?? 'Eliminar') }}
            </button>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
