<template>
  <div class="space-y-6">
    <PageHeader
      title="Product inventory"
      :subtitle="`Manage catalog, pricing, and stock · ${productStore.products.length} items`"
    >
      <template #actions>
        <button
          type="button"
          class="btn-outline btn-sm"
          :disabled="productStore.loading"
          @click="productStore.fetchAllProducts()"
        >
          <RefreshCw :size="16" :class="productStore.loading ? 'animate-spin' : ''" />
          <span class="hidden sm:inline">Refresh</span>
        </button>
        <button
          v-if="canManageProducts"
          type="button"
          class="btn-primary btn-sm"
          @click="openModal"
        >
          <Plus :size="16" /> Add product
        </button>
      </template>
    </PageHeader>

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
            :class="['grid h-11 w-11 shrink-0 place-items-center rounded-2xl', stat.iconClass]"
          >
            <component :is="stat.icon" :size="20" />
          </span>
        </div>
      </div>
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
            placeholder="Search products..."
            aria-label="Search products"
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
            <select v-model="selectedCategory" class="input appearance-none py-2 pr-9 text-sm">
              <option value="default">All categories</option>
              <option v-for="category in categoryStore.categories" :key="category.id" :value="category.name">
                {{ category.name }}
              </option>
            </select>
            <ChevronDown class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" :size="15" />
          </div>

          <div class="relative">
            <select v-model="selectedBrand" class="input appearance-none py-2 pr-9 text-sm">
              <option value="">All brands</option>
              <option v-for="brand in brandStore.brands" :key="brand.id" :value="brand.name">
                {{ brand.name }}
              </option>
            </select>
            <ChevronDown class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" :size="15" />
          </div>

          <div class="relative">
            <select v-model="sortBy" class="input appearance-none py-2 pr-9 text-sm">
              <option value="default">Sort: Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>
            <ChevronDown class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" :size="15" />
          </div>

          <button
            v-if="hasFilters"
            type="button"
            class="btn-ghost btn-sm"
            @click="clearFilters"
          >
            Clear filters
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4">
        <button
          v-for="tab in stockTabs"
          :key="tab.key"
          type="button"
          :class="[
            'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200',
            stockFilter === tab.key
              ? 'bg-ink-900 text-white shadow-soft'
              : 'border border-ink-100 bg-white text-ink-500 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700',
          ]"
          @click="stockFilter = tab.key"
        >
          {{ tab.label }}
          <span
            :class="[
              'grid min-w-[20px] place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold',
              stockFilter === tab.key ? 'bg-white/15 text-white' : 'bg-ink-100 text-ink-500',
            ]"
          >
            {{ tab.count }}
          </span>
        </button>
        <span class="ml-auto text-xs text-ink-400">
          {{ filteredProducts.length }} of {{ productStore.products.length }} products
        </span>
      </div>
    </div>

    <!-- Product list -->
    <div class="card overflow-hidden">
      <div v-if="productStore.loading" class="p-10 text-center">
        <div class="mx-auto h-10 w-10 animate-spin rounded-full border-b-2 border-brand-600"></div>
        <p class="mt-4 text-sm text-ink-500">Loading products...</p>
      </div>

      <div v-else-if="productStore.error" class="flex flex-col items-center px-6 py-14 text-center">
        <span class="grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600">
          <CircleAlert :size="24" />
        </span>
        <p class="mt-4 text-sm font-medium text-red-700">{{ productStore.error }}</p>
        <button class="btn-outline btn-sm mt-4" type="button" @click="productStore.fetchAllProducts()">
          Retry
        </button>
      </div>

      <EmptyState
        v-else-if="!filteredProducts.length"
        icon="Package"
        :title="hasFilters ? 'No matching products' : 'No products yet'"
        :description="hasFilters ? 'Try a different search or clear your filters.' : 'Products will appear here once they are added.'"
      >
        <button v-if="hasFilters" type="button" class="btn-secondary btn-sm" @click="clearFilters">
          Clear filters
        </button>
      </EmptyState>

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[820px] text-left text-sm">
          <thead class="bg-ink-50/70 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="px-5 py-3.5 sm:px-6">Product</th>
              <th class="px-5 py-3.5 sm:px-6">Category</th>
              <th class="px-5 py-3.5 sm:px-6">Brand</th>
              <th class="px-5 py-3.5 sm:px-6">Price</th>
              <th class="px-5 py-3.5 sm:px-6">Stock</th>
              <th class="px-5 py-3.5 text-right sm:px-6">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-ink-100">
            <tr
              v-for="p in paginatedProducts"
              :key="p.id"
              class="transition-colors duration-200 hover:bg-brand-50/40"
            >
              <td class="px-5 py-4 sm:px-6">
                <div class="flex items-center gap-3">
                  <img
                    :src="p.image || placeholderImage"
                    :alt="p.name"
                    class="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-ink-100"
                    @error="onImageError"
                  />
                  <div class="min-w-0">
                    <p class="truncate font-semibold text-ink-800">{{ p.name }}</p>
                    <p class="mt-0.5 max-w-md truncate text-xs text-ink-400">
                      {{ p.description || 'No description provided.' }}
                    </p>
                  </div>
                </div>
              </td>

              <td class="px-5 py-4 sm:px-6">
                <span class="chip bg-ink-50 text-ink-600">{{ p.category || 'Uncategorized' }}</span>
              </td>

              <td class="px-5 py-4 text-ink-600 sm:px-6">{{ p.brand || '—' }}</td>

              <td class="px-5 py-4 font-semibold text-ink-900 sm:px-6">
                ${{ formatPrice(p.price) }}
              </td>

              <td class="px-5 py-4 sm:px-6">
                <span
                  :class="[
                    'chip',
                    stockStatus(p) === 'out' ? 'bg-red-50 text-red-700' :
                      stockStatus(p) === 'low' ? 'bg-amber-50 text-amber-700' :
                        'bg-emerald-50 text-emerald-700',
                  ]"
                >
                  <span
                    :class="[
                      'h-1.5 w-1.5 rounded-full',
                      stockStatus(p) === 'out' ? 'bg-red-500' :
                        stockStatus(p) === 'low' ? 'bg-amber-500' : 'bg-emerald-500',
                    ]"
                  ></span>
                  {{ p.stock ?? '—' }}
                  <span v-if="stockStatus(p) === 'out'">· Out</span>
                  <span v-else-if="stockStatus(p) === 'low'">· Low</span>
                </span>
              </td>

              <td class="px-5 py-4 sm:px-6">
                <div v-if="canManageProducts" class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 hover:shadow-soft"
                    title="Edit"
                    aria-label="Edit product"
                    @click="editProduct(p)"
                  >
                    <Pencil :size="16" />
                  </button>
                  <button
                    type="button"
                    class="grid h-9 w-9 place-items-center rounded-xl border border-ink-100 bg-white text-ink-500 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 hover:shadow-soft"
                    title="Delete"
                    aria-label="Delete product"
                    @click="deleteProduct(p)"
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
            of {{ filteredProducts.length }} products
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
                  <Package :size="20" />
                </span>
                <div class="min-w-0">
                  <h2 class="font-display text-lg font-bold">
                    {{ isEditing ? 'Edit product' : 'Add product' }}
                  </h2>
                  <p class="mt-0.5 text-xs text-white/70">
                    {{ isEditing ? 'Update product details, pricing, and stock.' : 'Add a new item to your catalog.' }}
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
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="sm:col-span-2">
                  <label class="label" for="product-name">Product name</label>
                  <input id="product-name" v-model="form.name" type="text" placeholder="e.g. Wireless Headphones" class="input" required />
                </div>

                <div class="sm:col-span-2">
                  <label class="label" for="product-description">Description</label>
                  <textarea
                    id="product-description"
                    v-model="form.description"
                    rows="3"
                    placeholder="Describe the product..."
                    class="input resize-y"
                  ></textarea>
                </div>

                <div class="sm:col-span-2">
                  <label class="label" for="product-image">
                    Product image
                    <span v-if="isEditing" class="font-normal text-ink-400">(leave empty to keep current)</span>
                  </label>
                  <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      id="product-image"
                      ref="fileInput"
                      type="file"
                      accept="image/*"
                      class="input py-2"
                      @change="handleImage"
                    />
                    <img
                      v-if="imagePreview"
                      :src="imagePreview"
                      alt="Image preview"
                      class="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-ink-100"
                    />
                  </div>
                </div>

                <div>
                  <label class="label" for="product-brand">Brand</label>
                  <div class="relative">
                    <select id="product-brand" v-model="form.brandId" class="input appearance-none pr-9">
                      <option value="">Select brand</option>
                      <option v-for="b in brandStore.brands" :key="b.id" :value="b.id">{{ b.name }}</option>
                    </select>
                    <ChevronDown class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" :size="16" />
                  </div>
                </div>

                <div>
                  <label class="label" for="product-category">Category</label>
                  <div class="relative">
                    <select id="product-category" v-model="form.categoryId" class="input appearance-none pr-9" required>
                      <option value="">Select category</option>
                      <option v-for="c in categoryStore.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                    </select>
                    <ChevronDown class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" :size="16" />
                  </div>
                </div>

                <div>
                  <label class="label" for="product-price">Price ($)</label>
                  <input id="product-price" type="number" v-model.number="form.price" min="0" step="0.01" placeholder="0.00" class="input" required />
                  <p v-if="priceError" class="mt-1 text-xs font-medium text-red-600">Price must be greater than 0</p>
                </div>

                <div>
                  <label class="label" for="product-stock">Stock</label>
                  <input id="product-stock" type="number" v-model.number="form.stock" min="0" placeholder="0" class="input" required />
                  <p v-if="stockError" class="mt-1 text-xs font-medium text-red-600">Stock must be greater than 0</p>
                </div>
              </div>

              <div class="flex flex-col-reverse gap-3 border-t border-ink-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" class="btn-secondary btn-sm" @click="closeModal">Cancel</button>
                <button type="button" class="btn-primary btn-sm" :disabled="!isFormValid" @click="saveProduct">
                  {{ isEditing ? 'Save changes' : 'Create product' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CircleAlert,
  Package,
  AlertTriangle,
  PackageX,
  Tags,
} from 'lucide-vue-next'
import { useProduct } from '@/stores/products'
import { useBrand } from '@/stores/brands'
import { useCategory } from '@/stores/categories'
import { useAuthStore } from '@/stores/auth'
import { PERMISSIONS, can } from '@/constants/permissions'
import { toast } from '@/utils/toast'

import PageHeader from '@/components/admin/PageHeader.vue'
import EmptyState from '@/components/admin/EmptyState.vue'

/* ================= STORES ================= */
const productStore = useProduct()
const brandStore = useBrand()
const categoryStore = useCategory()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const canManageProducts = computed(() => can(authStore.user?.roleId, PERMISSIONS.PRODUCTS_MANAGE))

/* ================= STATE ================= */
const search = ref('')
const showModal = ref(false)
const isEditing = ref(false)
const sortBy = ref('default')
const selectedBrand = ref('')
const selectedCategory = ref('default')
const stockFilter = ref('ALL')
const currentPage = ref(1)
const imageFile = ref(null)
const imagePreview = ref(null)
const fileInput = ref(null)

const form = ref({
  id: null,
  name: '',
  description: '',
  price: null,
  stock: null,
  categoryId: '',
  brandId: '',
})

const placeholderImage =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 24 24' fill='none' stroke='#94a3b8' stroke-width='1.5'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1.5'/><path d='M21 15l-5-5L5 21'/></svg>",
  )

