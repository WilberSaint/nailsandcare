<template>
  <div class="max-w-2xl mx-auto px-4 py-5 space-y-5">

    <h2 class="text-xl font-bold" style="color:var(--p-900)">Configuración</h2>

    <!-- ── BRAND / SALÓN ──────────────────────────────────────── -->
    <section class="card overflow-hidden">
      <div class="px-4 py-3 border-b flex items-center gap-2" style="border-color:var(--p-border); background:var(--p-bg)">
        <Icon name="sparkles" :size="16" style="color:var(--p-600)" />
        <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Identidad del salón</h3>
      </div>
      <div class="p-4 space-y-4">
        <div>
          <label class="lumi-label">Nombre del salón</label>
          <input v-model="config.salonNombre" class="lumi-input" placeholder="Lumibeauty Room" />
        </div>
        <div>
          <label class="lumi-label">Subtítulo / Slogan</label>
          <input v-model="config.salonSlogan" class="lumi-input" placeholder="nail studio" />
        </div>
      </div>
    </section>

    <!-- ── COLOR PRIMARIO ─────────────────────────────────────── -->
    <section class="card overflow-hidden">
      <div class="px-4 py-3 border-b flex items-center gap-2" style="border-color:var(--p-border); background:var(--p-bg)">
        <Icon name="palette" :size="16" style="color:var(--p-600)" />
        <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Color principal</h3>
      </div>
      <div class="p-4 space-y-4">

        <!-- Presets -->
        <div>
          <label class="lumi-label mb-2">Paletas predefinidas</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="preset in presets"
              :key="preset.color"
              type="button"
              @click="aplicarColor(preset.color)"
              class="flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs font-medium transition-all"
              :style="config.primaryColor === preset.color
                ? `border-color:${preset.color}; background:${preset.color}20`
                : 'border-color:#e8e0d0; background:#fff'"
            >
              <span
                class="w-4 h-4 rounded-full shrink-0 border border-white shadow-sm"
                :style="`background:${preset.color}`"
              ></span>
              <span :style="config.primaryColor === preset.color ? `color:${preset.color}` : 'color:#666'">
                {{ preset.nombre }}
              </span>
            </button>
          </div>
        </div>

        <!-- Color picker personalizado -->
        <div>
          <label class="lumi-label">Color personalizado</label>
          <div class="flex items-center gap-3">
            <div class="relative w-12 h-12 rounded-xl overflow-hidden border-2 cursor-pointer shrink-0" :style="`border-color:var(--p-500)`">
              <input
                v-model="colorInput"
                type="color"
                class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                @input="onColorInput"
              />
              <div class="w-full h-full" :style="`background:${colorInput}`"></div>
            </div>
            <div class="flex-1">
              <input
                v-model="colorHex"
                type="text"
                class="lumi-input font-mono uppercase"
                placeholder="#d4af37"
                maxlength="7"
                @blur="onHexBlur"
                @keydown.enter="onHexBlur"
              />
            </div>
            <button @click="aplicarColor(colorHex)" class="btn-primary px-4 py-2.5 rounded-xl text-sm shrink-0">
              Aplicar
            </button>
          </div>
        </div>

        <!-- Preview de la paleta generada -->
        <div>
          <label class="lumi-label mb-2">Vista previa de paleta</label>
          <div class="flex gap-1 rounded-xl overflow-hidden h-8">
            <div v-for="shade in palettePreview" :key="shade.k" class="flex-1 h-full" :style="`background:${shade.v}`" :title="shade.k"></div>
          </div>
          <div class="flex gap-1 mt-1">
            <span v-for="shade in palettePreviewLabels" :key="shade" class="flex-1 text-center text-xs" style="color:#aaa">{{ shade }}</span>
          </div>
        </div>

      </div>
    </section>

    <!-- ── RESPALDO Y RESTAURACIÓN ────────────────────────────── -->
    <section class="card overflow-hidden">
      <div class="px-4 py-3 border-b flex items-center gap-2" style="border-color:var(--p-border); background:var(--p-bg)">
        <Icon name="hard-drive" :size="16" style="color:var(--p-600)" />
        <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Respaldo de datos</h3>
      </div>
      <div class="p-4 space-y-3">

        <p class="text-sm" style="color:var(--p-700)">
          Exporta todos tus datos (citas, clientes, cotizaciones, servicios y configuración) a un archivo JSON. Puedes importarlo en cualquier momento para restaurar.
        </p>

        <!-- Exportar -->
        <button @click="exportarBackup" class="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-opacity hover:opacity-90" style="background:var(--p-500);color:#fff">
          <Icon name="download" :size="18" color="#fff" />
          Descargar respaldo (.json)
        </button>

        <!-- Importar -->
        <div
          class="relative border-2 border-dashed rounded-xl p-4 text-center transition-colors cursor-pointer"
          :style="dragOver
            ? 'border-color:var(--p-500); background:var(--p-bg)'
            : 'border-color:var(--p-border); background:#fff'"
          @dragover.prevent="dragOver = true"
          @dragleave="dragOver = false"
          @drop.prevent="onDrop"
          @click="$refs.fileInput.click()"
        >
          <Icon name="upload" :size="24" style="color:var(--p-400)" class="mx-auto mb-2" />
          <p class="text-sm font-medium" style="color:var(--p-700)">Importar respaldo</p>
          <p class="text-xs mt-0.5" style="color:var(--p-400)">Haz clic o arrastra un archivo .json</p>
          <input ref="fileInput" type="file" accept=".json" class="hidden" @change="onFileChange" />
        </div>

        <!-- Mensaje resultado -->
        <Transition name="fade">
          <div
            v-if="backupMsg"
            class="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium"
            :style="backupOk
              ? 'background:#f0fdf4; color:#5a9e6a'
              : 'background:#fff1f1; color:#d97070'"
          >
            <Icon :name="backupOk ? 'check' : 'alert-circle'" :size="16" />
            {{ backupMsg }}
          </div>
        </Transition>

      </div>
    </section>

    <!-- ── CUPONERA AUTOMÁTICA ──────────────────────────────────── -->
    <section class="card overflow-hidden">
      <div class="px-4 py-3 border-b flex items-center gap-2" style="border-color:var(--p-border); background:var(--p-bg)">
        <Icon name="gift" :size="16" style="color:var(--p-600)" />
        <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Cuponera automatica</h3>
      </div>
      <div class="p-4 space-y-3">
        <p class="text-sm" style="color:var(--p-700)">
          Define cuando se genera un cupon automatico al completar citas. Puedes tener varias reglas activas.
        </p>

        <!-- Lista de reglas -->
        <div class="space-y-2">
          <div
            v-for="(regla, i) in store.reglasAuto"
            :key="regla.id"
            class="flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-colors"
            :style="regla.activa ? 'border-color:var(--p-500); background:var(--p-bg)' : 'border-color:var(--p-border); background:#fff; opacity:0.6'"
          >
            <!-- Toggle activa -->
            <button
              type="button"
              @click="store.reglasAuto[i].activa = !store.reglasAuto[i].activa"
              class="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all"
              :style="regla.activa ? 'background:var(--p-500);border-color:var(--p-500)' : 'background:#fff;border-color:var(--p-border)'"
            >
              <Icon v-if="regla.activa" name="check" :size="11" color="#fff" />
            </button>

            <!-- Descripción -->
            <div class="flex-1 min-w-0 text-sm" style="color:var(--p-900)">
              Cada <strong>{{ regla.cada }}</strong> citas →
              <span style="color:var(--p-600)">cupon de {{ regla.tipo === 'fijo' ? '$' + regla.valor : regla.valor + '%' }}</span>
            </div>

            <!-- Editar -->
            <button @click="editarRegla(i)" class="w-7 h-7 flex items-center justify-center rounded-lg border shrink-0" style="border-color:var(--p-border); color:var(--p-500)">
              <Icon name="edit" :size="13" />
            </button>

            <!-- Eliminar -->
            <button @click="eliminarRegla(i)" class="w-7 h-7 flex items-center justify-center rounded-lg border shrink-0" style="border-color:#fde8e8; color:#d97070">
              <Icon name="trash" :size="13" />
            </button>
          </div>

          <div v-if="store.reglasAuto.length === 0" class="text-sm py-2 text-center rounded-xl" style="color:var(--p-400); background:var(--p-bg)">
            Sin reglas configuradas
          </div>
        </div>

        <button @click="abrirNuevaRegla" class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-colors hover:opacity-80" style="border-color:var(--p-border); color:var(--p-600)">
          <Icon name="plus" :size="14" style="color:var(--p-600)" /> Agregar regla
        </button>
      </div>
    </section>

    <!-- ── RESET GENERAL ──────────────────────────────────────── -->
    <section class="card overflow-hidden">
      <div class="px-4 py-3 border-b flex items-center gap-2" style="border-color:var(--p-border); background:var(--p-bg)">
        <Icon name="refresh-cw" :size="16" style="color:var(--p-600)" />
        <h3 class="text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">Restablecer catálogo</h3>
      </div>
      <div class="p-4">
        <p class="text-sm mb-3" style="color:var(--p-700)">
          Restaura los precios y decoraciones a los valores originales de Lumibeauty Room. No afecta citas, clientes ni cotizaciones.
        </p>
        <button @click="showResetCatalogo = true" class="btn-outline w-full py-2.5 rounded-xl text-sm">
          Restaurar precios por defecto
        </button>
      </div>
    </section>

    <!-- Modal regla cuponera -->
    <Modal v-model="showReglaModal" :title="reglaEditIdx !== null ? 'Editar regla' : 'Nueva regla'">
      <form @submit.prevent="guardarRegla" class="space-y-4">
        <div>
          <label class="lumi-label">Cada cuantas citas *</label>
          <input v-model.number="reglaForm.cada" type="number" min="1" required class="lumi-input" placeholder="Ej: 5" />
          <p class="text-xs mt-1" style="color:var(--p-400)">Se genera el cupon al completar este numero de citas</p>
        </div>
        <div>
          <label class="lumi-label">Tipo de descuento</label>
          <div class="flex gap-2">
            <button type="button" @click="reglaForm.tipo = 'fijo'" class="chip flex-1"
              :class="reglaForm.tipo === 'fijo' ? 'chip-on' : 'chip-off'">Fijo ($)</button>
            <button type="button" @click="reglaForm.tipo = 'porcentaje'" class="chip flex-1"
              :class="reglaForm.tipo === 'porcentaje' ? 'chip-on' : 'chip-off'">Porcentaje (%)</button>
          </div>
        </div>
        <div>
          <label class="lumi-label">Valor {{ reglaForm.tipo === 'fijo' ? '($)' : '(%)' }} *</label>
          <input v-model.number="reglaForm.valor" type="number" min="1" required class="lumi-input" :placeholder="reglaForm.tipo === 'fijo' ? 'Ej: 50' : 'Ej: 15'" />
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showReglaModal = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">Guardar</button>
        </div>
      </form>
    </Modal>

    <!-- Modal confirmar reset catálogo -->
    <Modal v-model="showResetCatalogo" title="Restaurar catálogo">
      <div class="space-y-4">
        <p class="text-sm" style="color:var(--p-700)">¿Restaurar todos los precios y decoraciones a los valores originales? Esta acción no se puede deshacer.</p>
        <div class="flex gap-3">
          <button @click="showResetCatalogo = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button @click="resetCatalogo" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">Restaurar</button>
        </div>
      </div>
    </Modal>

    <!-- Modal confirmar importar -->
    <Modal v-model="showConfirmImport" title="Confirmar importación">
      <div class="space-y-4">
        <p class="text-sm" style="color:var(--p-700)">
          Se reemplazarán <strong>todos</strong> los datos actuales con los del archivo de respaldo. Esta acción no se puede deshacer.
        </p>
        <div class="flex gap-3">
          <button @click="showConfirmImport = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button @click="confirmarImport" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">Sí, importar</button>
        </div>
      </div>
    </Modal>

  </div>
