<template>
  <div class="space-y-6">
    <PageHeader
      title="Banners"
      :subtitle="`Manage promotional banners and their placement · ${bannerStore.banners.length} total`"
    >
      <template #actions>
        <button
          type="button"
          class="btn-outline btn-sm"
          :disabled="bannerStore.loading"
          @click="bannerStore.fetchBanners()"
        >
          <RefreshCw :size="16" :class="bannerStore.loading ? 'animate-spin' : ''" />
          <span class="hidden sm:inline">Refresh</span>
        </button>
        <button
          v-if="canManageBanners"
          type="button"
          class="btn-primary btn-sm"
          @click="openCreate"
        >
          <Plus :size="16" /> Add banner
        </button>
      </template>
    </PageHeader>

    <!-- Overview -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            :class="['grid h-11 w-11 shrink-0 place-items-center rounded-2xl', stat.iconClass]"
          >
            <component :is="stat.icon" :size="20" />
          </span>
        </div>
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="bannerStore.error"
      role="alert"
      class="card flex items-center gap-3 border-red-100 bg-red-50 p-4 text-sm text-red-700"
    >
      <CircleAlert :size="18" class="shrink-0" />
      <span class="font-medium">{{ bannerStore.error }}</span>
      <button
        type="button"
        class="ml-auto shrink-0 font-semibold underline hover:no-underline"
        @click="bannerStore.fetchBanners()"
      >
        Retry
      </button>
    </div>

    <!-- Filters -->
    <div class="card space-y-4 p-4">
      <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div class="relative w-full xl:max-w-xs">
          <Search
            class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18"
          />
          <input
            v-model="search"
            type="search"
            placeholder="Search banners..."
            aria-label="Search banners"
            class="input pl-10"
          />
          <button
            v-if="search"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-400 transition hover:bg-ink-100 hover:text-ink-600"
            aria-label="Clear search"
            @click="search = ''"
          >
            <X :size="16" />
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <select v-model="statusFilter" class="input appearance-none py-2 pr-9 text-sm">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <ChevronDown
              class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
              :size="15"
            />
          </div>

          <button v-if="hasFilters" type="button" class="btn-ghost btn-sm" @click="clearFilters">
            Clear filters
          </button>
        </div>
      </div>
    </div>

    <!-- Banner list -->
    <div class="card overflow-hidden">
      <div v-if="bannerStore.loading" class="space-y-3 p-6">
        <div v-for="n in 5" :key="n" class="flex items-center gap-4">
          <div class="skeleton h-12 w-20 rounded-lg"></div>
          <div class="skeleton h-4 w-40"></div>
          <div class="skeleton h-6 w-20 rounded-full"></div>
          <div class="skeleton ml-auto h-4 w-10"></div>
          <div class="skeleton h-9 w-16 rounded-lg"></div>
        </div>
      </div>

      <EmptyState
        v-else-if="!filteredBanners.length"
        icon="Image"
        :title="hasFilters ? 'No matching banners' : 'No banners yet'"
        :description="
          hasFilters
            ? 'Try a different search or status.'
            : 'Create a banner to feature it on the storefront.'
        "
      >
        <button v-if="hasFilters" type="button" class="btn-secondary btn-sm" @click="clearFilters">
          Clear filters
        </button>
        <button
          v-else-if="canManageBanners"
          type="button"
          class="btn-primary btn-sm"
          @click="openCreate"
        >
          <Plus :size="16" /> Add banner
        </button>
      </EmptyState>

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead class="bg-ink-50/70 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="px-5 py-3.5 sm:px-6">Image</th>
              <th class="px-5 py-3.5 sm:px-6">Title</th>
              <th class="px-5 py-3.5 sm:px-6">Link</th>
              <th class="px-5 py-3.5 sm:px-6">Status</th>
              <th class="px-5 py-3.5 sm:px-6">Position</th>
              <th class="px-5 py-3.5 text-right sm:px-6">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-ink-100">
            <tr
              v-for="b in paginatedBanners"
              :key="b.id"
              class="transition-colors duration-200 hover:bg-brand-50/40"
            >
              <td class="px-5 py-4 sm:px-6">
                <div class="grid h-12 w-20 place-items-center overflow-hidden rounded-lg bg-ink-50 ring-1 ring-ink-100">
                  <img
                    :src="bannerImage(b.image_url)"
                    :alt="b.title"
                    class="h-full w-full object-cover"
                    @error="(e) => (e.target.style.visibility = 'hidden')"
                  />
                </div>
              </td>

              <td class="px-5 py-4 font-semibold text-ink-800 sm:px-6">{{ b.title }}</td>

              <td class="px-5 py-4 sm:px-6">
                <span v-if="b.link" class="chip max-w-[180px] truncate bg-ink-50 text-ink-600">
                  {{ b.link }}
                </span>
                <span v-else class="text-xs text-ink-300">—</span>
              </td>

              <td class="px-5 py-4 sm:px-6">
                <span
                  :class="[
                    'chip',
                    b.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-ink-100 text-ink-500',
                  ]"
                >
                  <span
                    :class="[
                      'h-1.5 w-1.5 rounded-full',
                      b.status === 'active' ? 'bg-emerald-500' : 'bg-ink-400',
                    ]"
                  ></span>
                  {{ b.status }}
                </span>
              </td>

              <td class="px-5 py-4 text-ink-600 sm:px-6">{{ b.position }}</td>

              <td class="px-5 py-4 sm:px-6">
                <div v-if="canManageBanners" class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 hover:shadow-soft"
                    title="Edit"
                    aria-label="Edit banner"
                    @click="openEdit(b)"
                  >
                    <Pencil :size="16" />
                  </button>
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 hover:shadow-soft"
                    title="Delete"
                    aria-label="Delete banner"
                    @click="deleteBanner(b)"
                  >
                    <Trash2 :size="16" />
                  </button>
                </div>
                <span v-else class="block text-right text-xs text-ink-300">—</span>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="flex flex-col gap-3 border-t border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p class="text-xs text-ink-400">
            Showing
            <span class="font-semibold text-ink-600">{{ rangeStart }}–{{ rangeEnd }}</span>
            of {{ filteredBanners.length }} banners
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
    </div>

    <!-- Add / edit modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="showModal"
          class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm"
          @click.self="closeModal"
        >
          <div class="card modal-panel max-h-[90vh] w-full max-w-xl overflow-y-auto shadow-lift">
            <div class="relative overflow-hidden bg-gradient-to-br from-brand-600 to-indigo-700 px-6 py-5 text-white">
              <div class="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl"></div>
              <div class="pointer-events-none absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
              <div class="relative flex items-center gap-3 pr-8">
                <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                  <Images :size="20" />
                </span>
                <div class="min-w-0">
                  <h2 class="font-display text-lg font-bold">
                    {{ isEdit ? 'Edit banner' : 'Add banner' }}
                  </h2>
                  <p class="mt-0.5 text-xs text-white/70">
                    {{ isEdit ? 'Update banner details and placement.' : 'Create a new promotional banner.' }}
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

            <div class="space-y-5 p-6">
              <div>
                <label class="label" for="banner-title">Banner title</label>
                <input
                  id="banner-title"
                  v-model="form.title"
                  type="text"
                  placeholder="e.g. Summer sale"
                  class="input"
                  required
                />
              </div>

              <div>
                <label class="label" for="banner-link">Redirect link</label>
                <input
                  id="banner-link"
                  v-model="form.link"
                  type="text"
                  placeholder="/products"
                  class="input"
                />
              </div>

              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label class="label" for="banner-position">Position</label>
                  <input
                    id="banner-position"
                    v-model.number="form.position"
                    type="number"
                    min="1"
                    step="1"
                    class="input"
                    required
                  />
                  <p v-if="positionError" class="mt-1 text-xs font-medium text-red-600">
                    Position must be a positive number (1 or greater)
                  </p>
                </div>

                <div>
                  <label class="label" for="banner-status">Status</label>
                  <div class="relative">
                    <select id="banner-status" v-model="form.status" class="input appearance-none pr-9">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <ChevronDown
                      class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
                      :size="16"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label class="label" for="banner-image">
                  Banner image
                  <span v-if="isEdit" class="font-normal text-ink-400">(leave empty to keep current)</span>
                </label>
                <div class="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-ink-200 bg-ink-50/50 px-4 py-6 text-center transition-colors hover:border-brand-400 hover:bg-brand-50">
                  <input
                    id="banner-image"
                    type="file"
                    accept="image/jpeg,image/png"
                    class="hidden"
                    @change="handleImage"
                  />
                  <label
                    for="banner-image"
                    class="flex cursor-pointer flex-col items-center gap-1.5"
                  >
                    <span class="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand-600 shadow-soft ring-1 ring-ink-100">
                      <Plus :size="18" />
                    </span>
                    <span class="text-sm font-semibold text-ink-600">Click to upload JPG or PNG</span>
                    <span class="text-xs text-ink-400">Recommended: wide aspect ratio</span>
                  </label>
                </div>

                <img
                  v-if="imagePreview"
                  :src="imagePreview"
                  alt="Banner preview"
                  class="mt-4 h-28 w-full rounded-xl object-cover ring-1 ring-ink-100"
                />
              </div>
            </div>

            <div class="flex flex-col-reverse gap-3 border-t border-ink-100 px-6 py-5 sm:flex-row sm:justify-end">
              <button type="button" class="btn-secondary btn-sm" @click="closeModal">Cancel</button>
              <button
                type="button"
                class="btn-primary btn-sm"
                :disabled="!isFormValid"
                @click="saveBanner"
              >
                {{ isEdit ? 'Save changes' : 'Create banner' }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  Images,
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CircleAlert,
  CheckCircle2,
  XCircle,
} from 'lucide-vue-next'
import PageHeader from '@/components/admin/PageHeader.vue'
import EmptyState from '@/components/admin/EmptyState.vue'
import { useBannerStore } from '@/stores/banners'
import { useAuthStore } from '@/stores/auth'
import { PERMISSIONS, can } from '@/constants/permissions'
import { toast } from '@/utils/toast'

