<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[100] flex items-end md:items-center justify-center"
        @click.self="$emit('update:modelValue', false)"
      >
        <div class="absolute inset-0 backdrop-blur-sm" style="background:rgba(30,20,10,.35)" @click="$emit('update:modelValue', false)"></div>
        <div
          class="relative w-full md:max-w-lg rounded-t-3xl md:rounded-2xl z-10 max-h-[92vh] overflow-y-auto"
          style="background:#fff; box-shadow: 0 -8px 40px rgba(180,150,46,.15), 0 2px 24px rgba(0,0,0,.12)"
        >
          <!-- Handle móvil -->
          <div class="flex justify-center pt-3 pb-1 md:hidden">
            <div class="w-10 h-1 rounded-full" style="background:#e8e0d0"></div>
          </div>
          <div class="flex items-center justify-between px-5 pt-3 pb-3 border-b" style="border-color:#f0ebe0">
            <h3 class="text-base font-semibold" style="color:#5e480f">{{ title }}</h3>
            <button
              @click="$emit('update:modelValue', false)"
              class="w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors"
              style="color:#c9bfb2"
            >✕</button>
          </div>
          <div class="p-5">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({ modelValue: Boolean, title: String })
defineEmits(['update:modelValue'])
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all .25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from :deep(.relative), .modal-leave-to :deep(.relative) { transform: translateY(32px); }
</style>
