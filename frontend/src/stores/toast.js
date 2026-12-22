import { defineStore } from 'pinia'
import { ref } from 'vue'

let sequence = 0

export const useToast = defineStore('toast', () => {
  const toasts = ref([])
  const confirmation = ref(null)

  const dismiss = (id) => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  const push = (type, message) => {
    const id = ++sequence
    toasts.value.push({ id, type, message: String(message) })
    setTimeout(() => dismiss(id), 4000)
    return id
  }

  const success = (message) => push('success', message)
  const error = (message) => push('error', message)
  const info = (message) => push('info', message)

  // Promise-based so callers can `await toast.confirm(...)` in place of the
  // old blocking window.confirm().
  const confirm = (message, title = 'Please confirm') =>
    new Promise((resolve) => {
      confirmation.value = { title, message: String(message), resolve }
    })

  const resolveConfirmation = (answer) => {
    const current = confirmation.value
    confirmation.value = null
    current?.resolve(answer)
  }

  return {
    toasts,
    confirmation,
    dismiss,
    success,
    error,
    info,
    confirm,
    resolveConfirmation,
  }
})
