<template>
  <div class="space-y-6">
    <PageHeader
      title="Users"
      subtitle="Manage accounts, roles, and access across your store."
    >
      <template #actions>
        <button
          type="button"
          class="btn-outline btn-sm"
          :disabled="loading"
          @click="loadUsers"
        >
          <RefreshCw :size="16" :class="loading ? 'animate-spin' : ''" />
          <span class="hidden sm:inline">Refresh</span>
        </button>
        <button
          v-if="canManageUsers"
          type="button"
          class="btn-primary btn-sm"
          @click="openAddModal"
        >
          <Plus :size="16" /> Add user
        </button>
      </template>
    </PageHeader>

    <div
      v-if="errorMessage"
      role="alert"
      class="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
    >
      <CircleAlert :size="18" class="mt-0.5 shrink-0" />
      <span class="flex-1 font-medium">{{ errorMessage }}</span>
      <button
        type="button"
        class="rounded-lg p-1 transition hover:bg-red-100"
        aria-label="Dismiss error"
        @click="errorMessage = ''"
      >
        <X :size="16" />
      </button>
    </div>

    <!-- Overview -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="card group relative overflow-hidden p-5 transition-all duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-card"
      >
        <div
          :class="[
            'pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-60 blur-2xl transition-opacity group-hover:opacity-100',
            stat.glow,
          ]"
        ></div>
        <div class="relative flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="truncate text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">
              {{ stat.label }}
            </p>
            <p class="mt-2 font-display text-3xl font-bold leading-none text-ink-900">
              {{ stat.value }}
            </p>
            <p class="mt-2 truncate text-xs text-ink-400">{{ stat.hint }}</p>
          </div>
          <span
            :class="[
              'grid h-11 w-11 shrink-0 place-items-center rounded-2xl',
              stat.iconClass,
            ]"
          >
            <component :is="stat.icon" :size="20" />
          </span>
        </div>
      </div>
    </div>

    <!-- Search & filters -->
    <div class="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative w-full lg:max-w-sm">
        <Search
          class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
          :size="18"
        />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by name or email..."
          aria-label="Search users"
          class="input pl-10 pr-10"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-600"
          aria-label="Clear search"
          @click="searchQuery = ''"
        >
          <X :size="16" />
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tab in roleTabs"
          :key="tab.key"
          type="button"
          :class="[
            'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200',
            roleFilter === tab.key
              ? 'bg-ink-900 text-white shadow-soft'
              : 'border border-ink-100 bg-white text-ink-500 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700',
          ]"
          @click="roleFilter = tab.key"
        >
          {{ tab.label }}
          <span
            :class="[
              'grid min-w-[20px] place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold',
              roleFilter === tab.key ? 'bg-white/15 text-white' : 'bg-ink-100 text-ink-500',
            ]"
          >
            {{ tab.count }}
          </span>
        </button>
      </div>
    </div>

    <!-- Directory -->
    <div class="card overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-4 sm:px-6">
        <div>
          <h2 class="font-display text-base font-bold text-ink-900">Directory</h2>
          <p class="mt-0.5 text-xs text-ink-400">
            Showing {{ filteredUsers.length }} of {{ users.length }} accounts
          </p>
        </div>
        <span class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          Active directory
        </span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full min-w-[680px] text-left text-sm">
          <thead class="bg-ink-50/70 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="px-5 py-3.5 sm:px-6">User</th>
              <th class="px-5 py-3.5 sm:px-6">Role</th>
              <th class="px-5 py-3.5 sm:px-6">Status</th>
              <th class="px-5 py-3.5 text-right sm:px-6">Actions</th>
            </tr>
          </thead>

          <tbody v-if="loading" class="divide-y divide-ink-100">
            <tr v-for="n in 5" :key="n">
              <td class="px-5 py-4 sm:px-6">
                <div class="flex items-center gap-3">
                  <div class="skeleton h-10 w-10 rounded-2xl"></div>
                  <div class="space-y-2">
                    <div class="skeleton h-3.5 w-28"></div>
                    <div class="skeleton h-3 w-40"></div>
                  </div>
                </div>
              </td>
              <td class="px-5 py-4 sm:px-6"><div class="skeleton h-6 w-20 rounded-full"></div></td>
              <td class="px-5 py-4 sm:px-6"><div class="skeleton h-6 w-16 rounded-full"></div></td>
              <td class="px-5 py-4 sm:px-6"><div class="skeleton ml-auto h-8 w-20 rounded-xl"></div></td>
            </tr>
          </tbody>

          <tbody v-else-if="filteredUsers.length" class="divide-y divide-ink-100">
            <tr
              v-for="user in paginatedUsers"
              :key="user.id"
              class="transition-colors duration-200 hover:bg-brand-50/40"
            >
              <td class="px-5 py-4 sm:px-6">
                <div class="flex items-center gap-3">
                  <span
                    :class="[
                      'grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-sm font-bold text-white shadow-soft',
                      avatarClass(user.role),
                    ]"
                  >
                    {{ initials(user.name) }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-ink-800">{{ user.name }}</p>
                    <p class="mt-0.5 truncate text-xs text-ink-400">{{ user.email }}</p>
                  </div>
                </div>
              </td>

              <td class="px-5 py-4 sm:px-6">
                <span :class="['chip', roleInfoForName(user.role).chip]">
                  <span :class="['h-1.5 w-1.5 rounded-full', roleDot(user.role)]"></span>
                  {{ roleInfoForName(user.role).short }}
                </span>
              </td>

              <td class="px-5 py-4 sm:px-6">
                <span class="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <span class="relative flex h-2 w-2">
                    <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60"></span>
                    <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                  </span>
                  {{ user.status || 'Active' }}
                </span>
              </td>

              <td class="px-5 py-4 sm:px-6">
                <div v-if="canManageUsers" class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 hover:shadow-soft"
                    title="Edit"
                    aria-label="Edit user"
                    @click="openEditModal(user)"
                  >
                    <Pencil :size="16" />
                  </button>
                  <button
                    v-if="isAdminUser(user)"
                    type="button"
                    disabled
                    class="grid h-9 w-9 cursor-not-allowed place-items-center rounded-xl border border-ink-100 bg-white text-ink-300 opacity-60"
                    title="Administrator accounts are protected"
                    aria-label="Delete user (administrator accounts are protected)"
                  >
                    <Trash2 :size="16" />
                  </button>
                  <button
                    v-else
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 hover:shadow-soft"
                    title="Delete"
                    aria-label="Delete user"
                    @click="deleteUser(user.id)"
                  >
                    <Trash2 :size="16" />
                  </button>
                </div>
                <span v-else class="block text-right text-xs text-ink-300">—</span>
              </td>
            </tr>
          </tbody>

          <tbody v-else>
            <tr>
              <td colspan="4" class="px-5 py-16 text-center sm:px-6">
                <div class="mx-auto flex max-w-sm flex-col items-center">
                  <span class="grid h-14 w-14 place-items-center rounded-2xl bg-ink-50 text-ink-400">
                    <Search :size="24" />
                  </span>
                  <p class="mt-4 font-display text-base font-bold text-ink-800">
                    {{ emptyMessage }}
                  </p>
                  <p class="mt-1 text-sm text-ink-400">Try another search term or role filter.</p>
                  <button
                    v-if="searchQuery || roleFilter !== 'ALL'"
                    type="button"
                    class="btn-outline btn-sm mt-4"
                    @click="clearFilters"
                  >
                    Clear filters
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex flex-col gap-3 border-t border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p class="text-xs text-ink-400">
          Showing
          <span class="font-semibold text-ink-600">{{ rangeStart }}–{{ rangeEnd }}</span>
          of {{ filteredUsers.length }} accounts
        </p>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="btn-outline btn-sm !px-2.5"
            :disabled="currentPage === 1"
            aria-label="Previous page"
            @click="goToPage(currentPage - 1)"
          >
            <ChevronLeft :size="16" />
            <span class="hidden sm:inline">Previous</span>
          </button>

          <button
            v-for="page in visiblePages"
            :key="page"
            type="button"
            :class="[
              'grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold transition-all duration-200',
              page === currentPage
                ? 'bg-ink-900 text-white shadow-soft'
                : 'text-ink-500 hover:bg-brand-50 hover:text-brand-700',
            ]"
            :aria-label="`Page ${page}`"
            :aria-current="page === currentPage ? 'page' : undefined"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>

          <button
            type="button"
            class="btn-outline btn-sm !px-2.5"
            :disabled="currentPage === totalPages"
            aria-label="Next page"
            @click="goToPage(currentPage + 1)"
          >
            <span class="hidden sm:inline">Next</span>
            <ChevronRight :size="16" />
          </button>
        </div>
      </div>
    </div>

    <!-- Add / edit modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showModal"
          class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          @click.self="closeModal"
        >
          <div class="card modal-panel max-h-[90vh] w-full max-w-lg overflow-y-auto shadow-lift">
            <div class="relative overflow-hidden bg-gradient-to-br from-brand-600 to-indigo-700 px-6 py-5 text-white">
              <div class="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl"></div>
              <div class="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
              <div class="relative flex items-center gap-3 pr-8">
                <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                  <UserRoundPlus v-if="!isEditing" :size="20" />
                  <UserRoundPen v-else :size="20" />
                </span>
                <div class="min-w-0">
                  <h2 class="font-display text-lg font-bold">
                    {{ isEditing ? 'Edit user' : 'Add new user' }}
                  </h2>
                  <p class="mt-0.5 text-xs text-white/70">
                    {{ isEditing ? 'Update account details and access level.' : 'Create an account and assign an access level.' }}
                  </p>
                </div>
              </div>
              <button
                type="button"
                class="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
                aria-label="Close"
                @click="closeModal"
              >
                <X :size="18" />
              </button>
            </div>

            <form class="p-6" @submit.prevent="isEditing ? updateUser() : addUser()">
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label class="label" for="user-name">Full name</label>
                  <input id="user-name" v-model="formData.name" type="text" placeholder="e.g. Jane Doe" required class="input" />
                </div>

                <div>
                  <label class="label" for="user-email">Email address</label>
                  <input id="user-email" v-model="formData.email" type="email" placeholder="jane@example.com" required class="input" />
                </div>

                <template v-if="!isEditing">
                  <div>
                    <label class="label" for="user-password">Password</label>
                    <input id="user-password" v-model="formData.password" type="password" placeholder="At least 8 characters" minlength="8" required class="input" />
                  </div>

                  <div>
                    <label class="label" for="user-confirm">Confirm password</label>
                    <input id="user-confirm" v-model="formData.confirmPassword" type="password" placeholder="Repeat password" minlength="8" required class="input" />
                  </div>
                </template>

                <div class="sm:col-span-2">
                  <label class="label" for="user-role">Role</label>
                  <div class="relative">
                    <select id="user-role" v-model="formData.role" required class="input appearance-none pr-10">
                      <option value="" disabled>Select an access level</option>
                      <option value="ADMIN">Administrator — full system access</option>
                      <option value="MANAGER">Manager — business operations</option>
                      <option value="STAFF">Staff — daily operations</option>
                      <option value="USER">Customer — storefront account</option>
                    </select>
                    <ChevronDown class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400" :size="16" />
                  </div>
                  <p class="mt-1.5 text-xs text-ink-400">
                    The role controls which admin tools this account can access.
                  </p>
                </div>
              </div>

              <div class="mt-6 flex flex-col-reverse gap-3 border-t border-ink-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" class="btn-secondary btn-sm" @click="closeModal">Cancel</button>
                <button type="submit" class="btn-primary btn-sm">
                  {{ isEditing ? 'Save changes' : 'Create user' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import axios from 'axios'
import {
  Search,
  X,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  CircleAlert,
  Users,
  ShieldCheck,
  Briefcase,
  ShoppingBag,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  UserRoundPlus,
  UserRoundPen,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { ROLES, roleMeta } from '@/constants/roles'
import { PERMISSIONS, can } from '@/constants/permissions'
import { toast } from '@/utils/toast'
import PageHeader from '@/components/admin/PageHeader.vue'

const authStore = useAuthStore()
const canManageUsers = computed(() => can(authStore.user?.roleId, PERMISSIONS.USERS_MANAGE))

const ROLE_IDS_BY_NAME = {
  ADMIN: ROLES.ADMIN,
  MANAGER: ROLES.MANAGER,
  STAFF: ROLES.STAFF,
  USER: ROLES.USER,
}
const roleInfoForName = (name) => roleMeta(ROLE_IDS_BY_NAME[String(name || '').toUpperCase()])

const AVATAR_GRADIENTS = {
  ADMIN: 'from-violet-500 to-indigo-600',
  MANAGER: 'from-sky-500 to-blue-600',
  STAFF: 'from-amber-500 to-orange-600',
  USER: 'from-brand-500 to-indigo-600',
}
const ROLE_DOTS = {
  ADMIN: 'bg-purple-500',
  MANAGER: 'bg-blue-500',
  STAFF: 'bg-amber-500',
  USER: 'bg-brand-500',
}
const avatarClass = (role) =>
  AVATAR_GRADIENTS[String(role || '').toUpperCase()] || AVATAR_GRADIENTS.USER
const roleDot = (role) => ROLE_DOTS[String(role || '').toUpperCase()] || ROLE_DOTS.USER
const isAdminUser = (user) =>
  String(user?.role || '').toUpperCase() === 'ADMIN' || Number(user?.role) === ROLES.ADMIN
const initials = (name) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/* ================= API ================= */
const API_USERS_URL = '/api/users'

/* ================= STATE ================= */
const users = ref([])
const searchQuery = ref('')
const roleFilter = ref('ALL')
const currentPage = ref(1)
const showModal = ref(false)
const isEditing = ref(false)
const editingUserId = ref(null)
const errorMessage = ref('')
const loading = ref(false)

const formData = ref({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: ''
})

/* ================= DERIVED DATA ================= */
const countByRole = (role) =>
  users.value.filter((u) => String(u.role || '').toUpperCase() === role).length

const stats = computed(() => [
  {
    label: 'Total accounts',
    value: users.value.length,
    hint: 'Registered users',
    icon: Users,
    iconClass: 'bg-brand-50 text-brand-600',
    glow: 'bg-brand-100',
  },
  {
    label: 'Administrators',
    value: countByRole('ADMIN'),
    hint: 'Full system access',
    icon: ShieldCheck,
    iconClass: 'bg-purple-50 text-purple-600',
    glow: 'bg-purple-100',
  },
  {
    label: 'Team members',
    value: countByRole('MANAGER') + countByRole('STAFF'),
    hint: 'Managers & staff',
    icon: Briefcase,
    iconClass: 'bg-sky-50 text-sky-600',
    glow: 'bg-sky-100',
  },
  {
    label: 'Customers',
    value: countByRole('USER'),
    hint: 'Storefront accounts',
    icon: ShoppingBag,
    iconClass: 'bg-emerald-50 text-emerald-600',
    glow: 'bg-emerald-100',
  },
])

const roleTabs = computed(() => [
  { key: 'ALL', label: 'All users', count: users.value.length },
  { key: 'ADMIN', label: 'Admins', count: countByRole('ADMIN') },
  { key: 'MANAGER', label: 'Managers', count: countByRole('MANAGER') },
  { key: 'STAFF', label: 'Staff', count: countByRole('STAFF') },
  { key: 'USER', label: 'Customers', count: countByRole('USER') },
])

const filteredUsers = computed(() => {
  const term = searchQuery.value.trim().toLowerCase()
  return users.value.filter((u) => {
    const matchesRole = roleFilter.value === 'ALL' ||
      String(u.role || '').toUpperCase() === roleFilter.value
    const matchesSearch = !term ||
      String(u.name || '').toLowerCase().includes(term) ||
      String(u.email || '').toLowerCase().includes(term)
    return matchesRole && matchesSearch
  })
})

/* ================= PAGINATION ================= */
const PAGE_SIZE = 10

const totalPages = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / PAGE_SIZE)))

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredUsers.value.slice(start, start + PAGE_SIZE)
})

