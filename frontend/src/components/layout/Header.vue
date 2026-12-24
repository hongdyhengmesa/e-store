<template>
  <header
    class="fixed inset-x-0 top-0 z-50 border-b border-ink-100 bg-white/90 backdrop-blur-xl transition-shadow duration-300"
    :class="scrolled ? 'shadow-soft' : ''"
  >
    <div class="container-page flex h-[72px] items-center justify-between gap-1 sm:gap-4">
      <!-- Logo -->
      <router-link :to="authStore.isAuthenticated ? '/app' : '/'" class="group flex shrink-0 items-center gap-2.5" @click="closeMobileMenu">
        <span
          class="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white transition-transform duration-300 group-hover:-rotate-6"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 11H4L5 9z" />
          </svg>
        </span>
        <span class="font-display text-xl font-extrabold tracking-tight text-ink-900">E-Store</span>
      </router-link>

      <!-- Desktop navigation -->
      <nav class="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
        <router-link :to="authStore.isAuthenticated ? '/app' : '/'" class="nav-link" @click="closeMobileMenu">Home</router-link>
        <router-link to="/products" class="nav-link" @click="closeMobileMenu">Shop</router-link>

        <div class="group relative" @mouseleave="categoriesOpen = false">
          <button
            type="button"
            class="nav-link flex items-center gap-1.5"
            :aria-expanded="categoriesOpen"
            @click="categoriesOpen = !categoriesOpen"
          >
            Categories
            <svg
              class="h-3.5 w-3.5 transition-transform duration-300"
              :class="categoriesOpen ? 'rotate-180' : ''"
              fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <transition name="dropdown">
            <div
              v-show="categoriesOpen"
              class="absolute left-0 top-full z-50 w-56 pt-2"
            >
              <div class="overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-card">
                <router-link
                  v-for="cat in categoriesStore.categories"
                  :key="cat.id"
                  :to="{ name: 'products', query: { category: cat.name } }"
                  class="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-brand-50 hover:text-brand-700"
                  @click="categoriesOpen = false"
                >
                  {{ cat.name }}
                  <svg class="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </router-link>
                <p v-if="!categoriesStore.categories?.length" class="px-3.5 py-3 text-sm text-ink-400">
                  No categories yet
                </p>
              </div>
            </div>
          </transition>
        </div>

        <router-link :to="{ name: 'aboutUsView' }" class="nav-link" @click="closeMobileMenu">About</router-link>
        <router-link :to="{ name: 'contactUsView' }" class="nav-link" @click="closeMobileMenu">Contact</router-link>
      </nav>

      <!-- Actions -->
      <div class="flex items-center gap-0.5 sm:gap-1.5">
        <button
          type="button"
          class="flex h-10 items-center gap-3 rounded-full px-2 text-ink-600 hover:text-brand-600 xl:w-56 xl:bg-ink-50 xl:px-4 xl:ring-1 xl:ring-ink-200"
          aria-label="Search products"
          @click="toggleSearch"
        >
          <Search :size="19" /><span class="hidden text-sm xl:inline">Search products...</span>
        </button>

        <router-link v-if="!authStore.isAuthenticated" to="/login"
          class="ml-1 inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700 sm:ml-3 sm:px-5">
          <User :size="17" class="hidden sm:block" /> Sign in
        </router-link>
        <!-- User menu -->
        <div v-else class="relative hidden sm:block" @mouseleave="userOpen = false">
          <button type="button" class="icon-btn" aria-label="Account" @click="userOpen = !userOpen">
            <User :size="19" />
          </button>
          <transition name="dropdown">
            <div v-show="userOpen" class="absolute right-0 top-full z-50 w-48 pt-2">
              <div class="overflow-hidden rounded-2xl border border-ink-100 bg-white p-1.5 shadow-card">
                  <router-link to="/app/profile" class="menu-item" @click="userOpen = false">My profile</router-link>
                  <button type="button" class="menu-item w-full text-left text-rose-600" @click="handleLogout">Logout</button>

              </div>
            </div>
          </transition>
        </div>

        <router-link v-if="authStore.isAuthenticated" to="/wishlist" class="icon-btn relative hidden sm:grid" aria-label="Wishlist">
          <Heart :size="19" />
          <span
            v-if="wishlistStore.wishlistCount > 0"
            class="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white"
          >{{ wishlistStore.wishlistCount }}</span>
        </router-link>

        <router-link v-if="authStore.isAuthenticated" :to="{ name: 'cartView' }" class="icon-btn relative" aria-label="Cart">
          <ShoppingCart :size="19" />
          <span
            v-if="cartStore.cartCount > 0"
            class="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white"
          >{{ cartStore.cartCount }}</span>
        </router-link>

        <!-- Mobile menu toggle -->
        <button
          type="button"
          class="icon-btn lg:!hidden"
          :aria-label="mobileMenuOpen ? 'Close menu' : 'Open menu'"
          @click="toggleMobileMenu"
        >
          <svg v-if="!mobileMenuOpen" class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Search panel -->
    <transition name="slide-panel">
      <div v-if="searchOpen" class="border-t border-ink-100 bg-white shadow-soft">
        <div class="container-page py-4">
          <div class="relative">
            <Search class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" :size="18" />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search products, brands, categories..."
              class="input py-3 pl-11 pr-12"
              autofocus
              @keyup.enter="performSearch"
            />
            <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700" aria-label="Close search" @click="closeSearch">
              <X :size="16" />
            </button>
          </div>

          <div v-if="suggestions.length" class="mt-3 overflow-hidden rounded-2xl border border-ink-100">
            <p class="border-b border-ink-100 bg-ink-50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-ink-500">Suggested products</p>
            <ul class="max-h-80 overflow-y-auto">
              <li
                v-for="(product, i) in suggestions"
                :key="i"
                class="flex cursor-pointer items-center gap-3 border-b border-ink-50 px-4 py-2.5 transition last:border-0 hover:bg-brand-50/60"
                @click="selectSuggestion(product)"
              >
                <img :src="fixImage(product.image)" :alt="product.name" class="h-11 w-11 shrink-0 rounded-lg bg-ink-100 object-cover" @error="onImageError" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-ink-900">{{ product.name }}</p>
                  <p class="text-xs text-ink-400">{{ product.brand }}</p>
                </div>
                <div class="shrink-0 text-right">
                  <p class="text-sm font-bold text-brand-600">${{ parseFloat(product.price).toFixed(2) }}</p>
                  <p class="text-xs text-ink-400">★ {{ product.rating }}</p>
                </div>
              </li>
            </ul>
          </div>

          <div v-else-if="searchQuery && !suggestions.length" class="mt-3 rounded-2xl border border-dashed border-ink-200 py-8 text-center">
            <p class="text-sm text-ink-500">No products found for “{{ searchQuery }}”</p>
          </div>
        </div>
      </div>
    </transition>

    <!-- Mobile menu -->
    <transition name="slide-panel">
      <div v-if="mobileMenuOpen" class="border-t border-ink-100 bg-white lg:hidden">
        <nav class="container-page flex flex-col py-3" aria-label="Mobile navigation">
          <router-link :to="authStore.isAuthenticated ? '/app' : '/'" class="mobile-link" @click="closeMobileMenu">Home</router-link>
          <router-link to="/products" class="mobile-link" @click="closeMobileMenu">Shop</router-link>

          <p class="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-ink-400">Categories</p>
          <router-link
            v-for="cat in categoriesStore.categories"
            :key="cat.id"
            :to="{ name: 'products', query: { category: cat.name } }"
            class="mobile-link"
            @click="closeMobileMenu"
          >{{ cat.name }}</router-link>
          <p v-if="!categoriesStore.categories?.length" class="px-3 py-2 text-sm text-ink-400">No categories yet</p>

          <div class="my-3 border-t border-ink-100"></div>
          <router-link :to="{ name: 'aboutUsView' }" class="mobile-link" @click="closeMobileMenu">About us</router-link>
          <router-link :to="{ name: 'contactUsView' }" class="mobile-link" @click="closeMobileMenu">Contact us</router-link>

          <div class="my-3 border-t border-ink-100"></div>
          <template v-if="!authStore.isAuthenticated">
            <router-link to="/login" class="btn-primary w-full" @click="closeMobileMenu">Sign in</router-link>
            <router-link to="/register" class="btn-outline mt-2 w-full" @click="closeMobileMenu">Create account</router-link>
          </template>
          <template v-else>
            <router-link to="/app/profile" class="mobile-link" @click="closeMobileMenu">My profile</router-link>
            <router-link to="/wishlist" class="mobile-link" @click="closeMobileMenu">Wishlist</router-link>
            <button type="button" class="btn-outline mt-2 w-full text-rose-600" @click="handleLogout">Logout</button>
          </template>
        </nav>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Search, User, Heart, ShoppingCart, X } from 'lucide-vue-next'
