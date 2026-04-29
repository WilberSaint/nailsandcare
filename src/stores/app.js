import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

function loadLS(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGO LUMIBEAUTY ROOM
// ─────────────────────────────────────────────────────────────────────────────

export const TECNICAS_DEFAULT = [
  {
    id: 'acrilico', nombre: 'Acrílico', grupo: 'Acrílico y Soft Gel',
    largos: [
      { id: 1, label: 'Largo 1', precio: 100 }, { id: 2, label: 'Largo 2', precio: 120 },
      { id: 3, label: 'Largo 3', precio: 140 }, { id: 4, label: 'Largo 4', precio: 160 },
      { id: 5, label: 'Largo 5', precio: 180 }, { id: 6, label: 'Largo 6', precio: 200 },
    ],
  },
  {
    id: 'softgel', nombre: 'Soft Gel', grupo: 'Acrílico y Soft Gel',
    largos: [
      { id: 1, label: 'Largo 1', precio: 100 }, { id: 2, label: 'Largo 2', precio: 120 },
      { id: 3, label: 'Largo 3', precio: 140 }, { id: 4, label: 'Largo 4', precio: 160 },
      { id: 5, label: 'Largo 5', precio: 180 }, { id: 6, label: 'Largo 6', precio: 200 },
    ],
  },
  {
    id: 'gel', nombre: 'Gel Semipermanente', grupo: 'Gel Semipermanente',
    largos: [{ id: 'manos', label: 'Manos', precio: 130 }],
  },
  {
    id: 'rubber', nombre: 'Rubber Gel', grupo: 'Rubber Gel',
    largos: [{ id: 'unico', label: 'Precio único', precio: 200 }],
  },
]

export const DECORACIONES_DEFAULT = [
  { id: 'espejo',       nombre: 'Espejo',                         precio: 5  },
  { id: 'aurora',       nombre: 'Aurora',                         precio: 5  },
  { id: 'azucar',       nombre: 'Azúcar',                         precio: 5  },
  { id: 'sueter',       nombre: 'Suéter',                         precio: 5  },
  { id: 'perla',        nombre: 'Perla',                          precio: 5  },
  { id: 'glitter',      nombre: 'Glitter',                        precio: 5  },
  { id: 'carey',        nombre: 'Carey',                          precio: 15 },
  { id: 'blooming',     nombre: 'Blooming',                       precio: 5  },
  { id: 'ojodegato',    nombre: 'Ojo de Gato',                    precio: 5  },
  { id: 'relieve',      nombre: 'Relieve',                        precio: 10 },
  { id: '3d',           nombre: '3D',                             precio: 10 },
  { id: 'frances',      nombre: 'Francés',                        precio: 5  },
  { id: 'nailart',      nombre: 'Nail Art Simple',                precio: 5  },
  { id: 'nailartcompl', nombre: 'Nail Art Complicado',            precio: 15 },
  { id: 'encapsulado',  nombre: 'Encapsulado',                    precio: 10 },
  { id: 'naturmuerta',  nombre: 'Naturaleza Muerta',              precio: 10 },
  { id: 'dijes',        nombre: 'Dijes',                          precio: 15 },
  { id: 'sticker',      nombre: 'Sticker',                        precio: 5  },
  { id: 'babyboomer',   nombre: 'Baby Boomer',                    precio: 15 },
  { id: 'cristalch',    nombre: 'Diseño Cristales Ch',            precio: 10 },
  { id: 'cristalm',     nombre: 'Diseño Cristales M',             precio: 20 },
  { id: 'cristalag',    nombre: 'Diseño Cristales G',             precio: 30 },
  { id: 'unacristalch', nombre: 'Uña Completa Cristal Ch (L1-3)', precio: 30 },
  { id: 'unacristalm',  nombre: 'Uña Completa Cristal M (L4-6)', precio: 50 },
  { id: 'unacristalag', nombre: 'Uña Completa Cristal G (L7-9)', precio: 70 },
]

export const RETIRO_DEFAULT = [
  { id: 'retiro_acrilico', nombre: 'Retiro Acrílico',           precio: 10, unidad: 'por uña' },
  { id: 'retiro_gel',      nombre: 'Retiro Gel Semipermanente',  precio: 8,  unidad: 'por uña' },
]

export const REPOSICION_DEFAULT = [
  { id: 'repo_acrilico', nombre: 'Reposición Acrílico',          precio: 20, unidad: 'por uña' },
  { id: 'repo_gel',      nombre: 'Reposición Gel Semipermanente', precio: 10, unidad: 'por uña' },
]

export const PRECIO_TONO_EXTRA   = 5
export const PRECIO_CAMBIO_FORMA = 10

// Reglas de cuponera por defecto
export const REGLAS_AUTO_DEFAULT = [
  { id: 'r_default', cada: 5, tipo: 'fijo', valor: 50, activa: true },
]

// ─────────────────────────────────────────────────────────────────────────────

export const useAppStore = defineStore('app', () => {
  // Catálogo
  const tecnicas         = ref(loadLS('lb_tecnicas',         TECNICAS_DEFAULT))
  const decoraciones     = ref(loadLS('lb_decoraciones',     DECORACIONES_DEFAULT))
  const retiros          = ref(loadLS('lb_retiros',          RETIRO_DEFAULT))
  const reposiciones     = ref(loadLS('lb_reposiciones',     REPOSICION_DEFAULT))
  const precioTonoExtra  = ref(loadLS('lb_tono_extra',       PRECIO_TONO_EXTRA))
  const precioCambioForma = ref(loadLS('lb_cambio_forma',    PRECIO_CAMBIO_FORMA))
  const categoriasExtra  = ref(loadLS('lb_categorias_extra', []))
  const reglasAuto       = ref(loadLS('lb_cupones_reglas',   REGLAS_AUTO_DEFAULT))

  // Datos de operación
  const clientes     = ref(loadLS('nc_clientes',     []))
  const citas        = ref(loadLS('nc_citas',        []))
  const cotizaciones = ref(loadLS('nc_cotizaciones', []))

  // Contadores ID
  const nextIds = ref(loadLS('nc_nextids', { cliente: 1, cita: 1, cotizacion: 1 }))

  function genId(tipo) {
    const id = nextIds.value[tipo]
    nextIds.value[tipo]++
    return id
  }

  // Persistencia automática
  watch(tecnicas,          v => localStorage.setItem('lb_tecnicas',         JSON.stringify(v)), { deep: true })
  watch(decoraciones,      v => localStorage.setItem('lb_decoraciones',     JSON.stringify(v)), { deep: true })
  watch(retiros,           v => localStorage.setItem('lb_retiros',          JSON.stringify(v)), { deep: true })
  watch(reposiciones,      v => localStorage.setItem('lb_reposiciones',     JSON.stringify(v)), { deep: true })
  watch(precioTonoExtra,   v => localStorage.setItem('lb_tono_extra',       JSON.stringify(v)))
  watch(precioCambioForma, v => localStorage.setItem('lb_cambio_forma',     JSON.stringify(v)))
  watch(categoriasExtra,   v => localStorage.setItem('lb_categorias_extra', JSON.stringify(v)), { deep: true })
  watch(reglasAuto,        v => localStorage.setItem('lb_cupones_reglas',   JSON.stringify(v)), { deep: true })
  watch(clientes,          v => localStorage.setItem('nc_clientes',         JSON.stringify(v)), { deep: true })
  watch(citas,             v => localStorage.setItem('nc_citas',            JSON.stringify(v)), { deep: true })
  watch(cotizaciones,      v => localStorage.setItem('nc_cotizaciones',     JSON.stringify(v)), { deep: true })
  watch(nextIds,           v => localStorage.setItem('nc_nextids',          JSON.stringify(v)), { deep: true })

  // ── CLIENTES ──────────────────────────────────────────────────────────────
  function addCliente(data) {
    clientes.value.push({
      cupones: [], citasContador: 0,
      ...data,
      id: genId('cliente'),
      createdAt: new Date().toISOString(),
    })
  }
  function updateCliente(id, data) {
    const i = clientes.value.findIndex(c => c.id === id)
    if (i !== -1) clientes.value[i] = { ...clientes.value[i], ...data }
  }
  function deleteCliente(id) {
    clientes.value = clientes.value.filter(c => c.id !== id)
  }

  // ── CITAS ─────────────────────────────────────────────────────────────────
  function addCita(data) {
    citas.value.push({ ...data, id: genId('cita'), createdAt: new Date().toISOString() })
  }
  function updateCita(id, data) {
    const i = citas.value.findIndex(c => c.id === id)
    if (i !== -1) citas.value[i] = { ...citas.value[i], ...data }
  }
  function deleteCita(id) {
    citas.value = citas.value.filter(c => c.id !== id)
  }

  // Completar cita: incrementa contador del cliente y evalúa reglas auto
  function completarCita(citaId) {
    const cita = citas.value.find(c => c.id === citaId)
    if (!cita) return null

    updateCita(citaId, { estado: 'Completada' })

    if (!cita.clienteId) return null

    const ci = clientes.value.findIndex(c => c.id === cita.clienteId)
    if (ci === -1) return null

    const cliente = clientes.value[ci]
    const nuevoContador = (cliente.citasContador || 0) + 1
    const cupones = [...(cliente.cupones || [])]

    // Evaluar reglas activas
    let cuponGenerado = null
    for (const regla of reglasAuto.value.filter(r => r.activa)) {
      if (nuevoContador > 0 && nuevoContador % regla.cada === 0) {
        const cup = {
          id:       'cup_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          tipo:     regla.tipo,
          valor:    regla.valor,
          motivo:   `Automatico: ${regla.cada} citas completadas`,
          creadoEn: new Date().toISOString(),
          usadoEn:  null,
          citaId:   null,
        }
        cupones.push(cup)
        cuponGenerado = cup
        break // una sola regla por cita
      }
    }

    clientes.value[ci] = { ...cliente, citasContador: nuevoContador, cupones }
    return cuponGenerado
  }

  // ── CUPONES ───────────────────────────────────────────────────────────────
  function getCuponesDisponibles(clienteId) {
    const cliente = clientes.value.find(c => c.id === clienteId)
    if (!cliente) return []
    return (cliente.cupones || []).filter(cup => !cup.usadoEn)
  }

  function asignarCupon(clienteId, { tipo, valor, motivo }) {
    const ci = clientes.value.findIndex(c => c.id === clienteId)
    if (ci === -1) return
    const cup = {
      id:       'cup_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      tipo,
      valor,
      motivo:   motivo || 'Manual',
      creadoEn: new Date().toISOString(),
      usadoEn:  null,
      citaId:   null,
    }
    const cupones = [...(clientes.value[ci].cupones || []), cup]
    clientes.value[ci] = { ...clientes.value[ci], cupones }
    return cup
  }

  function marcarCuponUsado(clienteId, cuponId, citaId = null) {
    const ci = clientes.value.findIndex(c => c.id === clienteId)
    if (ci === -1) return
    const cupones = (clientes.value[ci].cupones || []).map(cup =>
      cup.id === cuponId
        ? { ...cup, usadoEn: new Date().toISOString(), citaId }
        : cup
    )
    clientes.value[ci] = { ...clientes.value[ci], cupones }
  }

  // Calcula el monto de descuento de un cupón sobre un total
  function calcularDescuento(cupon, total) {
    if (!cupon) return 0
    if (cupon.tipo === 'porcentaje') return Math.round(total * cupon.valor / 100)
    return Math.min(cupon.valor, total) // fijo, no supera el total
  }

  // ── COTIZACIONES ──────────────────────────────────────────────────────────
  function addCotizacion(data) {
    cotizaciones.value.push({ ...data, id: genId('cotizacion'), createdAt: new Date().toISOString() })
  }
  function updateCotizacion(id, data) {
    const i = cotizaciones.value.findIndex(c => c.id === id)
    if (i !== -1) cotizaciones.value[i] = { ...cotizaciones.value[i], ...data }
  }
  function deleteCotizacion(id) {
    cotizaciones.value = cotizaciones.value.filter(c => c.id !== id)
  }

  // ── CATÁLOGO RESET ────────────────────────────────────────────────────────
  function resetCatalogo() {
    tecnicas.value      = JSON.parse(JSON.stringify(TECNICAS_DEFAULT))
    decoraciones.value  = JSON.parse(JSON.stringify(DECORACIONES_DEFAULT))
    retiros.value       = JSON.parse(JSON.stringify(RETIRO_DEFAULT))
    reposiciones.value  = JSON.parse(JSON.stringify(REPOSICION_DEFAULT))
    precioTonoExtra.value    = PRECIO_TONO_EXTRA
    precioCambioForma.value  = PRECIO_CAMBIO_FORMA
  }

  // ── PROGRESO CUPONERA ─────────────────────────────────────────────────────
  // Retorna { progreso, siguiente, falta } para la próxima regla aplicable
  function progresoFidelidad(clienteId) {
    const cliente = clientes.value.find(c => c.id === clienteId)
    if (!cliente) return null
    const contador = cliente.citasContador || 0
    const reglas = reglasAuto.value.filter(r => r.activa).sort((a, b) => a.cada - b.cada)
    if (!reglas.length) return null
    // Encontrar la próxima regla que no se ha alcanzado en el ciclo actual
    for (const regla of reglas) {
      const resto = contador % regla.cada
      if (resto !== 0 || contador === 0) {
        return {
          actual:    resto === 0 ? 0 : resto,
          siguiente: regla.cada,
          falta:     resto === 0 ? regla.cada : regla.cada - resto,
          regla,
        }
      }
    }
    // Todas las reglas en el limite → usar la primera
    const r = reglas[0]
    return { actual: 0, siguiente: r.cada, falta: r.cada, regla: r }
  }

  return {
    tecnicas, decoraciones, retiros, reposiciones,
    precioTonoExtra, precioCambioForma, categoriasExtra, reglasAuto,
    clientes, citas, cotizaciones,
    addCliente, updateCliente, deleteCliente,
    addCita, updateCita, deleteCita, completarCita,
    addCotizacion, updateCotizacion, deleteCotizacion,
    getCuponesDisponibles, asignarCupon, marcarCuponUsado, calcularDescuento,
    progresoFidelidad, resetCatalogo,
  }
})
