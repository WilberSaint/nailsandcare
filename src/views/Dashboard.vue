<template>
  <div class="max-w-2xl mx-auto px-4 py-5 space-y-5">

    <!-- Hero -->
    <div class="rounded-2xl p-5 relative overflow-hidden" style="background:linear-gradient(135deg, var(--p-500) 0%, var(--p-300) 50%, var(--p-600) 100%)">
      <div class="absolute top-4 right-6 opacity-20">
        <Icon name="sparkles" :size="40" color="#fff" />
      </div>
      <div class="absolute bottom-3 right-14 opacity-10">
        <Icon name="diamond" :size="28" color="#fff" />
      </div>
      <p class="text-sm font-medium" style="color:rgba(255,255,255,.85)">Bienvenida</p>
      <h2 class="text-2xl font-bold mt-0.5 text-white" style="text-shadow:0 1px 4px rgba(0,0,0,.15)">{{ config.salonNombre }}</h2>
      <p class="text-sm mt-1" style="color:rgba(255,255,255,.75)">{{ fechaCompleta }}</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 gap-3">
      <div class="card rounded-2xl p-4">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style="background:var(--p-bg)">
          <Icon name="calendar" :size="18" style="color:var(--p-600)" />
        </div>
        <div class="text-2xl font-bold" style="color:var(--p-900)">{{ citasHoy.length }}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-400)">Citas hoy</div>
      </div>
      <div class="card rounded-2xl p-4">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style="background:var(--p-bg)">
          <Icon name="clock" :size="18" style="color:var(--p-600)" />
        </div>
        <div class="text-2xl font-bold" style="color:var(--p-900)">{{ citasSemana.length }}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-400)">Esta semana</div>
      </div>
      <div class="card rounded-2xl p-4">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style="background:var(--p-bg)">
          <Icon name="users" :size="18" style="color:var(--p-600)" />
        </div>
        <div class="text-2xl font-bold" style="color:var(--p-900)">{{ store.clientes.length }}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-400)">Clientes</div>
      </div>
      <div class="card rounded-2xl p-4">
        <div class="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style="background:var(--p-bg)">
          <Icon name="dollar-sign" :size="18" style="color:var(--p-600)" />
        </div>
        <div class="text-2xl font-bold" style="color:var(--p-900)">${{ ingresoHoy }}</div>
        <div class="text-xs mt-0.5" style="color:var(--p-400)">Ingresos hoy</div>
      </div>
    </div>

    <!-- Citas hoy -->
    <div v-if="citasHoy.length > 0" class="card rounded-2xl overflow-hidden">
      <div class="px-4 pt-4 pb-2.5 flex items-center justify-between border-b" style="border-color:var(--p-border); background:var(--p-bg)">
        <div class="flex items-center gap-2">
          <Icon name="calendar" :size="15" style="color:var(--p-600)" />
          <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Citas de hoy</h3>
        </div>
        <RouterLink to="/citas" class="text-xs font-medium flex items-center gap-1" style="color:var(--p-600)">
          Ver todas <Icon name="arrow-right" :size="12" style="color:var(--p-600)" />
        </RouterLink>
      </div>
      <div>
        <div
          v-for="cita in citasHoy"
          :key="cita.id"
          class="px-4 py-3 flex items-center gap-3 border-b last:border-b-0"
          style="border-color:var(--p-border)"
        >
          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:var(--p-bg)">
            <Icon name="nail" :size="18" style="color:var(--p-500)" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold truncate" style="color:var(--p-900)">{{ cita.clienteNombre }}</p>
            <p class="text-xs truncate" style="color:var(--p-400)">{{ cita.servicio }}</p>
          </div>
          <div class="text-right shrink-0">
            <p class="text-sm font-bold" style="color:var(--p-600)">{{ cita.hora }}</p>
            <span class="text-xs px-2 py-0.5 rounded-full" :class="badgeClass(cita.estado)">{{ cita.estado }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Sin citas -->
    <div v-else class="card rounded-2xl p-6 text-center">
      <div class="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center" style="background:var(--p-bg)">
        <Icon name="calendar" :size="24" style="color:var(--p-400)" />
      </div>
      <p class="text-sm" style="color:var(--p-400)">No hay citas para hoy</p>
      <RouterLink to="/citas" class="btn-primary mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm">
        <Icon name="plus" :size="14" color="#fff" /> Nueva cita
      </RouterLink>
    </div>

    <!-- Próximas -->
    <div v-if="citasProximas.length > 0" class="card rounded-2xl overflow-hidden">
      <div class="px-4 pt-4 pb-2.5 border-b flex items-center gap-2" style="border-color:var(--p-border); background:var(--p-bg)">
        <Icon name="clock" :size="15" style="color:var(--p-600)" />
        <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Próximas citas</h3>
      </div>
      <div>
        <div
          v-for="cita in citasProximas.slice(0,3)"
          :key="cita.id"
          class="px-4 py-3 flex items-center gap-3 border-b last:border-b-0"
          style="border-color:var(--p-border)"
        >
          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background:var(--p-bg)">
            <Icon name="sparkles" :size="16" style="color:var(--p-500)" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold truncate" style="color:var(--p-900)">{{ cita.clienteNombre }}</p>
            <p class="text-xs truncate" style="color:var(--p-400)">{{ cita.servicio }}</p>
          </div>
          <div class="text-right shrink-0">
            <p class="text-xs" style="color:var(--p-400)">{{ formatFecha(cita.fecha) }}</p>
            <p class="text-sm font-bold" style="color:var(--p-600)">{{ cita.hora }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Accesos rápidos -->
    <div class="grid grid-cols-2 gap-3">
      <RouterLink to="/citas" class="card rounded-2xl p-4 flex flex-col items-center gap-2 hover:opacity-90 transition-opacity" style="background:var(--p-500); border-color:var(--p-500)">
        <Icon name="calendar" :size="24" color="#fff" />
        <span class="text-sm font-medium text-white">Nueva cita</span>
      </RouterLink>
      <RouterLink to="/cotizaciones" class="card rounded-2xl p-4 flex flex-col items-center gap-2 hover:opacity-90 transition-opacity" style="background:var(--p-900); border-color:var(--p-900)">
        <Icon name="receipt" :size="24" style="color:var(--p-200)" />
        <span class="text-sm font-medium" style="color:var(--p-200)">Cotización</span>
      </RouterLink>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useConfigStore } from '@/stores/config'
import Icon from '@/components/Icon.vue'

const store  = useAppStore()
const config = useConfigStore()

const fechaCompleta = computed(() =>
  new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
)
const today = computed(() => new Date().toISOString().slice(0, 10))

const citasHoy = computed(() =>
  store.citas.filter(c => c.fecha === today.value && c.estado !== 'Cancelada')
    .sort((a, b) => a.hora.localeCompare(b.hora))
)
const citasSemana = computed(() => {
  const now = new Date()
  const start = new Date(now); start.setDate(now.getDate() - now.getDay())
  const end   = new Date(start); end.setDate(start.getDate() + 6)
  return store.citas.filter(c => {
    const d = new Date(c.fecha + 'T00:00:00')
    return d >= start && d <= end && c.estado !== 'Cancelada'
  })
})
const citasProximas = computed(() =>
  store.citas
    .filter(c => c.fecha > today.value && c.estado !== 'Cancelada' && c.estado !== 'Completada')
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora))
)
const ingresoHoy = computed(() =>
  citasHoy.value.filter(c => c.estado === 'Completada')
    .reduce((s, c) => s + (Number(c.precio) || 0), 0)
)

function formatFecha(iso) {
  const [, m, d] = iso.split('-')
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  return `${d} ${meses[parseInt(m)-1]}`
}

function badgeClass(estado) {
  const map = { 'Pendiente':'badge-pending', 'Confirmada':'badge-confirmed', 'Completada':'badge-done', 'Cancelada':'badge-cancelled' }
  return map[estado] || ''
}
</script>
