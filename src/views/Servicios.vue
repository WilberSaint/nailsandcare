<template>
  <div class="max-w-2xl mx-auto px-4 py-5 space-y-4">

    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold" style="color:var(--p-900)">Servicios & Precios</h2>
      <button @click="showAddCategoria = true" class="btn-primary px-3 py-2 rounded-xl text-sm flex items-center gap-1.5">
        <Icon name="plus" :size="15" color="#fff" />
        Categoría
      </button>
    </div>

    <!-- ── TÉCNICAS (tabla de largos) ────────────────────────── -->
    <ServiceSection
      title="Técnicas"
      icon="nail"
      :open="openSections.tecnicas"
      @toggle="openSections.tecnicas = !openSections.tecnicas"
    >
      <div v-for="tecnica in store.tecnicas" :key="tecnica.id">
        <div class="px-4 py-2 border-b flex items-center justify-between gap-2" style="border-color:var(--p-border); background:var(--p-bgsoft)">
          <div class="flex items-center gap-2">
            <Icon name="sparkles" :size="14" style="color:var(--p-500)" />
            <span class="text-sm font-semibold" style="color:var(--p-800)">{{ tecnica.nombre }}</span>
            <span class="text-xs px-2 py-0.5 rounded-full" style="background:var(--p-bg); color:var(--p-600)">{{ tecnica.grupo }}</span>
          </div>
        </div>
        <div
          v-for="largo in tecnica.largos"
          :key="largo.id"
          class="grid items-center px-4 py-2.5 border-b last:border-b-0"
          style="grid-template-columns:1fr auto auto; border-color:var(--p-border)"
        >
          <span class="text-sm" style="color:var(--p-900)">{{ largo.label }}</span>
          <div class="flex items-center gap-1 pr-3">
            <span class="text-xs" style="color:var(--p-400)">$</span>
            <input v-model.number="largo.precio" type="number" min="0" class="precio-input" />
          </div>
          <span class="text-xs w-20 text-right" style="color:var(--p-400)">por servicio</span>
        </div>
      </div>
    </ServiceSection>

    <!-- ── EXTRAS BASE ────────────────────────────────────────── -->
    <ServiceSection
      title="Extras base"
      icon="tag"
      :open="openSections.extras"
      @toggle="openSections.extras = !openSections.extras"
    >
      <div class="grid items-center px-4 py-3 border-b" style="grid-template-columns:1fr auto auto; border-color:var(--p-border)">
        <span class="text-sm" style="color:var(--p-900)">Tono extra (c/u)</span>
        <div class="flex items-center gap-1 pr-3">
          <span class="text-xs" style="color:var(--p-400)">$</span>
          <input v-model.number="store.precioTonoExtra" type="number" min="0" class="precio-input" />
        </div>
        <span class="text-xs w-20 text-right" style="color:var(--p-400)">por tono</span>
      </div>
      <div class="grid items-center px-4 py-3" style="grid-template-columns:1fr auto auto">
        <span class="text-sm" style="color:var(--p-900)">Cambio de forma</span>
        <div class="flex items-center gap-1 pr-3">
          <span class="text-xs" style="color:var(--p-400)">$</span>
          <input v-model.number="store.precioCambioForma" type="number" min="0" class="precio-input" />
        </div>
        <span class="text-xs w-20 text-right" style="color:var(--p-400)">único</span>
      </div>
    </ServiceSection>

    <!-- ── DECORACIONES ───────────────────────────────────────── -->
    <ServiceSection
      title="Decoraciones / Diseños"
      icon="wand"
      :open="openSections.decoraciones"
      @toggle="openSections.decoraciones = !openSections.decoraciones"
      :count="store.decoraciones.length"
    >
      <template #header-action>
        <button @click.stop="showAddDeco = true" class="text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1" style="background:var(--p-500);color:#fff">
          <Icon name="plus" :size="12" color="#fff" /> Agregar
        </button>
      </template>

      <div class="grid text-xs font-semibold px-4 py-2 border-b" style="grid-template-columns:1fr auto auto auto; color:var(--p-600); background:var(--p-bg); border-color:var(--p-border)">
        <span>Efecto / Técnica</span>
        <span class="pr-3 text-right">$/uña</span>
        <span class="w-16 text-center">Editar</span>
        <span class="w-8"></span>
      </div>
      <div
        v-for="(deco, di) in store.decoraciones"
        :key="deco.id"
        class="grid items-center px-4 py-2.5 border-b last:border-b-0"
        style="grid-template-columns:1fr auto auto auto; border-color:var(--p-border)"
      >
        <span class="text-sm" style="color:var(--p-900)">{{ deco.nombre }}</span>
        <div class="flex items-center gap-1 pr-3">
          <span class="text-xs" style="color:var(--p-400)">$</span>
          <input v-model.number="deco.precio" type="number" min="0" class="precio-input" />
        </div>
        <button @click="editarDeco(deco, di)" class="w-8 h-8 flex items-center justify-center rounded-lg border mx-auto transition-colors" style="border-color:var(--p-border); color:var(--p-500)">
          <Icon name="edit" :size="13" />
        </button>
        <button @click="store.decoraciones.splice(di, 1)" class="w-8 h-8 flex items-center justify-center rounded-lg border transition-colors" style="border-color:#fde8e8; color:#d97070">
          <Icon name="trash" :size="13" />
        </button>
      </div>
    </ServiceSection>

    <!-- ── RETIRO ─────────────────────────────────────────────── -->
    <ServiceSection
      title="Retiro"
      icon="scissors"
      :open="openSections.retiro"
      @toggle="openSections.retiro = !openSections.retiro"
    >
      <div
        v-for="r in store.retiros"
        :key="r.id"
        class="grid items-center px-4 py-2.5 border-b last:border-b-0"
        style="grid-template-columns:1fr auto auto; border-color:var(--p-border)"
      >
        <span class="text-sm" style="color:var(--p-900)">{{ r.nombre }}</span>
        <div class="flex items-center gap-1 pr-3">
          <span class="text-xs" style="color:var(--p-400)">$</span>
          <input v-model.number="r.precio" type="number" min="0" class="precio-input" />
        </div>
        <span class="text-xs w-20 text-right" style="color:var(--p-400)">por uña</span>
      </div>
    </ServiceSection>

    <!-- ── REPOSICIÓN ─────────────────────────────────────────── -->
    <ServiceSection
      title="Reposición"
      icon="refresh-cw"
      :open="openSections.reposicion"
      @toggle="openSections.reposicion = !openSections.reposicion"
    >
      <div
        v-for="r in store.reposiciones"
        :key="r.id"
        class="grid items-center px-4 py-2.5 border-b last:border-b-0"
        style="grid-template-columns:1fr auto auto; border-color:var(--p-border)"
      >
        <span class="text-sm" style="color:var(--p-900)">{{ r.nombre }}</span>
        <div class="flex items-center gap-1 pr-3">
          <span class="text-xs" style="color:var(--p-400)">$</span>
          <input v-model.number="r.precio" type="number" min="0" class="precio-input" />
        </div>
        <span class="text-xs w-20 text-right" style="color:var(--p-400)">por uña</span>
      </div>
    </ServiceSection>

    <!-- ── CATEGORÍAS EXTRA ───────────────────────────────────── -->
    <div v-if="store.categoriasExtra && store.categoriasExtra.length > 0">
      <ServiceSection
        v-for="cat in store.categoriasExtra"
        :key="cat.id"
        :title="cat.nombre"
        :icon="cat.icono || 'star'"
        :open="openSections['cat_' + cat.id]"
        @toggle="openSections['cat_' + cat.id] = !openSections['cat_' + cat.id]"
        :count="cat.items.length"
        class="mb-4"
      >
        <template #header-action>
          <button @click.stop="abrirAddItem(cat)" class="text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1" style="background:var(--p-500);color:#fff">
            <Icon name="plus" :size="12" color="#fff" /> Servicio
          </button>
          <button @click.stop="eliminarCategoria(cat.id)" class="text-xs px-2 py-1 rounded-full ml-1" style="background:#fff1f1;color:#d97070">
            <Icon name="trash" :size="12" />
          </button>
        </template>

        <div v-if="cat.items.length === 0" class="px-4 py-4 text-sm text-center" style="color:var(--p-400)">
          Sin servicios aún. Agrega el primero.
        </div>
        <div
          v-for="(item, ii) in cat.items"
          :key="item.id"
          class="grid items-center px-4 py-2.5 border-b last:border-b-0"
          style="grid-template-columns:1fr auto auto auto; border-color:var(--p-border)"
        >
          <div>
            <span class="text-sm" style="color:var(--p-900)">{{ item.nombre }}</span>
            <p v-if="item.descripcion" class="text-xs" style="color:var(--p-400)">{{ item.descripcion }}</p>
          </div>
          <div class="flex items-center gap-1 pr-3">
            <span class="text-xs" style="color:var(--p-400)">$</span>
            <input v-model.number="item.precio" type="number" min="0" class="precio-input" />
          </div>
          <button @click="editarItem(cat, item, ii)" class="w-8 h-8 flex items-center justify-center rounded-lg border mx-auto transition-colors" style="border-color:var(--p-border); color:var(--p-500)">
            <Icon name="edit" :size="13" />
          </button>
          <button @click="cat.items.splice(ii, 1)" class="w-8 h-8 flex items-center justify-center rounded-lg border transition-colors" style="border-color:#fde8e8; color:#d97070">
            <Icon name="trash" :size="13" />
          </button>
        </div>
      </ServiceSection>
    </div>

    <p class="text-xs text-center pb-2" style="color:var(--p-400)">Los cambios se guardan automáticamente</p>

    <!-- Modal: nueva categoría extra -->
    <Modal v-model="showAddCategoria" title="Nueva categoría de servicio">
      <form @submit.prevent="agregarCategoria" class="space-y-4">
        <div>
          <label class="lumi-label">Nombre de la categoría *</label>
          <input v-model="catForm.nombre" required class="lumi-input" placeholder="Ej: Cejas, Pestañas, Cabello..." />
        </div>
        <div>
          <label class="lumi-label">Ícono</label>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="ic in iconosCat"
              :key="ic"
              type="button"
              @click="catForm.icono = ic"
              class="w-9 h-9 flex items-center justify-center rounded-xl border-2 transition-all"
              :style="catForm.icono === ic
                ? 'border-color:var(--p-500);background:var(--p-bg)'
                : 'border-color:var(--p-border);background:#fff'"
            >
              <Icon :name="ic" :size="18" style="color:var(--p-600)" />
            </button>
          </div>
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showAddCategoria = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">Agregar categoría</button>
        </div>
      </form>
    </Modal>

    <!-- Modal: agregar/editar decoración -->
    <Modal v-model="showAddDeco" :title="decoEditIdx !== null ? 'Editar decoración' : 'Nueva decoración'">
      <form @submit.prevent="guardarDeco" class="space-y-4">
        <div>
          <label class="lumi-label">Nombre *</label>
          <input v-model="decoForm.nombre" required class="lumi-input" placeholder="Ej: Cromado" />
        </div>
        <div>
          <label class="lumi-label">Precio por uña ($) *</label>
          <input v-model.number="decoForm.precio" type="number" min="0" required class="lumi-input" />
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showAddDeco = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">{{ decoEditIdx !== null ? 'Guardar' : 'Agregar' }}</button>
        </div>
      </form>
    </Modal>

    <!-- Modal: agregar/editar item de categoría extra -->
    <Modal v-model="showAddItem" :title="itemEditIdx !== null ? 'Editar servicio' : 'Nuevo servicio'">
      <form @submit.prevent="guardarItem" class="space-y-4">
        <div>
          <label class="lumi-label">Nombre *</label>
          <input v-model="itemForm.nombre" required class="lumi-input" placeholder="Ej: Tinte de cejas" />
        </div>
        <div>
          <label class="lumi-label">Precio ($) *</label>
          <input v-model.number="itemForm.precio" type="number" min="0" required class="lumi-input" />
        </div>
        <div>
          <label class="lumi-label">Descripción</label>
          <input v-model="itemForm.descripcion" class="lumi-input" placeholder="Opcional" />
        </div>
        <div class="flex gap-3 pt-1">
          <button type="button" @click="showAddItem = false" class="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancelar</button>
          <button type="submit" class="btn-primary flex-1 py-2.5 rounded-xl text-sm">{{ itemEditIdx !== null ? 'Guardar' : 'Agregar' }}</button>
        </div>
      </form>
    </Modal>

  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAppStore } from '@/stores/app'