const rangeStart = computed(() =>
  filteredUsers.value.length ? (currentPage.value - 1) * PAGE_SIZE + 1 : 0,
)
const rangeEnd = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, filteredUsers.value.length),
)

const visiblePages = computed(() => {
  const total = totalPages.value
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1)
  let start = Math.max(1, currentPage.value - 1)
  const end = Math.min(total, start + 4)
  start = Math.max(1, end - 4)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
})

const goToPage = (page) => {
  currentPage.value = Math.min(Math.max(page, 1), totalPages.value)
}

watch([searchQuery, roleFilter], () => {
  currentPage.value = 1
})

watch(() => users.value.length, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})

const emptyMessage = computed(() =>
  users.value.length ? 'No users match your filters' : 'No users found'
)

/* ================= LOAD USERS ================= */
const loadUsers = async () => {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await axios.get(API_USERS_URL, { withCredentials: true })
    users.value = res.data
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Failed to load users'
  } finally {
    loading.value = false
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && showModal.value) closeModal()
}

onMounted(() => {
  loadUsers()
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

/* ================= CRUD ================= */
const addUser = async () => {
  if (formData.value.password !== formData.value.confirmPassword) {
    toast.error('Passwords do not match')
    return
  }

  try {
    errorMessage.value = ''
    await axios.post(
      API_USERS_URL,
      {
        name: formData.value.name,
        email: formData.value.email,
        password: formData.value.password,
        role: formData.value.role,
      },
      { withCredentials: true }
    )
    await loadUsers()
    closeModal()
    toast.success('User created successfully')
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Failed to create user'
  }
}

const updateUser = async () => {
  try {
    errorMessage.value = ''
    await axios.put(
      `${API_USERS_URL}/${editingUserId.value}`,
      {
        name: formData.value.name,
        email: formData.value.email,
        role: formData.value.role,
      },
      { withCredentials: true }
    )
    await loadUsers()
    closeModal()
    toast.success('User updated successfully')
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Failed to update user'
  }
}

const deleteUser = async (id) => {
  if (!(await toast.confirm('Delete this user account? This cannot be undone.'))) return

  try {
    errorMessage.value = ''
    await axios.delete(`${API_USERS_URL}/${id}`, { withCredentials: true })
    await loadUsers()
    toast.success('User deleted')
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Delete failed'
  }
}

/* ================= UI ================= */
const openAddModal = () => {
  resetForm()
  isEditing.value = false
  showModal.value = true
}

const openEditModal = (user) => {
  isEditing.value = true
  editingUserId.value = user.id
  formData.value = {
    name: user.name,
    email: user.email,
    password: '',
    confirmPassword: '',
    role: user.role,
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  isEditing.value = false
  editingUserId.value = null
  resetForm()
}

const resetForm = () => {
  formData.value = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  }
}

const clearFilters = () => {
  searchQuery.value = ''
  roleFilter.value = 'ALL'
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-panel,
.modal-leave-active .modal-panel {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
}

.modal-enter-from .modal-panel,
.modal-leave-to .modal-panel {
  opacity: 0;
  transform: translateY(16px) scale(0.98);
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-active,
  .modal-leave-active,
  .modal-enter-active .modal-panel,
  .modal-leave-active .modal-panel {
    transition: none;
  }
}
</style>
