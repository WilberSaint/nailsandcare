<template>
  <div class="max-w-2xl mx-auto px-4 py-5 space-y-4">

    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold" style="color:var(--p-900)">Clientes</h2>
      <button @click="abrirNuevo" class="btn-primary px-4 py-2 rounded-xl text-sm flex items-center gap-1.5">
        <Icon name="plus" :size="15" color="#fff" /> Agregar
      </button>
    </div>

    <!-- Buscador -->
    <div class="relative">
      <span class="absolute left-3 top-1/2 -translate-y-1/2">
        <Icon name="search" :size="16" style="color:var(--p-400)" />
      </span>
      <input v-model="busqueda" type="text" placeholder="Buscar cliente..." class="lumi-input pl-9" />
    </div>

    <!-- Lista -->
    <div v-if="clientesFiltrados.length > 0" class="space-y-3">
      <div v-for="cliente in clientesFiltrados" :key="cliente.id" class="card rounded-2xl p-4">
        <div class="flex items-center gap-3">
          <button
            @click="verDetalle(cliente)"
            class="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
            :style="{ background: colorAvatar(cliente.nombre) }"
          >{{ iniciales(cliente.nombre) }}</button>
          <div class="flex-1 min-w-0">
            <p class="font-semibold" style="color:var(--p-900)">{{ cliente.nombre }}</p>
            <div class="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
              <span v-if="cliente.telefono" class="text-xs flex items-center gap-1" style="color:var(--p-400)">
                <Icon name="info" :size="11" style="color:var(--p-400)" />{{ cliente.telefono }}
              </span>
              <span v-if="cliente.email" class="text-xs" style="color:var(--p-400)">{{ cliente.email }}</span>
            </div>
            <div class="flex items-center gap-3 mt-1">
              <button @click="verDetalle(cliente)" class="flex items-center gap-1 text-xs font-medium" style="color:var(--p-600)">
                <Icon name="calendar" :size="11" style="color:var(--p-500)" />
                {{ citasCliente(cliente.id) }} citas
              </button>
              <button
                v-if="cuponesCount(cliente) > 0"
                @click="verDetalle(cliente)"
                class="flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
                style="background:#f0faf2; color:#3a6e4a"
              >
                <Icon name="gift" :size="11" style="color:#7a9e7e" />
                {{ cuponesCount(cliente) }} cupón{{ cuponesCount(cliente) > 1 ? 'es' : '' }}
              </button>
            </div>
          </div>
          <div class="flex gap-2 shrink-0">
            <button @click="editarCliente(cliente)" class="w-8 h-8 flex items-center justify-center rounded-lg border transition-colors" style="border-color:var(--p-border); color:var(--p-500)">
              <Icon name="edit" :size="14" />
            </button>
            <button @click="confirmarEliminar(cliente.id)" class="w-8 h-8 flex items-center justify-center rounded-lg border transition-colors" style="border-color:#fde8e8; color:#d97070">
              <Icon name="trash" :size="14" />
            </button>
          </div>
        </div>
        <div v-if="cliente.notas" class="mt-2 pt-2 border-t text-xs italic" style="border-color:var(--p-border); color:var(--p-400)">
          {{ cliente.notas }}
        </div>
      </div>
    </div>

    <div v-else class="card rounded-2xl p-8 text-center">
      <div class="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center" style="background:var(--p-bg)">
        <Icon name="users" :size="24" style="color:var(--p-400)" />
      </div>
      <p class="text-sm" style="color:var(--p-400)">
        {{ busqueda ? `Sin resultados para "${busqueda}"` : 'Aun no hay clientes registrados' }}
      </p>
    </div>

    <!-- Modal editar/crear cliente -->
    <Modal v-model="showModal" :title="editando ? 'Editar cliente' : 'Nuevo cliente'">
      <form @submit.prevent="guardar" class="space-y-4">
        <div>
          <label class="lumi-label">Nombre *</label>
          <input v-model="form.nombre" required class="lumi-input" placeholder="Nombre completo" />
        </div>
        <div>
          <label class="lumi-label">Teléfono</label>
          <input v-model="form.telefono" class="lumi-input" placeholder="+52 000 000 0000" />
        </div>
        <div>
          <label class="lumi-label">Email</label>
          <input v-model="form.email" type="email" class="lumi-input" placeholder="correo@ejemplo.com" />
        </div>
        <div>
          <label class="lumi-label">Notas / Preferencias</label>
          <textarea v-model="form.notas" rows="2" class="lumi-input resize-none" placeholder="Preferencias, alergias, diseño favorito..."></textarea>
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showModal = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">{{ editando ? 'Guardar' : 'Agregar' }}</button>
        </div>
      </form>
    </Modal>

    <!-- Modal detalle del cliente -->
    <Modal v-model="showDetalle" :title="clienteDetalle?.nombre || ''">
      <div v-if="clienteDetalle" class="space-y-5">

        <!-- Stats -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl px-3 py-3 text-center" style="background:var(--p-bg); border:1px solid var(--p-border)">
            <p class="text-2xl font-bold" style="color:var(--p-600)">{{ clienteDetalle.citasContador || 0 }}</p>
            <p class="text-xs mt-0.5" style="color:var(--p-400)">citas completadas</p>
          </div>
          <div class="rounded-xl px-3 py-3 text-center" style="background:var(--p-bg); border:1px solid var(--p-border)">
            <p class="text-2xl font-bold" style="color:#3a6e4a">{{ cuponesCount(clienteDetalle) }}</p>
            <p class="text-xs mt-0.5" style="color:var(--p-400)">cupones activos</p>
          </div>
        </div>

        <!-- Progreso fidelidad -->
        <div v-if="progresoDetalle">
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-xs font-semibold" style="color:var(--p-700)">Progreso hacia siguiente cupon</span>
            <span class="text-xs" style="color:var(--p-500)">{{ progresoDetalle.actual }} / {{ progresoDetalle.siguiente }}</span>
          </div>
          <div class="h-2 rounded-full overflow-hidden" style="background:var(--p-border)">
            <div
              class="h-full rounded-full transition-all"
              style="background:var(--p-500)"
              :style="{ width: (progresoDetalle.actual / progresoDetalle.siguiente * 100) + '%' }"
            ></div>
          </div>
          <p class="text-xs mt-1" style="color:var(--p-400)">
            Faltan {{ progresoDetalle.falta }} cita{{ progresoDetalle.falta !== 1 ? 's' : '' }} para un cupon de
            {{ progresoDetalle.regla.tipo === 'fijo' ? '$' + progresoDetalle.regla.valor : progresoDetalle.regla.valor + '%' }}
          </p>
        </div>

        <!-- Cupones disponibles -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <h4 class="text-xs font-bold uppercase tracking-wider" style="color:var(--p-600)">Cupones disponibles</h4>
            <button @click="showAsignarCupon = true" class="text-xs flex items-center gap-1 font-medium" style="color:var(--p-600)">
              <Icon name="plus" :size="11" style="color:var(--p-600)" /> Asignar
            </button>
          </div>
          <div v-if="cuponesActivos.length > 0" class="space-y-2">
            <div
              v-for="cup in cuponesActivos"
              :key="cup.id"
              class="flex items-center gap-3 rounded-xl px-3 py-2.5"
              style="background:#f0faf2; border:1px solid #c3e6cc"
            >
              <Icon name="gift" :size="16" style="color:#7a9e7e" />
              <div class="flex-1 min-w-0">
                <p class="text-sm font-semibold" style="color:#3a6e4a">
                  {{ cup.tipo === 'fijo' ? '-$' + cup.valor : '-' + cup.valor + '%' }}
                </p>
                <p class="text-xs" style="color:#5a8e6a">{{ cup.motivo }}</p>
              </div>
              <p class="text-xs shrink-0" style="color:#7a9e7e">{{ formatFecha(cup.creadoEn) }}</p>
            </div>
          </div>
          <p v-else class="text-xs py-2" style="color:var(--p-400)">Sin cupones disponibles</p>
        </div>

        <!-- Historial de cupones usados -->
        <div v-if="cuponesUsados.length > 0">
          <h4 class="text-xs font-bold uppercase tracking-wider mb-2" style="color:var(--p-600)">Cupones usados</h4>
          <div class="space-y-1.5">
            <div
              v-for="cup in cuponesUsados.slice(0, 3)"
              :key="cup.id"
              class="flex items-center gap-2 text-xs py-1.5 px-2 rounded-lg"
              style="background:var(--p-bg); color:var(--p-400)"
            >
              <Icon name="check" :size="12" style="color:var(--p-400)" />
              <span>{{ cup.tipo === 'fijo' ? '-$' + cup.valor : '-' + cup.valor + '%' }}</span>
              <span class="opacity-60">—</span>
              <span>{{ cup.motivo }}</span>
              <span class="ml-auto shrink-0">{{ formatFecha(cup.usadoEn) }}</span>
            </div>
          </div>
        </div>

        <!-- Historial de citas -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider mb-2" style="color:var(--p-600)">Ultimas citas</h4>
          <div v-if="citasDetalle.length > 0" class="space-y-1.5">
            <div
              v-for="cita in citasDetalle.slice(0, 5)"
              :key="cita.id"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-xs"
              style="background:var(--p-bg); border:1px solid var(--p-border)"
            >
              <span style="color:var(--p-400)">{{ formatFecha(cita.fecha) }}</span>
              <span class="flex-1 truncate" style="color:var(--p-700)">{{ cita.servicio || 'Servicio' }}</span>
              <span class="font-semibold shrink-0" style="color:var(--p-600)">${{ cita.precio || 0 }}</span>
              <span class="px-1.5 py-0.5 rounded-full text-xs shrink-0" :class="badgeClass(cita.estado)">{{ cita.estado }}</span>
            </div>
          </div>
          <p v-else class="text-xs py-2" style="color:var(--p-400)">Sin historial de citas</p>
        </div>

      </div>
    </Modal>

    <!-- Modal asignar cupón manual -->
    <Modal v-model="showAsignarCupon" title="Asignar cupon manual">
      <form @submit.prevent="guardarCuponManual" class="space-y-4">
        <div>
          <label class="lumi-label">Tipo de descuento</label>
          <div class="flex gap-2">
            <button type="button" @click="cuponForm.tipo = 'fijo'" class="chip flex-1"
              :class="cuponForm.tipo === 'fijo' ? 'chip-on' : 'chip-off'">Fijo ($)</button>
            <button type="button" @click="cuponForm.tipo = 'porcentaje'" class="chip flex-1"
              :class="cuponForm.tipo === 'porcentaje' ? 'chip-on' : 'chip-off'">Porcentaje (%)</button>
          </div>
        </div>
        <div>
          <label class="lumi-label">Valor {{ cuponForm.tipo === 'fijo' ? '($)' : '(%)' }} *</label>
          <input v-model.number="cuponForm.valor" type="number" min="1" required class="lumi-input" :placeholder="cuponForm.tipo === 'fijo' ? 'Ej: 50' : 'Ej: 15'" />
        </div>
        <div>
          <label class="lumi-label">Motivo</label>
          <input v-model="cuponForm.motivo" class="lumi-input" placeholder="Cumpleanos, promocion, etc." />
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showAsignarCupon = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">Asignar</button>
        </div>
      </form>
    </Modal>

  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import Modal from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'