</template>

<script setup>
import { ref, computed, watch, reactive } from 'vue'
import { useConfigStore, generatePalette } from '@/stores/config'
import { useAppStore } from '@/stores/app'
import Modal from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'

const config = useConfigStore()
const store  = useAppStore()

const colorInput = ref(config.primaryColor)
const colorHex   = ref(config.primaryColor)
const dragOver   = ref(false)
const backupMsg  = ref('')
const backupOk   = ref(true)
const showResetCatalogo = ref(false)
const showConfirmImport = ref(false)
let pendingImportData = null

// Sincronizar con el store
watch(() => config.primaryColor, v => { colorInput.value = v; colorHex.value = v })

function onColorInput(e) {
  colorHex.value = e.target.value
}

function onHexBlur() {
  const val = colorHex.value.trim()
  if (/^#[0-9a-fA-F]{6}$/.test(val)) {
    colorInput.value = val
    aplicarColor(val)
  }
}

function aplicarColor(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return
  config.primaryColor = hex
  colorInput.value = hex
  colorHex.value = hex
}

// Paleta preview
const palettePreview = computed(() => {
  const p = generatePalette(colorInput.value)
  return ['50','100','200','300','400','500','600','700','800','900'].map(k => ({ k, v: p[k] }))
})
const palettePreviewLabels = ['50','100','200','300','400','500','600','700','800','900']

