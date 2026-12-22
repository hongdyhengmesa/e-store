<template>
  <div class="flex min-h-screen flex-col overflow-x-hidden bg-white">
    <Header></Header>

    <!-- Main Product Section -->
    <section class="container-page grid w-full grid-cols-1 gap-10 pt-24 pb-12 sm:pt-28 lg:grid-cols-2 lg:gap-14 lg:pb-16">
      <!-- Product Image -->
      <div>
        <!-- Main Image -->
        <div class="relative">
          <img :src="selectedImage" :alt="product.name"
            class="product-main-image h-64 w-full rounded-2xl bg-ink-100 object-cover shadow-card sm:h-96 lg:h-[480px] lg:rounded-3xl" />
        </div>

        <!-- Thumbnail Images -->
        <div v-if="productImages.length > 0" class="mt-4 flex snap-x gap-3 overflow-x-auto pb-2">
          <button v-for="image in productImages" :key="image.id" type="button" @click="selectedImage = fixImage(image.imageUrl)"
            class="relative h-16 w-16 flex-shrink-0 snap-start overflow-hidden rounded-xl border-2 transition-all hover:border-brand-400 sm:h-20 sm:w-20"
            :class="selectedImage === fixImage(image.imageUrl) ? 'border-brand-600 ring-2 ring-brand-200' : 'border-ink-200'">
            <img :src="fixImage(image.imageUrl)" alt="Product thumbnail" class="h-full w-full object-cover" />
          </button>
        </div>

        <!-- Tabs UNDER the image -->
        <div class="mt-10">
          <ProductTab :activeTab="activeTab" @update:activeTab="activeTab = $event" :reviews="reviewStore.reviews"
            :rating="rating" :comment="comment" :isAuthenticated="authStore.isAuthenticated"
            :currentUserId="authStore.user?.id" :pagination="reviewStore.pagination" @update:rating="rating = $event"
            @update:comment="comment = $event" @submit-review="submitReview" @delete-review="deleteReview"
            @edit-review="editReview" @update-page="changeReviewPage" :specifications="productSpecifications"
            :description="product.description" />
        </div>
      </div>

      <!-- Product Info -->
      <div class="flex flex-col gap-5">
        <!-- Title -->
        <h1 class="font-display text-3xl font-extrabold leading-tight text-ink-900 sm:text-4xl">{{ product.name }}</h1>

        <!-- Brand -->
        <p class="text-sm font-bold uppercase tracking-wider text-brand-600">{{ product.brand }}</p>

        <!-- Price -->
        <p class="font-display text-3xl font-extrabold text-brand-600">${{ product.price }}</p>

        <!-- Rating -->
        <div class="flex items-center gap-2">
          <template v-for="i in 5" :key="i">
            <!-- Full Star -->
            <svg v-if="i <= Math.floor(product.rating)" class="h-5 w-5 text-amber-400" fill="currentColor"
              viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.963a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.962c.3.922-.755 1.688-1.538 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.783.57-1.838-.196-1.538-1.118l1.287-3.962a1 1 0 00-.364-1.118L2.05 9.39c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.963z">
              </path>
            </svg>
            <!-- Half Star -->
            <svg v-else-if="i === Math.ceil(product.rating) && product.rating % 1 !== 0" class="h-5 w-5 text-amber-400"
              viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <linearGradient :id="'half-' + i">
                  <stop offset="50%" stop-color="currentColor" />
                  <stop offset="50%" stop-color="#E2E8F0" />
                </linearGradient>
              </defs>
              <path :fill="'url(#half-' + i + ')'"
                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.963a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.962c.3.922-.755 1.688-1.538 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.783.57-1.838-.196-1.538-1.118l1.287-3.962a1 1 0 00-.364-1.118L2.05 9.39c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.963z">
              </path>
            </svg>
            <!-- Empty Star -->
            <svg v-else class="h-5 w-5 text-ink-200" fill="currentColor" viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.963a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.287 3.962c.3.922-.755 1.688-1.538 1.118l-3.37-2.448a1 1 0 00-1.175 0l-3.37 2.448c-.783.57-1.838-.196-1.538-1.118l1.287-3.962a1 1 0 00-.364-1.118L2.05 9.39c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.963z">
              </path>
            </svg>
          </template>
          <span class="text-sm text-ink-500">({{ product.rating }})</span>
        </div>

        <!-- Description -->
        <p class="leading-relaxed text-ink-600">{{ product.description }}</p>

        <!-- Quantity -->
        <div class="w-full max-w-xs rounded-2xl bg-ink-50 px-3 py-2 shadow-inner">
          <div class="grid grid-cols-3 items-center">
            <button type="button" @click="decrement" :disabled="quantity <= 1"
              class="flex h-10 items-center justify-center rounded-full text-xl transition hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-40">−</button>
            <span class="select-none text-center text-lg font-semibold text-ink-900">{{ quantity }}</span>
            <button type="button" @click="increment" :disabled="product.stock !== undefined && quantity >= product.stock"
              class="flex h-10 items-center justify-center rounded-full text-xl transition hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-40">+</button>
          </div>
        </div>

        <!-- Stock Information -->
        <div class="flex items-center gap-2 text-sm">
          <span class="font-semibold text-ink-700">Stock:</span>
          <span v-if="product.stock === 0" class="font-bold text-rose-600">Out of Stock</span>
          <span v-else-if="product.stock > 0 && product.stock <= 5" class="font-semibold text-amber-600">
            Only {{ product.stock }} left in stock!
          </span>
          <span v-else-if="product.stock !== undefined && product.stock !== null"
            class="font-semibold text-emerald-600">{{
              product.stock }} available</span>
          <span v-else class="font-semibold text-emerald-600">Available</span>
        </div>

        <!-- Options (optional) -->
        <div class="flex flex-wrap items-center gap-4">
          <label class="label mb-0">Color:</label>
          <select class="input w-auto" :disabled="product.stock === 0">
            <option>Black</option>
            <option>White</option>
            <option>Silver</option>
          </select>
        </div>

        <div class="mt-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <!-- Add to Cart -->
          <button type="button" @click="handleAddToCart" :disabled="cartStore.loading || product.stock === 0"
            class="btn btn-lg flex-1 transition active:scale-[0.98]"
            :class="product.stock === 0
              ? 'bg-ink-300 text-ink-100 shadow-none'
              : 'btn-primary shadow-glow hover:shadow-lift'">
            {{ product.stock === 0 ? 'Out of Stock' : (cartStore.loading ? 'Adding...' : 'Add to Cart') }}
          </button>

          <!-- Buy Now -->
          <RouterLink :to="{ name: 'checkoutView' }" class="flex-1 sm:flex-none">
            <button type="button" @click="checkout" :disabled="cartStore.loading || product.stock === 0"
              class="btn btn-lg w-full bg-ink-900 text-white shadow-soft transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-50"
              :class="product.stock === 0
                ? 'bg-ink-300 text-ink-100 shadow-none'
                : ''">
              Buy Now
            </button>
          </RouterLink>

          <!-- Heart icon -->
          <button type="button"
            @click="wishlistStore.toggleWishlist(product)"
            aria-label="Toggle wishlist"
            class="btn h-12 w-12 shrink-0 rounded-xl border border-ink-200 bg-white text-ink-500 shadow-soft hover:bg-brand-50 hover:text-brand-600"
            :class="wishlistStore.isInWishlist(product.id) ? 'border-rose-300 bg-rose-50 hover:bg-rose-50' : ''">
            <i class="pi text-lg transition-colors"
               :class="wishlistStore.isInWishlist(product.id) ? 'pi-heart-fill text-rose-500' : 'pi-heart'"></i>
          </button>
        </div>


        <!-- Error Message -->
        <p v-if="cartStore.error" class="text-sm text-rose-600">{{ cartStore.error }}</p>
      </div>
    </section>

    <!-- Related Products Section -->
    <section class="section section-tint">
      <div class="container-page">
        <div class="mb-8 sm:mb-10">
          <span class="eyebrow">You may also like</span>
          <h2 class="section-title">Related Products</h2>
        </div>
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          <div v-for="product in relatedProducts" :key="product.id">
            <ProductCard :product="product"></ProductCard>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer pushed to bottom -->
    <div class="flex-grow"></div>
    <Footer></Footer>
  </div>

