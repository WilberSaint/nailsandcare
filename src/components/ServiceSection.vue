<template>
  <div class="card overflow-hidden">
    <!-- Header colapsable -->
    <button
      type="button"
      class="w-full px-4 py-3 flex items-center gap-2 border-b text-left transition-colors"
      :style="`border-color:var(--p-border); background:var(--p-bg)`"
      @click="$emit('toggle')"
    >
      <Icon :name="icon" :size="16" style="color:var(--p-600)" />
      <span class="flex-1 text-xs font-bold uppercase tracking-widest" style="color:var(--p-600)">{{ title }}</span>

      <span v-if="count !== undefined" class="text-xs px-2 py-0.5 rounded-full mr-1" style="background:var(--p-100); color:var(--p-600)">
        {{ count }}
      </span>

      <!-- Slot para acciones del header (botones "Agregar", etc.) -->
      <div v-if="$slots['header-action']" class="flex items-center gap-1" @click.stop>
        <slot name="header-action" />
      </div>

      <Icon
        :name="open ? 'chevron_up' : 'chevron_down'"
        :size="16"
        style="color:var(--p-400)"
        :cls="'transition-transform duration-200 shrink-0'"
      />
    </button>

    <!-- Contenido colapsable -->
    <Transition name="collapse">
      <div v-show="open">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import Icon from '@/components/Icon.vue'

defineProps({
  title: { type: String, required: true },
  icon:  { type: String, default: 'star' },
  open:  { type: Boolean, default: true },
  count: { type: Number, default: undefined },
})
defineEmits(['toggle'])
</script>

<style scoped>
.collapse-enter-active, .collapse-leave-active {
  transition: max-height .25s ease, opacity .2s ease;
  overflow: hidden;
  max-height: 2000px;
}
.collapse-enter-from, .collapse-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
