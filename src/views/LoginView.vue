<script setup lang="ts">
import AlertMessage from '@/components/form/AlertMessage.vue'
import BtnSubmit from '@/components/form/BtnSubmit.vue'
import FormCard from '@/components/form/FormCard.vue'
import InputField from '@/components/form/InputField.vue'
import { useLogin } from '@/composables/useLogin'

const { form, errors, generalError, loading, submit } = useLogin()
</script>

<template>
  <FormCard title="Iniciar sesión" subtitle="Ingresa para ver tus tareas.">
    <AlertMessage v-if="generalError" :message="generalError" />

    <form class="form" novalidate @submit.prevent="submit">
      <InputField
        id="email"
        v-model="form.email"
        label="Correo electrónico"
        type="email"
        placeholder="correo@ejemplo.com"
        autocomplete="email"
        :error="errors.email"
      />
      <InputField
        id="password"
        v-model="form.password"
        label="Contraseña"
        type="password"
        autocomplete="current-password"
        :error="errors.password"
      />

      <BtnSubmit :loading="loading" loading-text="Ingresando...">Iniciar sesión</BtnSubmit>
    </form>

    <template #footer>
      ¿No tienes cuenta? <RouterLink class="link" :to="{ name: 'registro' }">Regístrate</RouterLink>
    </template>
  </FormCard>
</template>