import Modal from '@/components/Modal.vue'
import Icon from '@/components/Icon.vue'
import ServiceSection from '@/components/ServiceSection.vue'

const store = useAppStore()

// ── Secciones abiertas/cerradas ────────────────────────────────────────
const openSections = reactive({
  tecnicas: true, extras: true, decoraciones: true, retiro: false, reposicion: false,
})

// ── Íconos disponibles para categorías ────────────────────────────────
const iconosCat = ['scissors','feather','eye','wand','droplet','palette','star','gem','zap','hand','foot','face','sparkles','diamond']

// ── Decoraciones ───────────────────────────────────────────────────────
const showAddDeco = ref(false)
const decoEditIdx = ref(null)
const decoForm    = reactive({ nombre: '', precio: 5 })

function editarDeco(deco, idx) {
  decoEditIdx.value  = idx
  decoForm.nombre    = deco.nombre
  decoForm.precio    = deco.precio
  showAddDeco.value  = true
}

function guardarDeco() {
  if (decoEditIdx.value !== null) {
    store.decoraciones[decoEditIdx.value].nombre = decoForm.nombre
    store.decoraciones[decoEditIdx.value].precio = decoForm.precio
  } else {
    store.decoraciones.push({ id: 'custom_' + Date.now(), nombre: decoForm.nombre, precio: decoForm.precio })
  }
  decoForm.nombre = ''; decoForm.precio = 5
  decoEditIdx.value = null
  showAddDeco.value = false
}

