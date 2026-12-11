<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="toasts" aria-live="polite">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.type}`"
          :role="toast.type === 'error' ? 'alert' : 'status'"
        >
          <span class="toast__icon" aria-hidden="true">
            <svg v-if="toast.type === 'success'" viewBox="0 0 24 24" width="18" height="18">
              <path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <svg v-else-if="toast.type === 'error'" viewBox="0 0 24 24" width="18" height="18">
              <path d="M12 7v6M12 17h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
            </svg>
            <svg v-else viewBox="0 0 24 24" width="18" height="18">
              <path d="M12 11v6M12 7h.01" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
            </svg>
          </span>

          <div class="toast__content">
            <p class="toast__title">{{ toast.title }}</p>
            <p v-if="toast.message" class="toast__message">{{ toast.message }}</p>
          </div>

          <button type="button" class="toast__close" aria-label="Cerrar notificación" @click="dismiss(toast.id)">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            </svg>
          </button>

          <span class="toast__timer" :style="{ animationDuration: `${toast.duration}ms` }"></span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
