<script setup lang="ts">
import AlertMessage from '@/components/form/AlertMessage.vue'
import BtnSubmit from '@/components/form/BtnSubmit.vue'
import FormCard from '@/components/form/FormCard.vue'
import InputField from '@/components/form/InputField.vue'
import { useLogin } from '@/composables/useLogin'

const { form, errors, generalError, successMessage, loading, submit } = useLogin()
</script>

<template>
  <FormCard title="¡Hola de nuevo! 👋" subtitle="Inicia sesión para ver tu tablero de tareas.">
    <AlertMessage v-if="successMessage" type="success" :message="successMessage" />
    <AlertMessage v-if="generalError" :message="generalError" />

    <form class="form-content" novalidate @submit.prevent="submit">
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
        placeholder="Tu contraseña"
        autocomplete="current-password"
        :error="errors.password"
      />

      <BtnSubmit :loading="loading" loading-text="Ingresando...">Iniciar sesión</BtnSubmit>
    </form>

    <template #footer>
      ¿No tienes cuenta? <RouterLink class="link" :to="{ name: 'registro' }">Crea una gratis</RouterLink>
    </template>
  </FormCard>
</template>
