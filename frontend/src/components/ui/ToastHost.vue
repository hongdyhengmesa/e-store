<template>
  <Teleport to="body">
    <!-- Toast stack -->
    <div class="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end"
      role="region" aria-label="Notifications">
      <TransitionGroup name="toast">
        <div v-for="item in toastStore.toasts" :key="item.id" role="status"
          class="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-card">
          <span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full" :class="tone[item.type].icon">
            <Check v-if="item.type === 'success'" :size="16" />
            <AlertCircle v-else-if="item.type === 'error'" :size="16" />
            <Info v-else :size="16" />
          </span>
          <p class="flex-1 text-sm font-medium leading-relaxed text-ink-700">{{ item.message }}</p>
          <button type="button" @click="toastStore.dismiss(item.id)" aria-label="Dismiss"
            class="text-ink-400 transition-colors hover:text-ink-700">
            <X :size="16" />
          </button>
        </div>
      </TransitionGroup>
    </div>

    <!-- Themed confirm dialog -->
    <Transition name="fade">
      <div v-if="toastStore.confirmation" class="fixed inset-0 z-[110] flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-[2px]"
        @click.self="toastStore.resolveConfirmation(false)">
        <div role="alertdialog" aria-modal="true" class="card w-full max-w-md animate-fade-up p-6 sm:p-7">
          <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertTriangle :size="22" />
          </div>
          <h2 class="font-display text-lg font-bold text-ink-900">{{ toastStore.confirmation.title }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-600">{{ toastStore.confirmation.message }}</p>
          <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" class="btn-secondary btn-sm" @click="toastStore.resolveConfirmation(false)">Cancel</button>
            <button type="button" class="btn-primary btn-sm" @click="toastStore.resolveConfirmation(true)">Confirm</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { Check, AlertCircle, Info, X, AlertTriangle } from 'lucide-vue-next'
import { useToast } from '@/stores/toast'

const toastStore = useToast()

const tone = {
  success: 'bg-emerald-50 text-emerald-600',
  error: 'bg-red-50 text-red-600',
  info: 'bg-brand-50 text-brand-600',
}
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active { transition: all 0.25s ease; }
.toast-enter-from,
.toast-leave-to { opacity: 0; transform: translateX(1rem); }
.fade-enter-active,
.fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }
</style>
