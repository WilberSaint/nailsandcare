import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/',             name: 'Dashboard',    component: () => import('@/views/Dashboard.vue') },
  { path: '/citas',        name: 'Citas',        component: () => import('@/views/Citas.vue') },
  { path: '/clientes',     name: 'Clientes',     component: () => import('@/views/Clientes.vue') },
  { path: '/cotizaciones', name: 'Cotizaciones', component: () => import('@/views/Cotizaciones.vue') },
  { path: '/servicios',    name: 'Servicios',    component: () => import('@/views/Servicios.vue') },
  { path: '/config',       name: 'Config',       component: () => import('@/views/Config.vue') },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
})
