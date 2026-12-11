<script setup lang="ts">
defineProps<{
  loading?: boolean
  loadingText?: string
}>()
</script>

<template>
  <button type="submit" class="btn btn-submit" :disabled="loading">
    <template v-if="loading">
      <span class="spinner" aria-hidden="true"></span>
      {{ loadingText ?? 'Enviando...' }}
    </template>
    <slot v-else />
  </button>
</template>
