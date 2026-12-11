<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { handleApiError } from '@/api/HandleApiError'
import AlertMessage from '@/components/form/AlertMessage.vue'
import AppNavbar from '@/components/layout/AppNavbar.vue'
import { useSession } from '@/composables/useSession'

const router = useRouter()
const { user, initials, loadingUser, loadUser, logout } = useSession()
const error = ref<string | null>(null)
const leaving = ref(false)

const formatDate = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
    : '—'

const memberSince = computed(() => formatDate(user.value?.created_at))
const updatedAt = computed(() => formatDate(user.value?.updated_at))

async function handleLogout() {
  leaving.value = true
  await logout()
  await router.push({ name: 'login' })
}

onMounted(async () => {
  try {
    await loadUser(true)
  } catch (err) {
    error.value = handleApiError(err).message
  }
})
</script>

<template>
  <div class="page">
    <AppNavbar />

    <main class="container page__content">
      <div class="account">
        <RouterLink :to="{ name: 'tablero' }" class="btn btn-ghost btn-sm back-link">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          Volver al tablero
        </RouterLink>

        <AlertMessage v-if="error" :message="error" style="margin-bottom: 16px" />

        <article class="account-card">
          <div class="account-card__cover"></div>

          <div class="account-card__body">
            <div class="account-card__identity">
              <span class="avatar avatar--lg">{{ initials }}</span>
              <div>
                <h1 class="account-card__name">{{ user?.name ?? (loadingUser ? 'Cargando…' : '—') }}</h1>
                <p class="subtitle">Información de tu cuenta</p>
              </div>
            </div>

            <dl class="info-list">
              <div class="info-item">
                <dt>Nombre</dt>
                <dd>{{ user?.name ?? '—' }}</dd>
              </div>
              <div class="info-item">
                <dt>Correo electrónico</dt>
                <dd>{{ user?.email ?? '—' }}</dd>
              </div>
              <div class="info-item">
                <dt>Miembro desde</dt>
                <dd>{{ memberSince }}</dd>
              </div>
              <div class="info-item">
                <dt>Última actualización</dt>
                <dd>{{ updatedAt }}</dd>
              </div>
            </dl>

            <div class="account-card__actions">
              <button type="button" class="btn btn-outline" disabled title="Disponible próximamente">
                Editar perfil <span class="chip">Pronto</span>
              </button>
              <button type="button" class="btn btn-danger" :disabled="leaving" @click="handleLogout">
                <span v-if="leaving" class="spinner" aria-hidden="true"></span>
                Cerrar sesión
              </button>
            </div>
          </div>
        </article>
      </div>
    </main>
  </div>
</template>

<style scoped>
.back-link {
  margin-bottom: var(--space-4);
  margin-left: calc(var(--space-3) * -1);
}
</style>