/* ================= SEARCH SYNC ================= */
watch(
  () => route.query.search,
  (value) => {
    search.value = typeof value === 'string' ? value : ''
  },
  { immediate: true },
)

watch(search, (value) => {
  const current = typeof route.query.search === 'string' ? route.query.search : ''
  if (value === current) return
  const query = { ...route.query }
  if (value) query.search = value
  else delete query.search
  router.replace({ query })
})

/* ================= VALIDATION ================= */
const priceError = computed(() => form.value.price !== null && form.value.price <= 0)
const stockError = computed(() => form.value.stock !== null && form.value.stock <= 0)

const isFormValid = computed(() =>
  Boolean(
    form.value.name?.trim() &&
    form.value.categoryId &&
    Number(form.value.price) > 0 &&
    Number(form.value.stock) > 0,
  ),
)

/* ================= COMPUTED ================= */
const PAGE_SIZE = 10

const stockOf = (product) => Number(product?.stock)
const stockStatus = (product) => {
  const stock = stockOf(product)
  if (stock === 0) return 'out'
  if (stock > 0 && stock <= 10) return 'low'
  return 'ok'
}

const stats = computed(() => {
  const products = productStore.products || []
  const lowStock = products.filter((p) => stockStatus(p) === 'low').length
  const outOfStock = products.filter((p) => stockStatus(p) === 'out').length
  const categories = new Set(products.map((p) => p.category).filter(Boolean)).size
  return [
    {
      label: 'Total products',
      value: products.length,
      hint: 'Items in the catalog',
      icon: Package,
      iconClass: 'bg-brand-50 text-brand-600',
      glow: 'bg-brand-100',
    },
    {
      label: 'Low stock',
      value: lowStock,
      hint: '10 units or fewer',
      icon: AlertTriangle,
      iconClass: 'bg-amber-50 text-amber-600',
      glow: 'bg-amber-100',
    },
    {
      label: 'Out of stock',
      value: outOfStock,
      hint: 'Needs restocking',
      icon: PackageX,
      iconClass: 'bg-red-50 text-red-600',
      glow: 'bg-red-100',
    },
    {
      label: 'Categories',
      value: categories,
      hint: 'Unique product groups',
      icon: Tags,
      iconClass: 'bg-emerald-50 text-emerald-600',
      glow: 'bg-emerald-100',
    },
  ]
})

