<template>
  <div class="space-y-6">
    <PageHeader title="Settings" subtitle="Manage your profile, password and account access.">
      <template #actions>
        <span class="chip" :class="roleInfo.chip">{{ roleInfo.label }}</span>
      </template>
    </PageHeader>

    <!-- Feedback -->
    <div v-if="pageError || formError" role="alert"
      class="card border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
      {{ formError || pageError }}
    </div>
    <div v-if="successMessage" role="status"
      class="card border-emerald-100 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
      {{ successMessage }}
    </div>
    <div v-if="profileStore.loading && !profileStore.isProfileLoaded" class="card p-6 text-sm text-ink-500">
      Loading your profile…
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <!-- Left column: editable forms -->
      <div class="space-y-5 lg:col-span-2">
        <div class="card flex gap-1 p-1.5">
          <button v-for="tab in sections" :key="tab.id" type="button" :aria-pressed="section === tab.id"
            class="flex flex-1 items-center justify-center gap-2 rounded-xl px-2 py-3 text-sm font-semibold transition-colors"
            :class="section === tab.id ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-50'"
            @click="section = tab.id">
            <component :is="tab.icon" :size="17" /> {{ tab.label }}
          </button>
        </div>
        <!-- Profile -->
        <section v-show="section === 'profile'" class="card p-5 sm:p-6">
          <div class="mb-5 border-b border-ink-100 pb-4">
            <h2 class="font-display text-base font-bold text-ink-900">Profile details</h2>
            <p class="mt-1 text-xs text-ink-500">Update the details shown on your account.</p>
          </div>

          <form class="space-y-5" @submit.prevent="saveProfile">
            <div>
              <label for="settings-username" class="label">Username</label>
              <input
                id="settings-username"
                v-model.trim="profileForm.username"
                type="text"
                autocomplete="username"
                required
                class="input"
                placeholder="Your name"
              />
            </div>

            <div>
              <label for="settings-email" class="label">Email address</label>
              <input
                id="settings-email"
                v-model.trim="profileForm.email"
                type="email"
                autocomplete="email"
                required
                class="input"
                placeholder="you@example.com"
              />
            </div>

            <div class="flex flex-col gap-3 pt-1 sm:flex-row sm:justify-end">
              <button type="button" class="btn-outline btn-sm" @click="resetProfile">Reset</button>
              <button type="submit" class="btn-primary btn-sm" :disabled="profileStore.loading">
                {{ profileStore.loading ? 'Saving…' : 'Save profile' }}
              </button>
            </div>
          </form>
        </section>

        <!-- Password -->
        <section v-show="section === 'password'" class="card p-5 sm:p-6">
          <div class="mb-5 border-b border-ink-100 pb-4">
            <h2 class="font-display text-base font-bold text-ink-900">Change password</h2>
            <p class="mt-1 text-xs text-ink-500">Use at least 6 characters for your new password.</p>
          </div>

          <form class="space-y-5" @submit.prevent="changePassword">
            <div>
              <label for="settings-current-password" class="label">Current password</label>
              <input
                id="settings-current-password"
                v-model="passwordForm.currentPassword"
                type="password"
                autocomplete="current-password"
                required
                class="input"
                placeholder="••••••••"
              />
            </div>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label for="settings-new-password" class="label">New password</label>
                <input
                  id="settings-new-password"
                  v-model="passwordForm.newPassword"
                  type="password"
                  autocomplete="new-password"
                  required
                  minlength="6"
                  class="input"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label for="settings-confirm-password" class="label">Confirm new password</label>
                <input
                  id="settings-confirm-password"
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  autocomplete="new-password"
                  required
                  minlength="6"
                  class="input"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <p v-if="passwordError" class="text-sm font-medium text-red-600">{{ passwordError }}</p>

            <div class="flex justify-end pt-1">
              <button type="submit" class="btn-primary btn-sm" :disabled="profileStore.loading">
                Update password
              </button>
            </div>
          </form>
        </section>
      </div>

      <!-- Right column: role info + danger zone -->
      <div class="space-y-5">
        <section class="card p-5 sm:p-6">
          <div class="mb-4 flex items-center gap-2">
            <ShieldCheck :size="18" class="text-brand-600" />
            <h2 class="font-display text-base font-bold text-ink-900">Access &amp; permissions</h2>
          </div>

          <div class="flex items-center gap-3 rounded-xl bg-ink-50 p-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-100 font-bold uppercase text-brand-700">{{ displayName.slice(0, 1) }}</span>
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold">{{ displayName }}</p>
              <p class="mt-1 text-xs text-ink-600">{{ roleInfo.description }}</p>
            </div>
          </div>

          <div class="mt-4 border-t border-ink-100 pt-4">
            <p class="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">
              What you can do
            </p>
            <ul class="max-h-72 space-y-2 overflow-y-auto pr-1">
              <li v-for="label in permissionLabels" :key="label" class="flex items-start gap-2 text-sm text-ink-600">
                <Check :size="16" class="mt-0.5 shrink-0 text-emerald-600" />
                <span>{{ label }}</span>
              </li>
            </ul>
          </div>

          <p v-if="!isAdmin" class="mt-4 rounded-xl bg-ink-50 p-3 text-xs leading-relaxed text-ink-500">
            Account roles and system configuration are managed by an Administrator.
          </p>
        </section>

        <details class="card border-red-100 p-5 sm:p-6">
          <summary class="cursor-pointer text-sm font-semibold text-red-700">Account deletion</summary>
          <p class="mt-3 text-sm leading-relaxed text-ink-500">
            Deleting your account signs you out immediately and cannot be undone.
          </p>
          <button type="button" class="btn-outline btn-sm mt-4 !border-red-200 !text-red-600 hover:!bg-red-50"
            @click="confirmDelete">
            Delete account
          </button>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserRound, KeyRound, Check, ShieldCheck } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useProfile } from '@/stores/profile'