// Presets de color
const presets = [
  { nombre: 'Dorado',      color: '#d4af37' },
  { nombre: 'Rosa glam',   color: '#d4618a' },
  { nombre: 'Malva',       color: '#9b72aa' },
  { nombre: 'Coral',       color: '#e07060' },
  { nombre: 'Champagne',   color: '#c4a882' },
  { nombre: 'Nude',        color: '#b89b82' },
  { nombre: 'Rosado',      color: '#c97f9c' },
  { nombre: 'Azul pastel', color: '#6a9abd' },
  { nombre: 'Verde sage',  color: '#7a9e7e' },
  { nombre: 'Borgoña',     color: '#8b3252' },
]

// ── BACKUP EXPORT ─────────────────────────────────────────────────────────
function exportarBackup() {
  const data = {
    version: 1,
    fecha: new Date().toISOString(),
    config: {
      primaryColor: config.primaryColor,
      salonNombre:  config.salonNombre,
      salonSlogan:  config.salonSlogan,
    },
    tecnicas:       JSON.parse(JSON.stringify(store.tecnicas)),
    decoraciones:   JSON.parse(JSON.stringify(store.decoraciones)),
    retiros:        JSON.parse(JSON.stringify(store.retiros)),
    reposiciones:   JSON.parse(JSON.stringify(store.reposiciones)),
    precioTonoExtra:   store.precioTonoExtra,
    precioCambioForma: store.precioCambioForma,
    categoriasExtra:   JSON.parse(JSON.stringify(store.categoriasExtra)),
    clientes:     JSON.parse(JSON.stringify(store.clientes)),
    citas:        JSON.parse(JSON.stringify(store.citas)),
    cotizaciones: JSON.parse(JSON.stringify(store.cotizaciones)),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  const fecha = new Date().toISOString().slice(0, 10)
  a.href     = url
  a.download = `lumibeauty-respaldo-${fecha}.json`
  a.click()
  URL.revokeObjectURL(url)

  backupOk.value  = true
  backupMsg.value = 'Respaldo descargado correctamente'
  setTimeout(() => backupMsg.value = '', 3000)
}

// ── BACKUP IMPORT ─────────────────────────────────────────────────────────
function onDrop(e) {
  dragOver.value = false
  const file = e.dataTransfer.files[0]
  if (file) leerArchivo(file)
}

function onFileChange(e) {
  const file = e.target.files[0]
  if (file) leerArchivo(file)
  e.target.value = ''
}

function leerArchivo(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      if (!data.version || !data.citas) throw new Error('Archivo inválido')
      pendingImportData = data
      showConfirmImport.value = true
    } catch {
      backupOk.value  = false
      backupMsg.value = 'El archivo no es un respaldo válido'
      setTimeout(() => backupMsg.value = '', 3000)
    }
  }
  reader.readAsText(file)
}

