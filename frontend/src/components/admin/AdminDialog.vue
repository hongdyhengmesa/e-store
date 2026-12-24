<template>
  <Teleport to="body">
    <div class="admin-dialog fixed inset-0 z-50 flex items-end justify-center bg-ink-900/50 backdrop-blur-sm sm:items-center sm:p-5"
      @click.self="close" @keydown.esc.stop="close">
      <section ref="panel" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-heading"
        class="relative max-h-[94dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-white text-ink-800 shadow-lift sm:max-h-[90dvh] sm:rounded-3xl"
        :class="width" @keydown.tab="wrapFocus">
        <header class="sticky top-0 z-20 flex items-center gap-3 border-b border-ink-200 bg-white px-5 py-4 sm:px-6">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
            :class="danger ? 'bg-red-50 text-red-600' : 'bg-brand-50 text-brand-600'">
            <component :is="icon" :size="20" />
          </span>
          <h2 id="admin-dialog-heading" class="flex-1 text-lg font-bold">{{ title }}</h2>
          <button class="grid h-9 w-9 place-items-center rounded-full bg-ink-50 text-ink-600 hover:bg-ink-100"
            type="button" aria-label="Close" :disabled="busy" @click="close"><X :size="18" /></button>
        </header>
        <slot />
      </section>
    </div>
  </Teleport>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  title: { type: String, required: true },
  icon: { type: [Object, Function], required: true },
  width: { type: String, default: 'max-w-xl' },
  danger: Boolean,
  busy: Boolean,
})
const emit = defineEmits(['close'])
const panel = ref(null)
const opener = document.activeElement
const shell = document.querySelector('.admin-shell')

function close() {
  if (!props.busy) emit('close')
}
function wrapFocus(event) {
  const controls = [...panel.value.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
    .filter(el => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length)
  const first = controls[0]
  const last = controls.at(-1)
  if (!first || event.target === panel.value || event.target === (event.shiftKey ? first : last)) {
    event.preventDefault()
    const target = event.shiftKey ? last : first
    target?.focus()
  }
}
onMounted(() => {
  shell.inert = true
  panel.value.focus()
})
onBeforeUnmount(() => {
  shell.inert = false
  opener?.focus({ preventScroll: true })
})
</script>

<style>
body:has(.admin-dialog) { overflow: hidden; }
.admin-dialog [role="dialog"] {
  animation: open-admin-dialog .22s ease-out;
  scroll-padding-block: 5rem;
  padding-bottom: env(safe-area-inset-bottom);
}
.admin-dialog [role="dialog"]:focus { outline: none; box-shadow: none; }
@keyframes open-admin-dialog {
  from { opacity: 0; transform: translateY(16px); }
}
</style>
