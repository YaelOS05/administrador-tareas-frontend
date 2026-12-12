<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { handleApiError } from '@/api/HandleApiError'
import api from '@/api'
import BrandLogo from '@/components/layout/BrandLogo.vue'
import type { testResponse } from '@/types/response/testResponse'

type ConnectionState = 'checking' | 'connected' | 'error'

const response = ref<testResponse | null>(null)
const connectionState = ref<ConnectionState>('checking')
const loading = ref(false)
const errorMessage = ref<string | null>(null)
const checkedAt = ref<Date | null>(null)
const responseTime = ref<number | null>(null)

const apiEndpoint = computed(() => {
  const baseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
  return baseUrl ? `${baseUrl}/test` : 'Configura VITE_API_URL'
})

const checkedAtLabel = computed(() => {
  if (!checkedAt.value) return 'Todavía no se ha consultado'

  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(checkedAt.value)
})

async function checkApi(): Promise<void> {
  loading.value = true
  connectionState.value = 'checking'
  errorMessage.value = null
  const startedAt = performance.now()

  try {
    response.value = await api.test.testApi()
    responseTime.value = Math.round(performance.now() - startedAt)
    checkedAt.value = new Date()
    connectionState.value = 'connected'
  } catch (error: unknown) {
    response.value = null
    responseTime.value = null
    checkedAt.value = new Date()
    connectionState.value = 'error'
    errorMessage.value = handleApiError(error).message
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void checkApi()
})
</script>

<template>
  <main class="api-page">
    <div class="api-page__glow api-page__glow--primary" aria-hidden="true"></div>
    <div class="api-page__glow api-page__glow--accent" aria-hidden="true"></div>

    <div class="api-shell">
      <header class="api-header">
        <RouterLink class="api-brand" :to="{ name: 'login' }" aria-label="Volver al inicio de sesión">
          <BrandLogo />
        </RouterLink>
        <span class="api-header__tag">
          <span class="api-header__dot" aria-hidden="true"></span>
          Diagnóstico del sistema
        </span>
      </header>

      <section class="api-hero">
        <p class="api-hero__eyebrow">Conectividad</p>
        <h1>Prueba de API</h1>
        <p class="api-hero__description">
          Comprueba que la interfaz puede comunicarse correctamente con el servidor.
        </p>
      </section>

      <section class="api-card" aria-labelledby="connection-title">
        <div class="api-card__top">
          <div class="api-card__icon" :class="`api-card__icon--${connectionState}`" aria-hidden="true">
            <svg v-if="connectionState === 'connected'" viewBox="0 0 24 24">
              <path d="m5 12 4 4L19 6" />
            </svg>
            <svg v-else-if="connectionState === 'error'" viewBox="0 0 24 24">
              <path d="M12 8v5m0 3h.01M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
            <span v-else class="api-spinner"></span>
          </div>

          <div class="api-card__heading">
            <p class="api-card__eyebrow">Estado de conexión</p>
            <h2 id="connection-title">
              {{ connectionState === 'connected' ? 'API disponible' : connectionState === 'error' ? 'No se pudo conectar' : 'Comprobando conexión...' }}
            </h2>
          </div>

          <span class="api-status" :class="`api-status--${connectionState}`" role="status" aria-live="polite">
            <span class="api-status__dot" aria-hidden="true"></span>
            {{ connectionState === 'connected' ? 'En línea' : connectionState === 'error' ? 'Sin conexión' : 'Verificando' }}
          </span>
        </div>

        <div class="api-card__body" aria-live="polite">
          <div v-if="connectionState === 'checking'" class="api-result api-result--checking">
            <span class="api-skeleton"></span>
            <span class="api-skeleton api-skeleton--short"></span>
            <p>Esperando respuesta del servidor...</p>
          </div>

          <div v-else-if="connectionState === 'connected' && response" class="api-result api-result--success">
            <p class="api-result__label">Respuesta del servidor</p>
            <p class="api-result__message">{{ response.message }}</p>
          </div>

          <div v-else class="api-result api-result--error">
            <p class="api-result__label">Detalle del error</p>
            <p class="api-result__message">{{ errorMessage }}</p>
            <p class="api-result__hint">
              Revisa que el backend esté iniciado y que <code>VITE_API_URL</code> apunte a la API correcta.
            </p>
          </div>
        </div>

        <div class="api-details" aria-label="Detalles de la solicitud">
          <div class="api-detail">
            <span class="api-detail__label">Método</span>
            <span class="api-method">GET</span>
          </div>
          <div class="api-detail api-detail--endpoint">
            <span class="api-detail__label">Endpoint</span>
            <code>{{ apiEndpoint }}</code>
          </div>
          <div class="api-detail">
            <span class="api-detail__label">Tiempo de respuesta</span>
            <strong>{{ responseTime === null ? '—' : `${responseTime} ms` }}</strong>
          </div>
        </div>

        <footer class="api-card__footer">
          <p class="api-checked">
            <span class="api-checked__dot" :class="{ 'api-checked__dot--active': checkedAt }" aria-hidden="true"></span>
            Última comprobación: {{ checkedAtLabel }}
          </p>
          <button type="button" class="btn btn-primary" :disabled="loading" @click="checkApi">
            <span v-if="loading" class="spinner" aria-hidden="true"></span>
            <svg v-else viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            {{ loading ? 'Probando...' : 'Probar de nuevo' }}
          </button>
        </footer>
      </section>

      <p class="api-page__note">
        Esta prueba consulta el endpoint público <code>GET /api/test</code>. No modifica datos.
      </p>
    </div>
  </main>
