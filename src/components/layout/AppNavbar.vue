<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BrandLogo from './BrandLogo.vue'
import { useSession } from '@/composables/useSession'

const router = useRouter()
const { user, initials, logout } = useSession()
const leaving = ref(false)

async function handleLogout() {
  leaving.value = true
  await logout()
  leaving.value = false
  await router.push({ name: 'login' })
}
</script>

<template>
  <nav class="navbar">
    <div class="container">
      <RouterLink :to="{ name: 'tablero' }" class="brand-link" aria-label="Ir al tablero">
        <BrandLogo />
      </RouterLink>

      <div class="navbar__actions">
        <RouterLink :to="{ name: 'tablero' }" class="btn btn-ghost btn-sm" active-class="is-current">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
          </svg>
          <span class="hide-sm">Tablero</span>
        </RouterLink>

        <RouterLink :to="{ name: 'cuenta' }" class="btn btn-ghost btn-sm" active-class="is-current">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2" />
            <path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <span class="hide-sm">Mi cuenta</span>
        </RouterLink>

        <button type="button" class="btn btn-outline btn-sm" :disabled="leaving" @click="handleLogout">
          <span v-if="leaving" class="spinner" aria-hidden="true"></span>
          <svg v-else viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l-4-4 4-4M6 12h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span class="hide-sm">Salir</span>
        </button>

        <RouterLink :to="{ name: 'cuenta' }" class="avatar" :title="user?.name ?? 'Mi cuenta'">
          {{ initials }}
        </RouterLink>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.brand-link {
  text-decoration: none;
}

.avatar {
  margin-left: var(--space-2);
  text-decoration: none;
}

.is-current {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

@media (max-width: 600px) {
  .hide-sm {
    display: none;
  }
}
</style>