</template>

<script setup>
import { useRoute } from 'vue-router'
import { useProduct } from '@/stores/products'
import { useAuthStore } from '@/stores/auth'
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
import { computed, onMounted, ref, watch } from 'vue'
import ProductCard from '@/components/product/ProductCard.vue'
import { useCart } from '@/stores/carts'
import { RouterLink } from 'vue-router'
import ProductTab from '@/components/product/ProductTab.vue'
import { useReview } from '@/stores/review'
import { useWishlist } from '@/stores/wishlist'
import { toast } from '@/utils/toast'

const reviewStore = useReview()
const authStore = useAuthStore()
const cartStore = useCart()
const productStore = useProduct()
const wishlistStore = useWishlist()
const route = useRoute()

const activeTab = ref('overview')
const quantity = ref(1);
const rating = ref(0)     // user selected rating
const comment = ref('')   // textarea
const selectedImage = ref('')  // for image switching
const productId = computed(() => route.params.productId)

const product = computed(() =>
  productStore.products.find((pro) => String(pro.id) === String(productId.value)) || {
    id: null,
    name: 'Product Name',
    brand: 'Brand Name',
    price: 0,
    rating: 4,
    category: '',
    image: '../assets/small_img/mac_book_hero.jpg',
    stock: 0,
    description: 'This is a sample product description. Highlight features, specs, and other details to make it appealing.'
  }
)