/* ================= STORES ================= */
const bannerStore = useBannerStore()
const authStore = useAuthStore()
const canManageBanners = computed(() => can(authStore.user?.roleId, PERMISSIONS.BANNERS_MANAGE))

/* ================= STATE ================= */
const search = ref('')
const statusFilter = ref('all')
const currentPage = ref(1)
const showModal = ref(false)
const isEdit = ref(false)
const imagePreview = ref(null)

const form = ref({
  id: null,
  title: '',
  link: '',
  status: 'active',
  position: 1,
  image: null,
})

/* ================= VALIDATION ================= */
const positionError = computed(() => form.value.position !== null && Number(form.value.position) <= 0)

const isFormValid = computed(() =>
  Boolean(
    form.value.title?.trim() &&
    Number(form.value.position) > 0 &&
    (isEdit.value || form.value.image),
  ),
)

/* ================= COMPUTED ================= */
const banners = computed(() => bannerStore.banners || [])

const stats = computed(() => {
  const all = banners.value
  const active = all.filter((b) => b.status === 'active').length
  return [
    {
      label: 'Total banners',
      value: all.length,
      hint: 'Across all placements',
      icon: Images,
      iconClass: 'bg-brand-50 text-brand-600',
      glow: 'bg-brand-100',
    },
    {
      label: 'Active',
      value: active,
      hint: 'Visible on storefront',
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
      glow: 'bg-emerald-100',
    },
    {
      label: 'Inactive',
      value: all.length - active,
      hint: 'Hidden from storefront',
      icon: XCircle,
      iconClass: 'bg-ink-100 text-ink-500',
      glow: 'bg-ink-200',
    },
  ]
})