const store = useAppStore()
const busqueda  = ref('')
const showModal = ref(false)
const editando  = ref(null)
const showDetalle      = ref(false)
const showAsignarCupon = ref(false)
const clienteDetalle   = ref(null)

const clientesFiltrados = computed(() => {
  const q = busqueda.value.toLowerCase()
  return store.clientes.filter(c =>
    c.nombre.toLowerCase().includes(q) ||
    (c.telefono || '').includes(q) ||
    (c.email || '').toLowerCase().includes(q)
  )
})

function citasCliente(id) { return store.citas.filter(c => c.clienteId === id).length }
function cuponesCount(cliente) { return (cliente.cupones || []).filter(c => !c.usadoEn).length }
function iniciales(nombre) { return nombre.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() }
function formatFecha(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}
function badgeClass(e) {
  return { 'Pendiente':'badge-pending','Confirmada':'badge-confirmed','Completada':'badge-done','Cancelada':'badge-cancelled' }[e] || ''
}

const avatarPalette = ['#d4af37','#9a7a22','#b89b82','#8b3252','#6a9abd','#7a9e7e','#c97f9c','#c4a882']
function colorAvatar(nombre) {
  let h = 0; for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) & 0xfffffff
  return avatarPalette[h % avatarPalette.length]
}

// ── Detalle de cliente ────────────────────────────────────────────────────
// Keep clienteDetalle in sync with the store (coupons change after assignment)
const clienteDetalleVivo = computed(() =>
  clienteDetalle.value ? store.clientes.find(c => c.id === clienteDetalle.value.id) ?? clienteDetalle.value : null
)
const cuponesActivos = computed(() =>
  (clienteDetalleVivo.value?.cupones || []).filter(c => !c.usadoEn)
)
const cuponesUsados = computed(() =>
  (clienteDetalleVivo.value?.cupones || []).filter(c => c.usadoEn).sort((a, b) => b.usadoEn.localeCompare(a.usadoEn))
)
const citasDetalle = computed(() =>
  clienteDetalleVivo.value
    ? store.citas.filter(c => c.clienteId === clienteDetalleVivo.value.id).sort((a, b) => b.fecha.localeCompare(a.fecha))
    : []
)
const progresoDetalle = computed(() =>
  clienteDetalleVivo.value ? store.progresoFidelidad(clienteDetalleVivo.value.id) : null
)

