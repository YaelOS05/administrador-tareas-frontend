<script setup lang="ts">
const model = defineModel<string>({ required: true })

defineProps<{
  id: string
  label: string
  type?: string
  placeholder?: string
  autocomplete?: string
  error?: string
}>()
</script>

<template>
  <div class="form-group">
    <label class="label" :for="id">{{ label }}</label>
    <input
      v-model="model"
      class="input"
      :class="{ 'input-error': error }"
      :id="id"
      :type="type ?? 'text'"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-error` : undefined"
    />
    <p v-if="error" class="error-text" :id="`${id}-error`">{{ error }}</p>
  </div>
</template>