// Get product images from the product data
const productImages = computed(() => {
  return product.value?.images || []
})

// Get product specifications
const productSpecifications = computed(() => {
  return product.value?.specifications || []
})

// Helper to fix image path (defined early for use in watchers)
const fixImage = (path) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  try {
    return new URL(path, import.meta.url).href
  } catch {
    return path
  }
}

watch(productId, async (newId) => {
  if (!newId) return
  // always load when switching products (optional: only if reviews tab open)
  await reviewStore.fetchReviewsByProduct(newId)
}, { immediate: true })

// Set selected image when product changes
watch(product, (newProduct) => {
  if (newProduct) {
    // First try to get primary image from images array
    const primaryImage = productImages.value.find(img => img.isPrimary)
    if (primaryImage) {
      selectedImage.value = fixImage(primaryImage.imageUrl)
    } else if (productImages.value.length > 0) {
      // If no primary, use first image
      selectedImage.value = fixImage(productImages.value[0].imageUrl)
    } else {
      // Fallback to product.image
      selectedImage.value = fixImage(newProduct.image)
    }
  }
}, { immediate: true })

// load when user clicks "Reviews" tab (if you keep tab in child, emit it)
watch(activeTab, async (t) => {
  if (t === 'reviews') {
    await reviewStore.fetchReviewsByProduct(productId.value)
  }
})

const increment = () => {
  if (product.value.stock === undefined || quantity.value < product.value.stock) {
    quantity.value++
  }
}
const decrement = () => {
  if (quantity.value > 1) {
    quantity.value--
  }
}

const checkout = () => {
  // Optionally, you can add the product to cart before checkout
  if (cartStore.loading || product.value.stock === 0) return
  cartStore.addToCart(product.value.id, quantity.value)
}
// Handle add to cart with error handling
const handleAddToCart = async () => {
  try {
    if (!product.value.id) throw new Error('Product not found')
    await cartStore.addToCart(product.value.id, quantity.value)
    toast.success('Product added to cart!')
  } catch (error) {
    toast.error(error.message || 'Failed to add to cart. Please try again.')
  }
}


const submitReview = async () => {
  if (rating.value < 1) return toast.error('Please select rating (1-5)')
  if (!comment.value.trim()) return toast.error('Please write comment')

  try {
    await reviewStore.addReview(productId.value, rating.value, comment.value)
    toast.success('Review submitted successfully!')
    // refresh list
    await reviewStore.fetchReviewsByProduct(productId.value)
    // reset form
    rating.value = 0
    comment.value = ''
  } catch (error) {
    toast.error(error.message || 'Failed to submit review')
  }
}

const deleteReview = async (reviewId) => {
  if (!(await toast.confirm('Delete this review? This cannot be undone.'))) return

  try {
    await reviewStore.deleteReview(reviewId)
    toast.success('Review deleted.')
    await reviewStore.fetchReviewsByProduct(productId.value, reviewStore.pagination.page)
  } catch (error) {
    toast.error(error.message || 'Failed to delete review')
  }
}

const editReview = async (data) => {
  try {
    await reviewStore.updateReview(data.reviewId, data.rating, data.comment)
    toast.success('Review updated successfully!')
    await reviewStore.fetchReviewsByProduct(productId.value, reviewStore.pagination.page)
  } catch (error) {
    toast.error(error.message || 'Failed to update review')
  }
}

const changeReviewPage = async (newPage) => {
  await reviewStore.fetchReviewsByProduct(productId.value, newPage)
}

// we will filter related products by using category
const relatedProducts = computed(() => {
  if (!product.value.category) return []
  return productStore.products.filter(
    (p) =>
      p.category &&
      p.category.toLowerCase() === product.value.category.toLowerCase() &&
      p.id !== product.value.id
  )
})

onMounted(async () => {
  if (!productStore.products.length) {
    try {
      await productStore.fetchAllProducts()
    } catch (e) {
      /* silent */
    }
  }
  await reviewStore.fetchReviewsByProduct(productId.value)
})
</script>

<style scoped>
.product-main-image {
  transition: transform 0.5s ease;
}
.product-main-image:hover {
  transform: scale(1.02);
}
</style>