function verDetalle(cliente) {
  clienteDetalle.value = cliente
  showDetalle.value = true
}

// ── Cupón manual ──────────────────────────────────────────────────────────
const cuponFormBase = () => ({ tipo: 'fijo', valor: null, motivo: '' })
const cuponForm = reactive(cuponFormBase())

function guardarCuponManual() {
  if (!clienteDetalle.value || !cuponForm.valor) return
  store.asignarCupon(clienteDetalle.value.id, {
    tipo: cuponForm.tipo,
    valor: cuponForm.valor,
    motivo: cuponForm.motivo || 'Manual',
  })
  Object.assign(cuponForm, cuponFormBase())
  showAsignarCupon.value = false
}

// ── CRUD cliente ──────────────────────────────────────────────────────────
const formBase = () => ({ nombre: '', telefono: '', email: '', notas: '' })
const form = reactive(formBase())

function abrirNuevo() { editando.value = null; Object.assign(form, formBase()); showModal.value = true }
function editarCliente(c) {
  editando.value = c.id
  Object.assign(form, { nombre: c.nombre, telefono: c.telefono || '', email: c.email || '', notas: c.notas || '' })
  showModal.value = true
}
function guardar() {
  if (editando.value) { store.updateCliente(editando.value, { ...form }) }
  else { store.addCliente({ ...form }) }
  showModal.value = false
}
function confirmarEliminar(id) { if (confirm('¿Eliminar este cliente?')) store.deleteCliente(id) }
</script>
