import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

function loadLS(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback }
  catch { return fallback }
}

// Genera shades de un color hex base
export function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255
  let g = parseInt(hex.slice(3, 5), 16) / 255
  let b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h, s, l = (max + min) / 2
  if (max === min) { h = s = 0 } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

export function hslToHex(h, s, l) {
  s /= 100; l /= 100
  const k = n => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
}

export function generatePalette(hex) {
  const [h, s, l] = hexToHsl(hex)
  return {
    50:  hslToHex(h, Math.max(s - 20, 10), Math.min(l + 40, 97)),
    100: hslToHex(h, Math.max(s - 15, 15), Math.min(l + 32, 94)),
    200: hslToHex(h, Math.max(s - 10, 20), Math.min(l + 22, 88)),
    300: hslToHex(h, s, Math.min(l + 12, 80)),
    400: hslToHex(h, s, Math.min(l + 6,  70)),
    500: hex,
    600: hslToHex(h, Math.min(s + 5, 100), Math.max(l - 8,  20)),
    700: hslToHex(h, Math.min(s + 8, 100), Math.max(l - 18, 12)),
    800: hslToHex(h, Math.min(s + 10, 100), Math.max(l - 28, 8)),
    900: hslToHex(h, Math.min(s + 12, 100), Math.max(l - 38, 5)),
    text:   hslToHex(h, Math.min(s + 12, 100), Math.max(l - 38, 5)),
    border: hslToHex(h, Math.max(s - 25, 10), Math.min(l + 28, 92)),
    bg:     hslToHex(h, Math.max(s - 30, 5),  Math.min(l + 42, 98)),
    bgsoft: hslToHex(h, Math.max(s - 35, 3),  Math.min(l + 46, 99)),
  }
}

export function applyPalette(palette) {
  const root = document.documentElement
  Object.entries(palette).forEach(([k, v]) => {
    root.style.setProperty(`--p-${k}`, v)
  })
}

export const useConfigStore = defineStore('config', () => {
  const primaryColor = ref(loadLS('lb_primary_color', '#d4af37'))
  const salonNombre  = ref(loadLS('lb_salon_nombre',  'Lumibeauty Room'))
  const salonSlogan  = ref(loadLS('lb_salon_slogan',  'nail studio'))

  watch(primaryColor, v => { localStorage.setItem('lb_primary_color', JSON.stringify(v)); applyPaletteNow() })
  watch(salonNombre,  v => localStorage.setItem('lb_salon_nombre', JSON.stringify(v)))
  watch(salonSlogan,  v => localStorage.setItem('lb_salon_slogan', JSON.stringify(v)))

  function applyPaletteNow() {
    applyPalette(generatePalette(primaryColor.value))
  }

  return { primaryColor, salonNombre, salonSlogan, applyPaletteNow }
})
