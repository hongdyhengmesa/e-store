// Thin wrapper so components can show feedback without each creating a store
// instance. Safe to call from event handlers because Pinia is installed at boot.
import { useToast } from '@/stores/toast'

export const toast = {
  success: (message) => useToast().success(message),
  error: (message) => useToast().error(message),
  info: (message) => useToast().info(message),
  confirm: (message, title) => useToast().confirm(message, title),
}