const stockTabs = computed(() => {
  const products = productStore.products || []
  return [
    { key: 'ALL', label: 'All products', count: products.length },
    { key: 'LOW', label: 'Low stock', count: products.filter((p) => stockStatus(p) === 'low').length },
    { key: 'OUT', label: 'Out of stock', count: products.filter((p) => stockStatus(p) === 'out').length },
  ]
})

const hasFilters = computed(() =>
  Boolean(
    search.value ||
    selectedBrand.value ||
    selectedCategory.value !== 'default' ||
    sortBy.value !== 'default' ||
    stockFilter.value !== 'ALL',
  ),
)

const filteredProducts = computed(() => {
  const term = search.value.trim().toLowerCase()
  let products = (productStore.products || []).filter((p) => {
    const brand = (p.brand || '').toLowerCase()
    const category = (p.category || '').toLowerCase()
    if (selectedBrand.value && brand !== selectedBrand.value.toLowerCase()) return false
    if (selectedCategory.value !== 'default' && category !== selectedCategory.value.toLowerCase()) return false
    if (stockFilter.value === 'LOW' && stockStatus(p) !== 'low') return false
    if (stockFilter.value === 'OUT' && stockStatus(p) !== 'out') return false
    return (p.name || '').toLowerCase().includes(term)
  })

  if (sortBy.value === 'low-high') {
    products = [...products].sort((a, b) => Number(a.price) - Number(b.price))
  } else if (sortBy.value === 'high-low') {
    products = [...products].sort((a, b) => Number(b.price) - Number(a.price))
  }
  return products
})

