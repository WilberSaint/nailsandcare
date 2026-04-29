<template>
  <div class="max-w-2xl mx-auto px-4 py-5 space-y-4">

    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold" style="color:var(--p-900)">Cotizaciones</h2>
      <button @click="abrirNueva" class="btn-primary px-4 py-2 rounded-xl text-sm flex items-center gap-1.5">
        <Icon name="plus" :size="15" color="#fff" /> Nueva
      </button>
    </div>

    <!-- Lista -->
    <div v-if="store.cotizaciones.length > 0" class="space-y-3">
      <div v-for="cot in cotizacionesOrdenadas" :key="cot.id" class="card rounded-2xl overflow-hidden">
        <div class="p-4">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-semibold" style="color:var(--p-900)">{{ cot.clienteNombre }}</p>
              <p class="text-xs mt-0.5 flex items-center gap-1" style="color:var(--p-400)">
                <Icon name="clock" :size="11" /> {{ formatFecha(cot.createdAt) }}
              </p>
              <p v-if="cot.resumen" class="text-xs mt-1 leading-relaxed" style="color:var(--p-600)">{{ cot.resumen }}</p>
            </div>
            <div class="text-right shrink-0">
              <p class="text-xl font-bold" style="color:var(--p-600)">${{ cot.totalFinal ?? cot.total }}</p>
              <p v-if="cot.cuponAplicado" class="text-xs" style="color:#7a9e7e">-${{ cot.cuponAplicado.descuento }} cupón</p>
              <span class="text-xs px-2 py-0.5 rounded-full" :class="cotBadge(cot.estado)">{{ cot.estado }}</span>
            </div>
          </div>
          <div v-if="cot.notas" class="mt-2 pt-2 border-t text-xs italic" style="border-color:var(--p-border); color:var(--p-400)">
            {{ cot.notas }}
          </div>
        </div>
        <div class="flex border-t" style="border-color:var(--p-border)">
          <button @click="convertirACita(cot)" class="flex-1 py-2.5 flex items-center justify-center gap-1 text-xs font-medium transition-colors hover:opacity-75" style="color:var(--p-600)">
            <Icon name="arrow-right" :size="13" style="color:var(--p-600)" /> Agendar
          </button>
          <div class="w-px" style="background:var(--p-border)"></div>
          <button @click="enviarWhatsApp(cot)" class="flex-1 py-2.5 flex items-center justify-center gap-1 text-xs font-medium transition-colors hover:opacity-75" style="color:#25d366">
            <Icon name="send" :size="13" style="color:#25d366" /> WhatsApp
          </button>
          <div class="w-px" style="background:var(--p-border)"></div>
          <button @click="editarCot(cot)" class="flex-1 py-2.5 flex items-center justify-center gap-1 text-xs transition-colors" style="color:var(--p-400)">
            <Icon name="edit" :size="13" /> Editar
          </button>
          <div class="w-px" style="background:var(--p-border)"></div>
          <button @click="confirmarEliminar(cot.id)" class="flex-1 py-2.5 flex items-center justify-center text-xs transition-colors" style="color:#d97070">
            <Icon name="trash" :size="14" />
          </button>
        </div>
      </div>
    </div>

    <div v-else class="card rounded-2xl p-8 text-center">
      <div class="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center" style="background:var(--p-bg)">
        <Icon name="receipt" :size="24" style="color:var(--p-400)" />
      </div>
      <p class="text-sm" style="color:var(--p-400)">Aún no hay cotizaciones</p>
    </div>

    <!-- Modal cotización -->
    <Modal v-model="showModal" :title="editando ? 'Editar cotización' : 'Nueva cotización'">
      <form @submit.prevent="guardar" class="space-y-5">

        <!-- Cliente -->
        <div>
          <label class="lumi-label">Cliente *</label>
          <select v-model="form.clienteId" required class="lumi-input" @change="onClienteChange">
            <option value="">Seleccionar...</option>
            <option value="__publico__">Publico general / Sin registrar</option>
            <option v-for="c in store.clientes" :key="c.id" :value="c.id">{{ c.nombre }}</option>
          </select>
          <div v-if="form.clienteId === '__publico__'" class="mt-2">
            <input v-model="form.clienteNombreLibre" class="lumi-input" placeholder="Nombre o alias (opcional)" />
          </div>
          <button v-if="form.clienteId !== '__publico__'" type="button" @click="showModalCliente = true" class="mt-1 text-xs flex items-center gap-1" style="color:var(--p-600)">
            <Icon name="plus" :size="11" style="color:var(--p-600)" /> Cliente nuevo
          </button>
        </div>

        <!-- Servicio -->
        <div>
          <label class="lumi-label mb-2">Servicio de uñas</label>
          <CotizadorUnas v-model="cotizadorVal" />
        </div>

        <!-- Cupón — solo clientes registrados -->
        <div v-if="cuponesDisponibles.length > 0">
          <label class="lumi-label">Cupón de descuento</label>
          <select v-model="form.cuponId" class="lumi-input">
            <option value="">Sin cupón</option>
            <option v-for="cup in cuponesDisponibles" :key="cup.id" :value="cup.id">
              {{ cup.tipo === 'fijo' ? '-$' + cup.valor : '-' + cup.valor + '%' }} — {{ cup.motivo }}
            </option>
          </select>
          <!-- Resumen con descuento -->
          <div v-if="form.cuponId && cotizadorVal" class="mt-2 rounded-xl px-3 py-2.5 text-sm space-y-1" style="background:var(--p-bg); border:1px solid var(--p-border)">
            <div class="flex justify-between" style="color:var(--p-700)">
              <span>Subtotal</span><span>${{ cotizadorVal.total }}</span>
            </div>
            <div class="flex justify-between" style="color:#7a9e7e">
              <span>Descuento cupón</span><span>-${{ descuentoCupon }}</span>
            </div>
            <div class="flex justify-between font-bold border-t pt-1" style="border-color:var(--p-border); color:var(--p-900)">
              <span>Total final</span><span>${{ totalFinalCon }}</span>
            </div>
          </div>
          <p v-else-if="!cotizadorVal" class="text-xs mt-1" style="color:var(--p-400)">Selecciona el servicio primero para ver el descuento</p>
        </div>
        <div v-else-if="form.clienteId && form.clienteId !== '__publico__' && cuponesDisponibles.length === 0" class="text-xs py-2 px-3 rounded-xl" style="background:var(--p-bg); color:var(--p-400)">
          Este cliente no tiene cupones disponibles
        </div>
        <div v-else-if="form.clienteId === '__publico__'" class="text-xs py-2 px-3 rounded-xl flex items-center gap-1.5" style="background:var(--p-bg); color:var(--p-400)">
          <Icon name="info" :size="13" /> Registra al cliente para usar cupones
        </div>

        <!-- Notas -->
        <div>
          <label class="lumi-label">Notas</label>
          <textarea v-model="form.notas" rows="2" class="lumi-input resize-none" placeholder="Descuentos, condiciones, observaciones..."></textarea>
        </div>

        <!-- Estado -->
        <div>
          <label class="lumi-label">Estado</label>
          <div class="flex gap-2 flex-wrap">
            <button v-for="est in ['Pendiente','Enviada','Aceptada','Rechazada']" :key="est"
              type="button" @click="form.estado = est" class="chip text-xs"
              :class="form.estado === est ? 'chip-on' : 'chip-off'"
            >{{ est }}</button>
          </div>
        </div>

        <div class="flex gap-3 pt-1">
          <button type="button" @click="showModal = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" :disabled="!cotizadorVal || !form.clienteId" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">
            {{ editando ? 'Guardar' : 'Crear cotización' }}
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
import { ref, computed, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import { useConfigStore } from '@/stores/config'
import Modal from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'
import CotizadorUnas from '@/components/CotizadorUnas.vue'

const store  = useAppStore()
const config = useConfigStore()
const showModal = ref(false)
const showModalCliente = ref(false)
const editando = ref(null)
const cotizadorVal = ref(null)

const cotizacionesOrdenadas = computed(() =>
  [...store.cotizaciones].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
)
function cotBadge(e) {
  return { 'Pendiente':'badge-pending','Enviada':'badge-sent','Aceptada':'badge-accepted','Rechazada':'badge-cancelled' }[e] || ''
}
function formatFecha(iso) {
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
}

const formBase = () => ({ clienteId: '', clienteNombre: '', clienteNombreLibre: '', cuponId: '', notas: '', estado: 'Pendiente' })
const form = reactive(formBase())

// Cupones disponibles del cliente seleccionado
const cuponesDisponibles = computed(() => {
  if (!form.clienteId || form.clienteId === '__publico__') return []
  return store.getCuponesDisponibles(form.clienteId)
})

// Cupón actualmente seleccionado
const cuponSeleccionado = computed(() =>
  form.cuponId ? cuponesDisponibles.value.find(c => c.id === form.cuponId) ?? null : null
)

// Descuento calculado
const descuentoCupon = computed(() =>
  cuponSeleccionado.value && cotizadorVal.value
    ? store.calcularDescuento(cuponSeleccionado.value, cotizadorVal.value.total)
    : 0
)

const totalFinalCon = computed(() =>
  cotizadorVal.value ? cotizadorVal.value.total - descuentoCupon.value : 0
)

function abrirNueva() {
  editando.value = null
  Object.assign(form, formBase())
  cotizadorVal.value = null
  showModal.value = true
}
function editarCot(cot) {
  editando.value = cot.id
  Object.assign(form, {
    clienteId: cot.clienteId || (cot.clienteNombre ? '__publico__' : ''),
    clienteNombre: cot.clienteNombre,
    clienteNombreLibre: !cot.clienteId ? cot.clienteNombre : '',
    cuponId: '',
    notas: cot.notas || '',
    estado: cot.estado,
  })
  cotizadorVal.value = cot.cotizador || null
  showModal.value = true
}
function onClienteChange() {
  form.cuponId = ''
  if (form.clienteId === '__publico__') {
    form.clienteNombre = ''
    return
  }
  const c = store.clientes.find(c => c.id === form.clienteId)
  if (c) form.clienteNombre = c.nombre
}
function guardar() {
  if (!cotizadorVal.value) return

  // Resolver nombre del cliente
  let clienteId = form.clienteId === '__publico__' ? null : form.clienteId
  let clienteNombre = form.clienteId === '__publico__'
    ? (form.clienteNombreLibre.trim() || 'Publico general')
    : form.clienteNombre

  // Aplicar cupón
  let cuponAplicado = null
  if (cuponSeleccionado.value && clienteId) {
    const descuento = descuentoCupon.value
    cuponAplicado = { id: cuponSeleccionado.value.id, tipo: cuponSeleccionado.value.tipo, valor: cuponSeleccionado.value.valor, descuento }
    if (!editando.value) {
      store.marcarCuponUsado(clienteId, cuponSeleccionado.value.id)
    }
  }

  const totalFinal = cuponAplicado ? totalFinalCon.value : cotizadorVal.value.total

  const data = {
    clienteId,
    clienteNombre,
    cotizador: cotizadorVal.value,
    resumen: cotizadorVal.value.resumen,
    total: cotizadorVal.value.total,
    totalFinal,
    cuponAplicado,
    notas: form.notas,
    estado: form.estado,
  }
  if (editando.value) store.updateCotizacion(editando.value, data)
  else store.addCotizacion(data)
  showModal.value = false
}
function confirmarEliminar(id) { if (confirm('Eliminar esta cotizacion?')) store.deleteCotizacion(id) }
function convertirACita(cot) {
  store.addCita({
    clienteId: cot.clienteId,
    clienteNombre: cot.clienteNombre,
    servicio: cot.resumen,
    cotizador: cot.cotizador,
    fecha: new Date().toISOString().slice(0,10),
    hora: '10:00',
    precio: cot.totalFinal ?? cot.total,
    estado: 'Pendiente',
    notas: cot.notas || '',
  })
  store.updateCotizacion(cot.id, { estado: 'Aceptada' })
  alert('Cita creada. Ajusta fecha y hora en la seccion Citas.')
}

// ── WhatsApp ──────────────────────────────────────────────────────────────
function enviarWhatsApp(cot) {
  const salonNombre = config.salonNombre || 'Lumibeauty Room'
  const fecha = formatFecha(cot.createdAt)
  const lines = []

  lines.push(salonNombre.toUpperCase() + ' - Cotizacion')
  lines.push('')
  lines.push('Cliente: ' + cot.clienteNombre)
  lines.push('Fecha: ' + fecha)
  lines.push('')
  lines.push('SERVICIO:')

  const cz = cot.cotizador
  if (cz) {
    lines.push(cz.tecnicaNombre + ' - ' + cz.largoLabel + ': $' + cz.precioBase)
    if (cz.tonosExtra > 0) {
      lines.push('Tonos extra x' + cz.tonosExtra + ': +$' + (cz.tonosExtra * store.precioTonoExtra))
    }
    if (cz.cambioForma) {
      lines.push('Cambio de forma: +$' + store.precioCambioForma)
    }
    if (cz.decoUnas) {
      store.decoraciones.forEach(d => {
        const qty = cz.decoUnas[d.id]
        if (qty > 0) lines.push(d.nombre + ' x' + qty + ' una(s): +$' + qty * d.precio)
      })
    }
    if (cz.retiroUnas) {
      ;[...store.retiros, ...store.reposiciones].forEach(r => {
        const qty = cz.retiroUnas[r.id]
        if (qty > 0) lines.push(r.nombre + ' x' + qty + ': +$' + qty * r.precio)
      })
    }
  }

  lines.push('')
  if (cot.cuponAplicado) {
    lines.push('Subtotal: $' + cot.total)
    lines.push('Descuento aplicado: -$' + cot.cuponAplicado.descuento)
    lines.push('TOTAL: $' + cot.totalFinal)
  } else {
    lines.push('TOTAL: $' + (cot.totalFinal ?? cot.total))
  }

  if (cot.notas) {
    lines.push('')
    lines.push('Notas: ' + cot.notas)
  }

  lines.push('')
  lines.push(salonNombre)

  const texto = lines.join('\n')
  const encoded = encodeURIComponent(texto)

  // Buscar teléfono del cliente registrado
  const cliente = cot.clienteId ? store.clientes.find(c => c.id === cot.clienteId) : null
  const telefono = cliente?.telefono ? cliente.telefono.replace(/\D/g, '') : ''

  const url = telefono
    ? `https://wa.me/${telefono}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`

  window.open(url, '_blank')
}

const clienteForm = reactive({ nombre: '', telefono: '' })
function guardarClienteRapido() {
  store.addCliente({ nombre: clienteForm.nombre, telefono: clienteForm.telefono })
  const nuevo = store.clientes[store.clientes.length - 1]
  form.clienteId = nuevo.id
  form.clienteNombre = nuevo.nombre
  clienteForm.nombre = ''
  clienteForm.telefono = ''
  showModalCliente.value = false
}
</script>
