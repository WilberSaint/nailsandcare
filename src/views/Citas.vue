<template>
  <div class="max-w-2xl mx-auto px-4 py-5 space-y-4">

    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold" style="color:var(--p-900)">Citas</h2>
      <button @click="abrirNueva" class="btn-primary px-4 py-2 rounded-xl text-sm flex items-center gap-1.5">
        <Icon name="plus" :size="15" color="#fff" /> Nueva
      </button>
    </div>

    <!-- Notificación cupón generado -->
    <Transition name="fade">
      <div v-if="notifCupon" class="rounded-xl px-4 py-3 flex items-center gap-3 text-sm font-medium" style="background:#f0faf2; border:1px solid #7a9e7e; color:#3a6e4a">
        <Icon name="gift" :size="18" style="color:#7a9e7e" />
        <span>Se genero un cupon de <strong>{{ notifCupon.label }}</strong> para <strong>{{ notifCupon.nombre }}</strong></span>
        <button @click="notifCupon = null" class="ml-auto shrink-0" style="color:#7a9e7e">
          <Icon name="x" :size="15" />
        </button>
      </div>
    </Transition>

    <!-- Filtros -->
    <div class="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
      <button
        v-for="f in filtros" :key="f.key"
        @click="filtroActivo = f.key"
        class="chip shrink-0"
        :class="filtroActivo === f.key ? 'chip-on' : 'chip-off'"
      >{{ f.label }}</button>
    </div>

    <!-- Lista -->
    <div v-if="citasFiltradas.length > 0" class="space-y-3">
      <div v-for="cita in citasFiltradas" :key="cita.id" class="card rounded-2xl overflow-hidden">
        <div class="p-4">
          <div class="flex items-start gap-3">
            <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style="background:var(--p-bg)">
              <Icon name="nail" :size="20" style="color:var(--p-500)" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <p class="font-semibold" style="color:var(--p-900)">{{ cita.clienteNombre }}</p>
                <span class="text-xs px-2 py-0.5 rounded-full shrink-0" :class="badgeClass(cita.estado)">{{ cita.estado }}</span>
              </div>
              <p class="text-xs mt-0.5 leading-snug" style="color:var(--p-600)">{{ cita.servicio }}</p>
              <div class="flex items-center gap-3 mt-2">
                <span class="flex items-center gap-1 text-xs" style="color:var(--p-400)">
                  <Icon name="calendar" :size="11" /> {{ formatFecha(cita.fecha) }}
                </span>
                <span class="flex items-center gap-1 text-xs" style="color:var(--p-400)">
                  <Icon name="clock" :size="11" /> {{ cita.hora }}
                </span>
                <span v-if="cita.precio" class="flex items-center gap-0.5 text-xs font-semibold" style="color:var(--p-600)">
                  <Icon name="dollar-sign" :size="11" style="color:var(--p-600)" /> {{ cita.precio }}
                </span>
              </div>
              <p v-if="cita.notas" class="text-xs mt-1 italic" style="color:var(--p-400)">{{ cita.notas }}</p>
            </div>
          </div>
        </div>
        <div class="flex border-t" style="border-color:var(--p-border)">
          <button
            v-for="est in estadosSig(cita.estado)" :key="est"
            @click="cambiarEstado(cita.id, est)"
            class="flex-1 py-2 text-xs font-medium transition-opacity hover:opacity-75"
            :class="accionClass(est)"
          >{{ est }}</button>
          <div v-if="estadosSig(cita.estado).length" class="w-px" style="background:var(--p-border)"></div>
          <button @click="editarCita(cita)" class="flex items-center justify-center gap-1 px-4 py-2 text-xs transition-colors" style="color:var(--p-400)">
            <Icon name="edit" :size="13" /> Editar
          </button>
          <div class="w-px" style="background:var(--p-border)"></div>
          <button @click="confirmarEliminar(cita.id)" class="flex items-center justify-center px-4 py-2 transition-colors" style="color:#d97070">
            <Icon name="trash" :size="14" />
          </button>
        </div>
      </div>
    </div>

    <div v-else class="card rounded-2xl p-8 text-center">
      <div class="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center" style="background:var(--p-bg)">
        <Icon name="calendar" :size="24" style="color:var(--p-400)" />
      </div>
      <p class="text-sm" style="color:var(--p-400)">No hay citas para este período</p>
    </div>

    <!-- Modal cita -->
    <Modal v-model="showModal" :title="editando ? 'Editar cita' : 'Nueva cita'">
      <form @submit.prevent="guardarCita" class="space-y-4">
        <div>
          <label class="lumi-label">Cliente *</label>
          <select v-model="form.clienteId" required class="lumi-input" @change="onClienteChange">
            <option value="">Seleccionar cliente...</option>
            <option v-for="c in store.clientes" :key="c.id" :value="c.id">{{ c.nombre }}</option>
          </select>
          <button type="button" @click="showModalCliente = true" class="mt-1 text-xs flex items-center gap-1" style="color:var(--p-600)">
            <Icon name="plus" :size="11" style="color:var(--p-600)" /> Cliente nuevo
          </button>
        </div>

        <div>
          <label class="lumi-label mb-2">Servicio</label>
          <CotizadorUnas v-model="cotizadorVal" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="lumi-label">Fecha *</label>
            <input v-model="form.fecha" type="date" required class="lumi-input" />
          </div>
          <div>
            <label class="lumi-label">Hora *</label>
            <input v-model="form.hora" type="time" required class="lumi-input" />
          </div>
        </div>

        <div>
          <label class="lumi-label">Estado</label>
          <div class="flex flex-wrap gap-2">
            <button v-for="est in ['Pendiente','Confirmada','Completada','Cancelada']" :key="est"
              type="button" @click="form.estado = est" class="chip text-xs"
              :class="form.estado === est ? 'chip-on' : 'chip-off'"
            >{{ est }}</button>
          </div>
        </div>

        <div>
          <label class="lumi-label">Notas</label>
          <textarea v-model="form.notas" rows="2" class="lumi-input resize-none" placeholder="Indicaciones especiales..."></textarea>
        </div>

        <div class="flex gap-3 pt-1">
          <button type="button" @click="showModal = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" :disabled="!cotizadorVal" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">
            {{ editando ? 'Guardar' : 'Agendar cita' }}
          </button>
        </div>
      </form>
    </Modal>

    <!-- Modal cliente rápido -->
    <Modal v-model="showModalCliente" title="Nuevo cliente">
      <form @submit.prevent="guardarClienteRapido" class="space-y-3">
        <div>
          <label class="lumi-label">Nombre *</label>
          <input v-model="clienteForm.nombre" required class="lumi-input" placeholder="Nombre completo" />
        </div>
        <div>
          <label class="lumi-label">Teléfono</label>
          <input v-model="clienteForm.telefono" class="lumi-input" placeholder="+52 000 000 0000" />
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showModalCliente = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">Agregar</button>
        </div>
      </form>
    </Modal>

  </div>
