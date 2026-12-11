<script setup lang="ts">
defineProps<{
  message: string
  type?: 'error' | 'success' | 'info'
}>()
</script>

<template>
  <p class="alert" :class="`alert-${type ?? 'error'}`" :role="type === 'error' || !type ? 'alert' : 'status'">
    {{ message }}
  </p>
</template>