import getImageUrl from '@/utils/convertImagePath'
import { useCategory } from '@/stores/categories'
import { useProduct } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { useCart } from '@/stores/carts'
import { useWishlist } from '@/stores/wishlist'

const cartStore = useCart()
const categoriesStore = useCategory()
const productStore = useProduct()
const authStore = useAuthStore()
const wishlistStore = useWishlist()
const router = useRouter()

const searchOpen = ref(false)
const searchQuery = ref('')
const mobileMenuOpen = ref(false)
const categoriesOpen = ref(false)
const userOpen = ref(false)
const scrolled = ref(false)

const handleScroll = () => { scrolled.value = window.scrollY > 8 }

onMounted(async () => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  if (authStore.isAuthenticated) await cartStore.getCart()
  if (!categoriesStore.categories.length) await categoriesStore.fetchAllCategories()
})

onUnmounted(() => window.removeEventListener('scroll', handleScroll))

const toggleSearch = () => {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    mobileMenuOpen.value = false
    setTimeout(() => document.querySelector('input[placeholder*="Search"]')?.focus(), 0)
  }
}
const closeSearch = () => {
  searchOpen.value = false
  searchQuery.value = ''
}
const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
  if (mobileMenuOpen.value) searchOpen.value = false
}
const closeMobileMenu = () => { mobileMenuOpen.value = false }