/* ================= PAGINATION ================= */
const totalPages = computed(() => Math.max(1, Math.ceil(filteredProducts.value.length / PAGE_SIZE)))

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredProducts.value.slice(start, start + PAGE_SIZE)
})

const rangeStart = computed(() =>
  filteredProducts.value.length ? (currentPage.value - 1) * PAGE_SIZE + 1 : 0,
)
const rangeEnd = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, filteredProducts.value.length),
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

watch([search, selectedBrand, selectedCategory, sortBy, stockFilter], () => {
  currentPage.value = 1
})

watch(() => productStore.products.length, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})

const formatPrice = (value) => (Number(value) || 0).toFixed(2)

const clearFilters = () => {
  search.value = ''
  selectedBrand.value = ''
  selectedCategory.value = 'default'
  sortBy.value = 'default'
  stockFilter.value = 'ALL'
}

/* ================= IMAGE ================= */
const handleImage = (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  if (imagePreview.value?.startsWith('blob:')) URL.revokeObjectURL(imagePreview.value)
  imageFile.value = file
  imagePreview.value = URL.createObjectURL(file)
}

const onImageError = (e) => {
  if (e.target.src !== placeholderImage) e.target.src = placeholderImage
}

/* ================= CRUD ================= */
const saveProduct = async () => {
  if (!isFormValid.value) return
  try {
    if (isEditing.value) {
      await productStore.updateProduct(form.value.id, form.value, imageFile.value)
    } else {
      await productStore.createProduct(form.value, imageFile.value)
    }
    const message = isEditing.value ? 'Product updated' : 'Product created'
    closeModal()
    toast.success(message)
  } catch {
    toast.error(productStore.error || 'Action failed')
  }
}

const editProduct = (p) => {
  isEditing.value = true
  form.value = {
    id: p.id,
    name: p.name || '',
    description: p.description || '',
    price: p.price,
    stock: p.stock,
    categoryId: p.categoryId,
    brandId: p.brandId,
  }
  imagePreview.value = p.image || null
  imageFile.value = null
  showModal.value = true
}

const deleteProduct = async (p) => {
  if (!(await toast.confirm(`Delete "${p.name}"? This cannot be undone.`))) return
  try {
    await productStore.deleteProduct(p.id)
    toast.success('Product deleted.')
  } catch {
    toast.error(productStore.error || 'Delete failed')
  }
}

/* ================= MODAL ================= */
const openModal = () => {
  isEditing.value = false
  form.value = {
    id: null,
    name: '',
    description: '',
    price: null,
    stock: null,
    categoryId: '',
    brandId: '',
  }
  imageFile.value = null
  imagePreview.value = null
  showModal.value = true
}

const closeModal = () => {
  if (imagePreview.value?.startsWith('blob:')) URL.revokeObjectURL(imagePreview.value)
  showModal.value = false
  isEditing.value = false
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && showModal.value) closeModal()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

/* ================= LOAD ================= */
onMounted(async () => {
  if (!productStore.products?.length) {
    try { await productStore.fetchAllProducts() } catch { /* silent */ }
  }
  if (!brandStore.brands?.length) {
    try { await brandStore.fetchAllBrands() } catch { /* silent */ }
  }
  if (!categoryStore.categories?.length) {
    try { await categoryStore.fetchAllCategories() } catch { /* silent */ }
  }
})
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