import { ROLES, roleMeta } from '@/constants/roles'
import { PERMISSIONS, PERMISSION_LABELS, permissionsForRole } from '@/constants/permissions'
import { toast } from '@/utils/toast'
import PageHeader from '@/components/admin/PageHeader.vue'

const section = ref('profile')
const sections = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'password', label: 'Password', icon: KeyRound },
]
const authStore = useAuthStore()
const profileStore = useProfile()
const router = useRouter()

const roleId = computed(() => authStore.user?.roleId)
const roleInfo = computed(() => roleMeta(roleId.value))
const isAdmin = computed(() => Number(roleId.value) === ROLES.ADMIN)
const displayName = computed(() => authStore.user?.username || 'Account')

const permissionLabels = computed(() =>
  permissionsForRole(roleId.value)
    .filter((permission) => permission !== PERMISSIONS.PROFILE_MANAGE)
    .map((permission) => PERMISSION_LABELS[permission])
    .filter(Boolean)
)

const profileForm = reactive({ username: '', email: '' })
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const pageError = computed(() => profileStore.error)
const formError = ref('')
const passwordError = ref('')
const successMessage = ref('')

const applyProfile = (data) => {
  profileForm.username = data?.username || ''
  profileForm.email = data?.email || ''
}

const resetProfile = () => applyProfile(profileStore.user)

onMounted(async () => {
  formError.value = ''
  try {
    const data = await profileStore.fetchProfile()
    applyProfile(data)
  } catch {
    // The store exposes the error message; nothing else to do here.
  }
})

const saveProfile = async () => {
  formError.value = ''
  passwordError.value = ''
  successMessage.value = ''

  try {
    const data = await profileStore.updateProfile(profileForm.username, profileForm.email)
    applyProfile(data)
    await authStore.fetchCurrentUser()
    successMessage.value = 'Profile updated successfully.'
  } catch {
    formError.value = profileStore.error || 'Failed to update profile.'
  }
}

const changePassword = async () => {
  formError.value = ''
  passwordError.value = ''
  successMessage.value = ''

  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordError.value = 'New passwords do not match.'
    return
  }

  try {
    await profileStore.updatePassword(passwordForm.currentPassword, passwordForm.newPassword)
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    successMessage.value = 'Password changed successfully.'
  } catch {
    passwordError.value = profileStore.error || 'Failed to change password.'
  }
}

const confirmDelete = async () => {
  formError.value = ''
  successMessage.value = ''

  if (!(await toast.confirm('Delete your account? This cannot be undone.'))) return

  try {
    await profileStore.deleteProfile()
    await authStore.logout()
    router.push({ name: 'login' })
  } catch {
    formError.value = profileStore.error || 'Failed to delete account.'
  }
}
</script>
