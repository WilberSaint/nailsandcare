<template>
  <nav
    class="fixed bottom-0 left-0 right-0 z-50 md:static"
    style="background:#fff; border-top:1px solid var(--p-border); box-shadow: 0 -2px 12px rgba(0,0,0,.06)"
  >
    <div class="max-w-2xl mx-auto flex items-center justify-around md:justify-start md:gap-1 md:px-4 md:py-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-link flex flex-col items-center gap-0.5 py-2 px-2 rounded-xl md:flex-row md:gap-2 md:px-3"
        :class="isActive(item.to) ? 'nav-active' : 'nav-idle'"
      >
        <Icon :name="item.icon" :size="20" />
        <span class="text-xs font-medium md:text-sm">{{ item.label }}</span>
      </RouterLink>
    </div>
  </nav>
</template>

<script setup>
import { RouterLink, useRoute } from 'vue-router'
import Icon from '@/components/Icon.vue'

const route = useRoute()

const navItems = [
  { to: '/',             label: 'Inicio',       icon: 'home'      },
  { to: '/citas',        label: 'Citas',        icon: 'calendar'  },
  { to: '/clientes',     label: 'Clientes',     icon: 'users'     },
  { to: '/cotizaciones', label: 'Cotizaciones', icon: 'receipt'   },
  { to: '/servicios',    label: 'Servicios',    icon: 'sparkles'  },
  { to: '/config',       label: 'Config',       icon: 'settings'  },
]

function isActive(to) {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}
</script>

<style scoped>
.nav-link { transition: all .15s; }
.nav-active { color: var(--p-600); background: var(--p-bg); }
.nav-idle   { color: var(--p-400); }
.nav-idle:hover { color: var(--p-600); background: var(--p-bg); }
</style>