</template>

<script setup>
import { ref, computed, reactive, onUnmounted } from 'vue'
import { useAppStore } from '@/stores/app'
import Modal from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'
import CotizadorUnas from '@/components/CotizadorUnas.vue'

const store = useAppStore()
const filtroActivo   = ref('proximas')
const showModal      = ref(false)
const showModalCliente = ref(false)
const editando       = ref(null)
const cotizadorVal   = ref(null)

const filtros = [
  { key: 'hoy',         label: 'Hoy' },
  { key: 'proximas',    label: 'Próximas' },
  { key: 'todas',       label: 'Todas' },
  { key: 'completadas', label: 'Completadas' },
  { key: 'canceladas',  label: 'Canceladas' },
]

const today = computed(() => new Date().toISOString().slice(0, 10))

const citasFiltradas = computed(() => {
  let list = [...store.citas]
  if (filtroActivo.value === 'hoy')         list = list.filter(c => c.fecha === today.value)
  else if (filtroActivo.value === 'proximas')    list = list.filter(c => c.fecha >= today.value && !['Cancelada','Completada'].includes(c.estado))
  else if (filtroActivo.value === 'completadas') list = list.filter(c => c.estado === 'Completada')
  else if (filtroActivo.value === 'canceladas')  list = list.filter(c => c.estado === 'Cancelada')
  return list.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora))
})

