<template>
  <div class="space-y-5">

    <!-- 1. TÉCNICA -->
    <section>
      <label class="lumi-label">Técnica *</label>
      <div class="flex flex-wrap gap-2 mt-1">
        <button
          v-for="t in store.tecnicas" :key="t.id"
          type="button"
          @click="selTecnica = t.id; selLargoId = null"
          class="chip"
          :class="selTecnica === t.id ? 'chip-on' : 'chip-off'"
        >{{ t.nombre }}</button>
      </div>
    </section>

    <!-- 2. LARGO -->
    <section v-if="tecnicaActual">
      <label class="lumi-label">Largo *</label>
      <div class="flex flex-wrap gap-2 mt-1">
        <button
          v-for="l in tecnicaActual.largos" :key="l.id"
          type="button"
          @click="selLargoId = l.id"
          class="chip"
          :class="selLargoId === l.id ? 'chip-on' : 'chip-off'"
        >
          {{ l.label }}
          <span class="ml-1 opacity-70">${{ l.precio }}</span>
        </button>
      </div>
      <p class="text-xs mt-1" style="color:var(--p-400)">Incluye 2 tonos lisos · diseños extra incrementan el precio</p>
    </section>

    <!-- 3. TONOS EXTRA -->
    <section v-if="selLargoId !== null">
      <label class="lumi-label">
        Tonos extra
        <span style="color:var(--p-400); font-weight:400; text-transform:none; letter-spacing:0"> (+${{ store.precioTonoExtra }} c/u)</span>
      </label>
      <div class="flex items-center gap-3 mt-1">
        <button type="button" @click="tonosExtra = Math.max(0, tonosExtra - 1)" class="counter-btn">−</button>
        <span class="text-base font-semibold w-8 text-center" style="color:var(--p-900)">{{ tonosExtra }}</span>
        <button type="button" @click="tonosExtra++" class="counter-btn">+</button>
        <span v-if="tonosExtra > 0" class="text-xs font-medium" style="color:var(--p-600)">= ${{ tonosExtra * store.precioTonoExtra }}</span>
      </div>
    </section>

    <!-- 4. CAMBIO DE FORMA -->
    <section v-if="selLargoId !== null">
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="cambioForma = !cambioForma"
          class="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all"
          :style="cambioForma ? 'background:var(--p-500);border-color:var(--p-500)' : 'background:#fff;border-color:var(--p-border)'"
        >
          <Icon v-if="cambioForma" name="check" :size="12" color="#fff" />
        </button>
        <label class="lumi-label mb-0 cursor-pointer normal-case tracking-normal text-sm font-medium" style="text-transform:none; letter-spacing:0; color:var(--p-900)" @click="cambioForma = !cambioForma">
          Cambio de forma
          <span style="color:var(--p-400); font-weight:400"> — ${{ store.precioCambioForma }}</span>
        </label>
      </div>
    </section>

    <!-- 5. DECORACIONES -->
    <section v-if="selLargoId !== null">
      <div class="flex items-center justify-between mb-2">
        <label class="lumi-label mb-0">Decoraciones</label>
        <span v-if="totalDecoUnas > 0" class="text-xs font-semibold" style="color:var(--p-600)">+${{ totalDecoUnas }}</span>
      </div>
      <div class="rounded-2xl overflow-hidden border" style="border-color:var(--p-border)">
        <div class="grid text-xs font-semibold px-3 py-2 border-b" style="grid-template-columns:1fr 3.5rem 6rem; color:var(--p-600); background:var(--p-bg); border-color:var(--p-border)">
          <span>Decoración</span>
          <span class="text-right">$/uña</span>
          <span class="text-center">Uñas</span>
        </div>
        <div
          v-for="deco in store.decoraciones" :key="deco.id"
          class="grid items-center px-3 py-2 border-b last:border-b-0 transition-colors"
          style="grid-template-columns:1fr 3.5rem 6rem; border-color:var(--p-border)"
          :style="decoUnas[deco.id] > 0 ? 'background:var(--p-bg)' : 'background:#fff'"
        >
          <span class="text-sm" style="color:var(--p-900)">{{ deco.nombre }}</span>
          <span class="text-sm font-medium text-right" style="color:var(--p-600)">${{ deco.precio }}</span>
          <div class="flex items-center gap-1 justify-center">
            <button type="button" @click="decDecor(deco.id)" class="counter-btn-sm">−</button>
            <span class="text-sm font-semibold w-5 text-center" style="color:var(--p-900)">{{ decoUnas[deco.id] || 0 }}</span>
            <button type="button" @click="incDecor(deco.id)" class="counter-btn-sm">+</button>
          </div>
        </div>
      </div>
      <p class="text-xs mt-1.5" style="color:var(--p-400)">El número indica en cuántas uñas aplica la decoración.</p>
    </section>

    <!-- 6. RETIRO / REPOSICIÓN -->
    <section v-if="selLargoId !== null">
      <label class="lumi-label">
        Retiro / Reposición
        <span style="color:var(--p-400); font-weight:400; text-transform:none; letter-spacing:0"> (opcional)</span>
      </label>
      <div class="space-y-2 mt-1">
        <div
          v-for="r in [...store.retiros, ...store.reposiciones]" :key="r.id"
          class="flex items-center gap-3 rounded-xl px-3 py-2.5 border transition-colors"
          :style="retiroUnas[r.id] > 0 ? 'border-color:var(--p-500);background:var(--p-bg)' : 'border-color:var(--p-border);background:#fff'"
        >
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium" style="color:var(--p-900)">{{ r.nombre }}</p>
            <p class="text-xs" style="color:var(--p-400)">${{ r.precio }} {{ r.unidad }}</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" @click="decRetiro(r.id)" class="counter-btn-sm">−</button>
            <span class="text-sm font-semibold w-6 text-center" style="color:var(--p-900)">{{ retiroUnas[r.id] || 0 }}</span>
            <button type="button" @click="incRetiro(r.id)" class="counter-btn-sm">+</button>
            <span v-if="retiroUnas[r.id] > 0" class="text-xs ml-1 font-medium" style="color:var(--p-600)">${{ retiroUnas[r.id] * r.precio }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. RESUMEN TOTAL -->
    <div v-if="selLargoId !== null" class="rounded-2xl p-4 space-y-2 border" style="background:var(--p-bg); border-color:var(--p-border)">
      <div class="flex items-center justify-between text-sm">
        <span style="color:var(--p-700)">{{ tecnicaActual.nombre }} · {{ largoActual.label }}</span>
        <span class="font-semibold" style="color:var(--p-900)">${{ largoActual.precio }}</span>
      </div>
      <div v-if="tonosExtra > 0" class="flex items-center justify-between text-sm">
        <span style="color:var(--p-700)">{{ tonosExtra }} tono(s) extra</span>
        <span style="color:var(--p-900)">+${{ tonosExtra * store.precioTonoExtra }}</span>
      </div>
      <div v-if="cambioForma" class="flex items-center justify-between text-sm">
        <span style="color:var(--p-700)">Cambio de forma</span>
        <span style="color:var(--p-900)">+${{ store.precioCambioForma }}</span>
      </div>
      <template v-for="deco in store.decoraciones" :key="deco.id">
        <div v-if="decoUnas[deco.id] > 0" class="flex items-center justify-between text-sm">
          <span style="color:var(--p-700)">{{ deco.nombre }} × {{ decoUnas[deco.id] }} uña(s)</span>
          <span style="color:var(--p-900)">+${{ decoUnas[deco.id] * deco.precio }}</span>
        </div>
      </template>
      <template v-for="r in [...store.retiros, ...store.reposiciones]" :key="r.id">
        <div v-if="retiroUnas[r.id] > 0" class="flex items-center justify-between text-sm">
          <span style="color:var(--p-700)">{{ r.nombre }} × {{ retiroUnas[r.id] }}</span>
          <span style="color:var(--p-900)">+${{ retiroUnas[r.id] * r.precio }}</span>
        </div>
      </template>
      <div class="border-t pt-2 mt-1 flex items-center justify-between" style="border-color:var(--p-border)">
        <span class="text-sm font-semibold" style="color:var(--p-900)">Total estimado</span>
        <span class="text-xl font-bold" style="color:var(--p-600)">${{ total }}</span>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import Icon from '@/components/Icon.vue'

const store = useAppStore()
const emit  = defineEmits(['update:modelValue'])
const props = defineProps({ modelValue: { type: Object, default: null } })

const selTecnica  = ref(props.modelValue?.tecnicaId  ?? null)
const selLargoId  = ref(props.modelValue?.largoId    ?? null)
const tonosExtra  = ref(props.modelValue?.tonosExtra ?? 0)
const cambioForma = ref(props.modelValue?.cambioForma ?? false)
const decoUnas    = reactive({ ...(props.modelValue?.decoUnas   ?? {}) })
const retiroUnas  = reactive({ ...(props.modelValue?.retiroUnas ?? {}) })

const tecnicaActual = computed(() => store.tecnicas.find(t => t.id === selTecnica.value) ?? null)
const largoActual   = computed(() => tecnicaActual.value?.largos.find(l => l.id === selLargoId.value) ?? null)

const totalDecoUnas = computed(() => store.decoraciones.reduce((s, d) => s + (decoUnas[d.id] || 0) * d.precio, 0))
const total = computed(() => {
  if (!largoActual.value) return 0
  const retTotal = [...store.retiros, ...store.reposiciones].reduce((s, r) => s + (retiroUnas[r.id] || 0) * r.precio, 0)
  return largoActual.value.precio + tonosExtra.value * store.precioTonoExtra
    + (cambioForma.value ? store.precioCambioForma : 0) + totalDecoUnas.value + retTotal
})

function incDecor(id) { decoUnas[id] = (decoUnas[id] || 0) + 1 }
function decDecor(id) { if ((decoUnas[id] || 0) > 0) decoUnas[id]-- }
function incRetiro(id) { retiroUnas[id] = (retiroUnas[id] || 0) + 1 }
function decRetiro(id) { if ((retiroUnas[id] || 0) > 0) retiroUnas[id]-- }

watch([selTecnica, selLargoId, tonosExtra, cambioForma, decoUnas, retiroUnas, total], () => {
  if (!tecnicaActual.value || !largoActual.value) { emit('update:modelValue', null); return }
  const partes = [`${tecnicaActual.value.nombre} · ${largoActual.value.label}`]
  if (tonosExtra.value) partes.push(`${tonosExtra.value} tono(s) extra`)
  if (cambioForma.value) partes.push('Cambio de forma')
  store.decoraciones.forEach(d => { if (decoUnas[d.id] > 0) partes.push(`${d.nombre}×${decoUnas[d.id]}`) })
  ;[...store.retiros, ...store.reposiciones].forEach(r => { if (retiroUnas[r.id] > 0) partes.push(`${r.nombre}×${retiroUnas[r.id]}`) })
  emit('update:modelValue', {
    tecnicaId: selTecnica.value, tecnicaNombre: tecnicaActual.value.nombre,
    largoId: selLargoId.value, largoLabel: largoActual.value.label,
    precioBase: largoActual.value.precio, tonosExtra: tonosExtra.value,
    cambioForma: cambioForma.value, decoUnas: { ...decoUnas }, retiroUnas: { ...retiroUnas },
    total: total.value, resumen: partes.join(' · '),
  })
}, { deep: true })
</script>