</template>

<style scoped>
.api-page {
  position: relative;
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: clamp(24px, 6vw, 72px) 20px;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 0%, rgba(108, 76, 245, 0.08), transparent 42%),
    var(--color-bg);
}

.api-page__glow {
  position: absolute;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.22;
  pointer-events: none;
}

.api-page__glow--primary {
  top: 12%;
  left: -180px;
  background: var(--color-primary);
}

.api-page__glow--accent {
  right: -180px;
  bottom: 8%;
  background: var(--color-accent);
}

.api-shell {
  position: relative;
  z-index: 1;
  width: min(100%, 760px);
  animation: fade-up 0.4s both;
}

.api-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: clamp(40px, 8vw, 72px);
}

.api-brand {
  text-decoration: none;
}

.api-header__tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.75);
  color: var(--color-text-soft);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.api-header__dot,
.api-status__dot,
.api-checked__dot {
  width: 8px;
  height: 8px;
  flex: none;
  border-radius: 50%;
  background: var(--color-primary);
}

.api-hero {
  margin-bottom: var(--space-6);
  text-align: center;
}

.api-hero__eyebrow,
.api-card__eyebrow {
  color: var(--color-primary);
  font-size: var(--text-xs);
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.api-hero h1 {
  margin-top: var(--space-2);
  font-size: clamp(2rem, 6vw, 3.25rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.api-hero__description {
  max-width: 500px;
  margin: var(--space-3) auto 0;
  color: var(--color-text-soft);
  font-size: var(--text-base);
}

.api-card {
  overflow: hidden;
  border: 1px solid rgba(231, 230, 240, 0.9);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-md);
}

.api-card__top {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: clamp(20px, 5vw, 32px);
}

.api-card__icon {
  display: grid;
  width: 54px;
  height: 54px;
  flex: none;
  place-items: center;
  border-radius: 17px;
}

.api-card__icon svg {
  width: 25px;
  height: 25px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}

.api-card__icon--checking {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.api-card__icon--connected {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.api-card__icon--error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.api-card__heading {
  min-width: 0;
  flex: 1;
}

.api-card__heading h2 {
  margin-top: 3px;
  font-size: clamp(1.05rem, 3vw, 1.35rem);
  font-weight: 750;
  letter-spacing: -0.02em;
}

.api-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 10px;
  border-radius: var(--radius-pill);
  font-size: var(--text-xs);
  font-weight: 700;
  white-space: nowrap;
}

.api-status--checking {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.api-status--connected {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.api-status--error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.api-status--connected .api-status__dot {
  background: var(--color-success);
}

.api-status--error .api-status__dot {
  background: var(--color-danger);
}

.api-card__body {
  margin: 0 clamp(20px, 5vw, 32px);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: #fbfaff;
}

.api-result__label,
.api-detail__label {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.api-result__message {
  margin-top: var(--space-2);
  color: var(--color-text);
  font-size: 1.05rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.api-result--error .api-result__message {
  color: var(--color-danger);
}

.api-result__hint {
  margin-top: var(--space-2);
  color: var(--color-text-soft);
  font-size: var(--text-sm);
}

.api-result__hint code,
.api-detail code,
.api-page__note code {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
  overflow-wrap: anywhere;
}

.api-result--checking {
  display: grid;
  gap: 10px;
}

.api-result--checking p {
  margin-top: 4px;
  color: var(--color-text-soft);
  font-size: var(--text-sm);
}

.api-skeleton {
  width: 72%;
  height: 12px;
  border-radius: var(--radius-pill);
  background: linear-gradient(90deg, #ece9fa, #f8f6ff, #ece9fa);
  background-size: 200% 100%;
  animation: shimmer 1.3s linear infinite;
}

.api-skeleton--short {
  width: 42%;
  height: 10px;
}

.api-spinner {
  width: 22px;
  height: 22px;
  border: 2.5px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes shimmer {
  to { background-position: -200% 0; }
}

.api-details {
  display: grid;
  grid-template-columns: 0.7fr 1.8fr 1fr;
  gap: var(--space-4);
  padding: var(--space-5) clamp(20px, 5vw, 32px);
}

.api-detail {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 7px;
}

.api-detail strong {
  color: var(--color-text);
  font-size: var(--text-sm);
}

.api-method {
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--color-success-bg);
  color: var(--color-success);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: var(--text-xs);
  font-weight: 800;
}

.api-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-4) clamp(20px, 5vw, 32px);
  border-top: 1px solid var(--color-border);
  background: #fdfcff;
}

.api-checked {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.api-checked__dot {
  background: var(--color-border-strong);
}

.api-checked__dot--active {
  background: var(--color-accent-2);
}

.api-page__note {
  margin-top: var(--space-4);
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  text-align: center;
}

@media (max-width: 600px) {
  .api-header {
    align-items: flex-start;
    margin-bottom: 48px;
  }

  .api-header__tag {
    padding: 7px 9px;
    font-size: 0.65rem;
  }

  .api-card__top {
    flex-wrap: wrap;
  }

  .api-status {
    margin-left: 70px;
  }

  .api-details {
    grid-template-columns: 1fr 1fr;
  }

  .api-detail--endpoint {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .api-card__footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