function formatFecha(iso) {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  return `${d} ${meses[parseInt(m)-1]} ${y}`
}
function badgeClass(e) {
  return { 'Pendiente':'badge-pending','Confirmada':'badge-confirmed','Completada':'badge-done','Cancelada':'badge-cancelled' }[e] || ''
}
function estadosSig(e) {
  if (e === 'Pendiente')  return ['Confirmada','Cancelada']
  if (e === 'Confirmada') return ['Completada','Cancelada']
  return []
}
function accionClass(e) {
  return { 'Completada':'badge-done','Cancelada':'badge-cancelled','Confirmada':'badge-confirmed' }[e] || ''
}
const notifCupon = ref(null)
let notifTimer = null

function cambiarEstado(id, estado) {
  if (estado === 'Completada') {
    const cupon = store.completarCita(id)
    if (cupon) {
      clearTimeout(notifTimer)
      const cita = store.citas.find(c => c.id === id)
      const cliente = cita?.clienteId ? store.clientes.find(c => c.id === cita.clienteId) : null
      notifCupon.value = {
        nombre: cliente?.nombre || 'el cliente',
        label: cupon.tipo === 'fijo' ? '$' + cupon.valor : cupon.valor + '%',
      }
      notifTimer = setTimeout(() => { notifCupon.value = null }, 5000)
    }
  } else {
    store.updateCita(id, { estado })
  }
}
function confirmarEliminar(id) { if (confirm('¿Eliminar esta cita?')) store.deleteCita(id) }

const formBase = () => ({ clienteId: '', clienteNombre: '', fecha: today.value, hora: '10:00', estado: 'Pendiente', notas: '' })
const form = reactive(formBase())

function abrirNueva() { editando.value = null; Object.assign(form, formBase()); cotizadorVal.value = null; showModal.value = true }
function editarCita(cita) {
  editando.value = cita.id
  Object.assign(form, { clienteId: cita.clienteId || '', clienteNombre: cita.clienteNombre, fecha: cita.fecha, hora: cita.hora, estado: cita.estado, notas: cita.notas || '' })
  cotizadorVal.value = cita.cotizador || null
  showModal.value = true
}
function onClienteChange() {
  const c = store.clientes.find(c => c.id === form.clienteId)
  if (c) form.clienteNombre = c.nombre
}
function guardarCita() {
  const data = {
    clienteId: form.clienteId, clienteNombre: form.clienteNombre,
    servicio: cotizadorVal.value?.resumen || '', cotizador: cotizadorVal.value,
    precio: cotizadorVal.value?.total || 0, fecha: form.fecha,
    hora: form.hora, estado: form.estado, notas: form.notas,
  }
  if (editando.value) store.updateCita(editando.value, data)
  else store.addCita(data)
  showModal.value = false
}

onUnmounted(() => clearTimeout(notifTimer))

const clienteForm = reactive({ nombre: '', telefono: '' })
function guardarClienteRapido() {
  store.addCliente({ nombre: clienteForm.nombre, telefono: clienteForm.telefono })
  const nuevo = store.clientes[store.clientes.length - 1]
  form.clienteId = nuevo.id; form.clienteNombre = nuevo.nombre
  clienteForm.nombre = ''; clienteForm.telefono = ''
  showModalCliente.value = false
}
</script>