function confirmarImport() {
  const data = pendingImportData
  if (!data) return

  // Restaurar config
  if (data.config?.primaryColor) aplicarColor(data.config.primaryColor)
  if (data.config?.salonNombre)  config.salonNombre = data.config.salonNombre
  if (data.config?.salonSlogan)  config.salonSlogan = data.config.salonSlogan

  // Restaurar catálogo
  if (data.tecnicas)     store.tecnicas.splice(0, store.tecnicas.length, ...data.tecnicas)
  if (data.decoraciones) store.decoraciones.splice(0, store.decoraciones.length, ...data.decoraciones)
  if (data.retiros)      store.retiros.splice(0, store.retiros.length, ...data.retiros)
  if (data.reposiciones) store.reposiciones.splice(0, store.reposiciones.length, ...data.reposiciones)
  if (data.precioTonoExtra   != null) store.precioTonoExtra    = data.precioTonoExtra
  if (data.precioCambioForma != null) store.precioCambioForma  = data.precioCambioForma
  if (data.categoriasExtra)  store.categoriasExtra.splice(0, store.categoriasExtra.length, ...data.categoriasExtra)

  // Restaurar datos
  store.clientes.splice(0, store.clientes.length, ...(data.clientes || []))
  store.citas.splice(0, store.citas.length, ...(data.citas || []))
  store.cotizaciones.splice(0, store.cotizaciones.length, ...(data.cotizaciones || []))

  showConfirmImport.value = false
  pendingImportData = null
  backupOk.value  = true
  backupMsg.value = `Datos restaurados: ${data.clientes?.length || 0} clientes, ${data.citas?.length || 0} citas`
  setTimeout(() => backupMsg.value = '', 4000)
}

