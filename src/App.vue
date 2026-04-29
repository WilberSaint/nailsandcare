<template>
  <div class="min-h-screen flex flex-col" style="background:var(--p-bgsoft)">

    <!-- Header -->
    <header class="sticky top-0 z-40 border-b" style="background:#fff; border-color:var(--p-border)">
      <div class="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <div
            class="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style="background:linear-gradient(135deg, var(--p-400), var(--p-200), var(--p-500))"
          >
            <Icon name="sparkles" :size="16" color="#fff" />
          </div>
          <div>
            <h1 class="text-sm font-bold leading-none tracking-widest uppercase" style="color:var(--p-600)">
              {{ config.salonNombre }}
            </h1>
            <p class="text-xs leading-none mt-0.5" style="color:var(--p-400)">{{ config.salonSlogan }}</p>
          </div>
        </div>
        <div class="text-xs" style="color:var(--p-400)">{{ todayStr }}</div>
      </div>
    </header>

    <!-- Nav desktop -->
    <div class="hidden md:block border-b" style="background:#fff; border-color:var(--p-border)">
      <NavBar />
    </div>

    <!-- Content -->
    <main class="flex-1 pb-20 md:pb-6">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <!-- Nav mobile bottom -->
    <div class="md:hidden">
      <NavBar />
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { RouterView } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import Icon from '@/components/Icon.vue'
import { useConfigStore } from '@/stores/config'

const config = useConfigStore()

onMounted(() => { config.applyPaletteNow() })

const todayStr = computed(() =>
  new Date().toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
)
</script>