const handleLogout = async () => {
  await authStore.logout()
  userOpen.value = false
  mobileMenuOpen.value = false
  router.push({ name: 'landingPage' })
}

const suggestions = computed(() => {
  if (!searchQuery.value.trim()) return []
  return productStore.searchSuggestions(searchQuery.value)
})

const selectSuggestion = (product) => {
  if (product && product.id) {
    router.push({ name: 'productView', params: { productId: product.id } })
    closeSearch()
  }
}

const performSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({ path: '/products', query: { search: searchQuery.value } })
    closeSearch()
  }
}

const fallbackImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="10" font-family="Arial, sans-serif">No Image</text></svg>'

const fixImage = (path = '') => (path ? getImageUrl(path) : fallbackImage)
const onImageError = (event) => {
  if (event.target.dataset.fallbackApplied) return
  event.target.dataset.fallbackApplied = 'true'
  event.target.src = fallbackImage
}
</script>

<style scoped>
.nav-link.router-link-exact-active {
  @apply text-brand-600;
}
.nav-link {
  @apply rounded-lg px-3.5 py-2 text-sm font-semibold text-ink-600 transition-colors duration-200 hover:bg-brand-50 hover:text-brand-700;
}
.icon-btn {
  @apply grid h-9 w-9 place-items-center rounded-xl text-ink-600 transition-all duration-200 hover:bg-ink-100 hover:text-brand-600 active:scale-95;
}
.menu-item {
  @apply block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-700;
}
.mobile-link {
  @apply rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700;
}
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
.slide-panel-enter-active,
.slide-panel-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}
.slide-panel-enter-from,
.slide-panel-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