// ── Categorías extra ───────────────────────────────────────────────────
const showAddCategoria = ref(false)
const catForm = reactive({ nombre: '', icono: 'star' })

function agregarCategoria() {
  if (!store.categoriasExtra) store.categoriasExtra = []
  store.categoriasExtra.push({
    id:     'cat_' + Date.now(),
    nombre: catForm.nombre,
    icono:  catForm.icono,
    items:  [],
  })
  catForm.nombre = ''; catForm.icono = 'star'
  showAddCategoria.value = false
}

function eliminarCategoria(id) {
  if (!confirm('¿Eliminar esta categoría y todos sus servicios?')) return
  const idx = store.categoriasExtra.findIndex(c => c.id === id)
  if (idx !== -1) store.categoriasExtra.splice(idx, 1)
}

// ── Items de categoría extra ───────────────────────────────────────────
const showAddItem  = ref(false)
const itemEditIdx  = ref(null)
const itemCatRef   = ref(null)
const itemForm     = reactive({ nombre: '', precio: 0, descripcion: '' })

function abrirAddItem(cat) {
  itemCatRef.value   = cat
  itemEditIdx.value  = null
  itemForm.nombre    = ''; itemForm.precio = 0; itemForm.descripcion = ''
  showAddItem.value  = true
}

function editarItem(cat, item, idx) {
  itemCatRef.value   = cat
  itemEditIdx.value  = idx
  itemForm.nombre    = item.nombre
  itemForm.precio    = item.precio
  itemForm.descripcion = item.descripcion || ''
  showAddItem.value  = true
}

function guardarItem() {
  const cat = itemCatRef.value
  if (!cat) return
  const data = { id: 'item_' + Date.now(), nombre: itemForm.nombre, precio: itemForm.precio, descripcion: itemForm.descripcion }
  if (itemEditIdx.value !== null) {
    Object.assign(cat.items[itemEditIdx.value], data)
  } else {
    cat.items.push(data)
  }
  showAddItem.value = false
}
</script>

<style scoped>
@reference "../style.css";
.precio-input {
  width: 4.5rem;
  border: 1.5px solid var(--p-border);
  border-radius: .6rem;
  padding: .25rem .5rem;
  font-size: .875rem;
  font-weight: 600;
  color: var(--p-900);
  text-align: right;
  background: var(--p-bg);
  outline: none;
  transition: border-color .15s;
}
.precio-input:focus { border-color: var(--p-500); }
</style>
