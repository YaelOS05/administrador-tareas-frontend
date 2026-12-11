<script setup lang="ts">
import AlertMessage from '@/components/form/AlertMessage.vue'
import BtnSubmit from '@/components/form/BtnSubmit.vue'
import FormCard from '@/components/form/FormCard.vue'
import InputField from '@/components/form/InputField.vue'
import { useRegister } from '@/composables/useRegister'

const { form, errors, generalError, loading, submit } = useRegister()
</script>

<template>
  <FormCard title="Crea tu cuenta ✨" subtitle="Regístrate y empieza a organizar tus tareas.">
    <AlertMessage v-if="generalError" :message="generalError" />

    <form class="form-content" novalidate @submit.prevent="submit">
      <InputField
        id="name"
        v-model="form.name"
        label="Nombre"
        placeholder="Tu nombre"
        autocomplete="name"
        :error="errors.name"
      />
      <InputField
        id="email"
        v-model="form.email"
        label="Correo electrónico"
        type="email"
        placeholder="correo@ejemplo.com"
        autocomplete="email"
        :error="errors.email"
      />
      <div class="form-row">
        <InputField
          id="password"
          v-model="form.password"
          label="Contraseña"
          type="password"
          placeholder="Mínimo 8 caracteres"
          autocomplete="new-password"
          :error="errors.password"
        />
        <InputField
          id="password_confirmation"
          v-model="form.password_confirmation"
          label="Confirmar contraseña"
          type="password"
          placeholder="Repite tu contraseña"
          autocomplete="new-password"
          :error="errors.password_confirmation"
        />
      </div>

      <BtnSubmit :loading="loading" loading-text="Creando cuenta...">Crear cuenta</BtnSubmit>
    </form>

    <template #footer>
      ¿Ya tienes cuenta? <RouterLink class="link" :to="{ name: 'login' }">Inicia sesión</RouterLink>
    </template>
  </FormCard>
</template>
