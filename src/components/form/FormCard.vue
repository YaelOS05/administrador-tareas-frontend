<script setup lang="ts">
import BrandLogo from '@/components/layout/BrandLogo.vue'

defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <section class="auth">
    <div class="container">
      <aside class="auth-hero">
        <BrandLogo />
        <h2 class="auth-hero__title">
          Organiza tu día,<br />
          <span>cumple tus metas.</span>
        </h2>
        <p class="auth-hero__text">
          Un tablero sencillo para tener tus pendientes a la vista, priorizar lo importante y
          celebrar lo que ya completaste.
        </p>
        <ul class="auth-hero__list">
          <li><span class="auth-hero__dot auth-hero__dot--violet">✓</span> Tareas con prioridad y fecha</li>
          <li><span class="auth-hero__dot auth-hero__dot--pink">★</span> Enfócate en lo urgente</li>
          <li><span class="auth-hero__dot auth-hero__dot--teal">↗</span> Mira tu progreso al instante</li>
        </ul>
      </aside>

      <div class="form">
        <header class="form-header">
          <BrandLogo class="form-header__brand" />
          <div>
            <h1 class="title">{{ title }}</h1>
            <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
          </div>
        </header>

        <slot />

        <footer v-if="$slots.footer" class="form-footer">
          <slot name="footer" />
        </footer>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* En pantallas grandes el logo ya aparece en el panel izquierdo */
@media (min-width: 880px) {
  .form-header__brand {
    display: none;
  }
}
</style>
