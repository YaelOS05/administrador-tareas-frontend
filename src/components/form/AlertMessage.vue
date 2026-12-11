<script setup lang="ts">
defineProps<{
  message: string
  type?: 'error' | 'success'
}>()
</script>

<template>
  <p class="alert" :class="`alert-${type ?? 'error'}`" role="alert">{{ message }}</p>
</template>
