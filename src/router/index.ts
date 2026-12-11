import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/api/AuthToken'

declare module 'vue-router' {
  interface RouteMeta {
    // Solo usuarios con sesión iniciada
    requiresAuth?: boolean
    // Solo visitantes (login, registro)
    guestOnly?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: () => (getToken() ? { name: 'tablero' } : { name: 'login' }),
    },
    {
      path: '/probar-api',
      name: 'testing',
      component: () => import('../views/ProbarApi.vue'),
    },
    {
      path: '/tablero-tareas',
      name: 'tablero',
      component: () => import('../views/BoardTasks.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/cuenta',
      name: 'cuenta',
      component: () => import('../views/AccountView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/registro',
      name: 'registro',
      component: () => import('../views/RegisterView.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach((to) => {
  const loggedIn = getToken() !== null
  if (to.meta.requiresAuth && !loggedIn) return { name: 'login' }
  if (to.meta.guestOnly && loggedIn) return { name: 'tablero' }
})

export default router
