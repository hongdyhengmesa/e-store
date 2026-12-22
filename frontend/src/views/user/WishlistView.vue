<template>
    <div class="flex min-h-screen flex-col bg-ink-50">
        <Header />

        <main class="flex-1 px-4 pb-14 pt-24 sm:px-6 sm:pb-20 lg:px-8">
            <div class="mx-auto w-full max-w-7xl">
                <!-- Header -->
                <div class="mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-ink-200 pb-5">
                    <div>
                        <p class="eyebrow">Saved for later</p>
                        <h1 class="font-display text-2xl font-bold text-ink-900 sm:text-3xl">My Wishlist</h1>
                    </div>
                    <span class="chip bg-brand-100 text-brand-700">
                        {{ wishlistStore.wishlistCount }} items
                    </span>
                </div>

                <!-- Empty State -->
                <div v-if="wishlistStore.wishlistCount === 0" class="card animate-fade-up px-6 py-14 text-center sm:py-20">
                    <div class="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50">
                        <svg class="h-10 w-10 text-brand-400" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </div>
                    <h2 class="font-display text-xl font-bold text-ink-900 sm:text-2xl">Your wishlist is empty</h2>
                    <p class="mx-auto mt-2 max-w-sm text-sm text-ink-500">Save items you love for later</p>
                    <router-link to="/app" class="btn btn-primary mt-7">
                        Continue Shopping
                    </router-link>
                </div>

                <!-- Wishlist Grid -->
                <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                    <div v-for="item in wishlistStore.wishlist" :key="item.id"
                        class="card card-hover group flex min-w-0 flex-col overflow-hidden">

                        <!-- Product Image -->
                        <router-link :to="`/product/${item.id}`" class="block">
                            <div class="relative h-40 overflow-hidden bg-ink-50 sm:h-48">
                                <img :src="fixImage(item.image)" :alt="item.name"
                                    class="h-full w-full object-cover transition-transform duration-300 ease-smooth group-hover:scale-105"
                                    @error="onImageError" />

                                <!-- Remove Button (always tappable on touch devices) -->
                                <button @click.prevent="removeItem(item.id)" :aria-label="`Remove ${item.name} from wishlist`"
                                    class="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-ink-500 shadow-soft backdrop-blur-sm transition hover:bg-white hover:text-red-600 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                                    <svg class="h-4 w-4" fill="none" stroke="currentColor"
                                        viewBox="0 0 24 24" aria-hidden="true">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                            d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>

                                <!-- Out of Stock Overlay -->
                                <div v-if="item.stock === 0"
                                    class="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                                    <span class="chip bg-white text-ink-700 shadow-soft">Out of Stock</span>
                                </div>
                            </div>
                        </router-link>

                        <!-- Product Info -->
                        <div class="flex flex-1 flex-col p-3 sm:p-4">
                            <router-link :to="`/product/${item.id}`" class="min-w-0">
                                <p class="mb-1 truncate text-[11px] font-semibold uppercase tracking-wide text-ink-400">
                                    {{ item.brand }}
                                </p>
                                <h3 class="min-h-[2.5rem] text-sm font-semibold leading-snug text-ink-900 transition group-hover:text-brand-600 sm:text-[15px]">
                                    <span class="line-clamp-2">{{ item.name }}</span>
                                </h3>
                            </router-link>

                            <!-- Rating & Price -->
                            <div class="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                                <div class="flex items-center gap-1">
                                    <svg class="h-3.5 w-3.5 text-amber-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                    <span class="text-xs text-ink-500">{{ item.rating || 0 }}</span>
                                </div>
                                <p class="text-base font-bold text-ink-900">${{ parseFloat(item.price).toFixed(2) }}
                                </p>
                            </div>

                            <!-- Add to Cart Button -->
                            <button @click="addToCart(item)" :disabled="item.stock === 0"
                                class="btn mt-3 w-full px-3 py-2.5 text-xs sm:text-sm" :class="item.stock === 0
                                    ? 'bg-ink-100 text-ink-400'
                                    : 'bg-brand-600 text-white shadow-glow hover:bg-brand-700 hover:shadow-lift'">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Clear All Button -->
                <div v-if="wishlistStore.wishlistCount > 0" class="mt-8 border-t border-ink-200 pt-6 text-center">
                    <button @click="clearAll" class="btn btn-ghost text-sm">
                        Clear All Items
                    </button>
                </div>
            </div>
        </main>

        <Footer />
    </div>
</template>

<script setup>
import { useWishlist } from '@/stores/wishlist'
import { useCart } from '@/stores/carts'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import { toast } from '@/utils/toast'

const wishlistStore = useWishlist()
const cartStore = useCart()

const removeItem = async (productId) => {
    if (await toast.confirm('Remove this item from your wishlist?')) {
        wishlistStore.removeFromWishlist(productId)
    }
}

const addToCart = async (item) => {
    try {
        await cartStore.addToCart(item.id, 1)
        // Optionally remove from wishlist after adding to cart
        // wishlistStore.removeFromWishlist(item.id)
    } catch (error) {
        console.error('Failed to add to cart:', error)
    }
}

const clearAll = async () => {
    if (await toast.confirm('Clear all items from your wishlist?')) {
        wishlistStore.clearWishlist()
    }
}

const fallbackImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="20" font-family="Arial, sans-serif">No Image</text></svg>'

const fixImage = (path) => {
    if (!path) return fallbackImage
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    try {
        return new URL(path, import.meta.url).href
    } catch {
        return fallbackImage
    }
}

const onImageError = (event) => {
    if (event.target.dataset.fallbackApplied) return
    event.target.dataset.fallbackApplied = 'true'
    event.target.src = fallbackImage
}
</script>