function resetCatalogo() {
  store.resetCatalogo()
  showResetCatalogo.value = false
}

// ── REGLAS CUPONERA ───────────────────────────────────────────────────────
const showReglaModal = ref(false)
const reglaEditIdx   = ref(null)
const reglaFormBase  = () => ({ cada: null, tipo: 'fijo', valor: null })
const reglaForm      = reactive(reglaFormBase())

function abrirNuevaRegla() {
  reglaEditIdx.value = null
  Object.assign(reglaForm, reglaFormBase())
  showReglaModal.value = true
}
function editarRegla(i) {
  reglaEditIdx.value = i
  const r = store.reglasAuto[i]
  Object.assign(reglaForm, { cada: r.cada, tipo: r.tipo, valor: r.valor })
  showReglaModal.value = true
}
function guardarRegla() {
  if (!reglaForm.cada || !reglaForm.valor) return
  if (reglaEditIdx.value !== null) {
    store.reglasAuto[reglaEditIdx.value] = {
      ...store.reglasAuto[reglaEditIdx.value],
      cada: reglaForm.cada,
      tipo: reglaForm.tipo,
      valor: reglaForm.valor,
    }
  } else {
    store.reglasAuto.push({
      id: 'r_' + Date.now(),
      cada: reglaForm.cada,
      tipo: reglaForm.tipo,
      valor: reglaForm.valor,
      activa: true,
    })
  }
  showReglaModal.value = false
}
function eliminarRegla(i) {
  if (confirm('¿Eliminar esta regla?')) store.reglasAuto.splice(i, 1)
}
</script>