const bannerImage = (url) => {
  if (!url) return ''
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('/')) return url
  return `/uploads/banners/${url}`
}

const hasFilters = computed(() => Boolean(search.value.trim()) || statusFilter.value !== 'all')

const filteredBanners = computed(() => {
  const term = search.value.trim().toLowerCase()
  return banners.value.filter((b) => {
    if (statusFilter.value !== 'all' && b.status !== statusFilter.value) return false
    return !term || (b.title || '').toLowerCase().includes(term)
  })
})

/* ================= PAGINATION ================= */
const PAGE_SIZE = 10

const totalPages = computed(() => Math.max(1, Math.ceil(filteredBanners.value.length / PAGE_SIZE)))

const paginatedBanners = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredBanners.value.slice(start, start + PAGE_SIZE)
})

const rangeStart = computed(() =>
  filteredBanners.value.length ? (currentPage.value - 1) * PAGE_SIZE + 1 : 0,
)
const rangeEnd = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, filteredBanners.value.length),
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

watch([search, statusFilter], () => {
  currentPage.value = 1
})

watch(() => bannerStore.banners.length, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})

const clearFilters = () => {
  search.value = ''
  statusFilter.value = 'all'
}

/* ================= CRUD ================= */
const saveBanner = async () => {
  if (!isFormValid.value) return

  try {
    const message = isEdit.value ? 'Banner updated' : 'Banner created'
    if (isEdit.value) {
      await bannerStore.updateBanner(form.value.id, form.value)
    } else {
      await bannerStore.createBanner(form.value)
    }
    closeModal()
    toast.success(message)
  } catch {
    toast.error(bannerStore.error || 'Action failed')
  }
}

const deleteBanner = async (b) => {
  if (!(await toast.confirm(`Delete "${b.title}"? This cannot be undone.`))) return
  try {
    await bannerStore.deleteBanner(b.id)
    toast.success('Banner deleted')
  } catch {
    toast.error(bannerStore.error || 'Delete failed')
  }
}

/* ================= MODAL ================= */
const openCreate = () => {
  resetForm()
  isEdit.value = false
  showModal.value = true
}

const openEdit = (b) => {
  form.value = {
    id: b.id,
    title: b.title || '',
    link: b.link || '',
    status: b.status || 'active',
    position: b.position,
    image: null,
  }
  imagePreview.value = bannerImage(b.image_url)
  isEdit.value = true
  showModal.value = true
}

const closeModal = () => {
  if (imagePreview.value?.startsWith('blob:')) URL.revokeObjectURL(imagePreview.value)
  showModal.value = false
  isEdit.value = false
  resetForm()
}

const resetForm = () => {
  form.value = {
    id: null,
    title: '',
    link: '',
    status: 'active',
    position: 1,
    image: null,
  }
  imagePreview.value = null
}

const handleImage = (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  if (imagePreview.value?.startsWith('blob:')) URL.revokeObjectURL(imagePreview.value)
  form.value.image = file
  imagePreview.value = URL.createObjectURL(file)
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && showModal.value) closeModal()
}

/* ================= LOAD ================= */
onMounted(async () => {
  window.addEventListener('keydown', handleKeydown)
  try {
    await bannerStore.fetchBanners()
  } catch { /* silent — store exposes error */ }
})

onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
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
