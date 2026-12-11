<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <section class="background">
    <div class="card-form">
      <header>
        <h1 class="title">{{ title }}</h1>
        <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
      </header>
      <slot />
      <footer v-if="$slots.footer" class="form-footer">
        <slot name="footer" />
      </footer>
    </div>
  </section>
</template>
