<template>
  <router-link
    :to="{ name: 'productView', params: { productId: product.id } }"
    :class="product.stock <= 0 ? 'pointer-events-none' : ''"
    class="group block h-full rounded-2xl"
  >
    <div
      class="card card-hover relative flex h-full flex-col overflow-hidden"
      :class="product.stock <= 0 ? 'opacity-60' : ''"
    >
      <!-- Out of Stock Overlay -->
      <div v-if="product.stock <= 0"
        class="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-ink-900/60 backdrop-blur-[2px]">
        <span class="chip bg-rose-600 text-white shadow-lift">OUT OF STOCK</span>
      </div>

      <!-- Stock Badge -->
      <div v-else class="absolute right-3 top-3 z-10">
        <span v-if="product.stock <= 10" class="chip bg-brand-600 text-white shadow-soft">
          Only {{ product.stock }} left!
        </span>
      </div>

      <!-- Product Image Container -->
      <div class="img-fallback relative h-48 w-full overflow-hidden sm:h-52">
        <img :src="imageSrc" :alt="product.name" loading="lazy"
          class="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-110"
          @error="onImageError" />

        <!-- Promotion Badge (if applicable) -->
        <div v-if="product.promotion"
          class="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-soft">
          <Tag :size="14" aria-hidden="true" />
          <span>{{ product.promotion }}</span>
        </div>

        <!-- Wishlist toggle -->
        <button v-if="product.stock > 0" type="button" @click.prevent.stop="wishlistStore.toggleWishlist(product)"
          :aria-label="saved ? 'Remove from wishlist' : 'Add to wishlist'" :title="saved ? 'Saved' : 'Save for later'"
          class="absolute bottom-3 right-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink-500 shadow-soft backdrop-blur transition-all hover:scale-105 hover:text-rose-500"
          :class="saved ? '!text-rose-500' : ''">
          <Heart :size="17" :fill="saved ? 'currentColor' : 'none'" />
        </button>
      </div>

      <!-- Product Info -->
      <div class="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <!-- Brand -->
        <p class="text-xs font-bold uppercase tracking-wider text-brand-600">{{ product.brand || 'Featured' }}</p>

        <!-- Product Name -->
        <h2 class="line-clamp-2 font-display text-sm font-bold leading-snug text-ink-900 transition-colors group-hover:text-brand-600 sm:text-base">
          {{ product.name }}
        </h2>

        <!-- Category -->
        <p class="text-xs text-ink-400">{{ product.category }}</p>

        <!-- Rating Section -->
        <div class="flex items-center gap-2 pt-0.5">
          <div class="flex items-center">
            <div class="flex gap-0.5">
              <span v-for="i in 5" :key="i" class="relative inline-block text-sm">
                <span v-if="i <= Math.floor(product.rating)" class="text-amber-400">★</span>
                <span v-else-if="i === Math.ceil(product.rating) && product.rating % 1 !== 0" class="relative inline-block">
                  <span class="text-ink-200">★</span>
                  <span class="absolute inset-0 overflow-hidden text-amber-400"
                    :style="{ width: ((product.rating % 1) * 100) + '%' }">★</span>
                </span>
                <span v-else class="text-ink-200">★</span>
              </span>
            </div>
            <span class="ml-1 text-[11px] font-medium leading-tight text-ink-500">
              {{ Number(product.rating || 0).toFixed(1) }} · {{ product.totalReviews || 0 }} reviews
            </span>
          </div>
        </div>

        <!-- Price Section -->
        <div class="mt-auto space-y-1 border-t border-ink-100 pt-3">
          <div v-if="product.promotion && promotionalPrice" class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span class="text-xl font-extrabold text-brand-600">${{ promotionalPrice.toFixed(2) }}</span>
            <span class="text-sm font-medium text-ink-400 line-through">${{ parseFloat(product.price).toFixed(2) }}</span>
            <span class="chip bg-rose-50 !px-2 !py-0.5 text-[10px] text-rose-600">SALE</span>
          </div>
          <div v-else>
            <span class="text-lg font-extrabold text-ink-900">${{ parseFloat(product.price).toFixed(2) }}</span>
          </div>
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from "vue";
import { Heart, Tag } from "lucide-vue-next";
import getImageUrl from "@/utils/convertImagePath";
import { useWishlist } from "@/stores/wishlist";

const props = defineProps({
  product: { type: Object, required: true },
});

const wishlistStore = useWishlist();
const saved = computed(() => wishlistStore.isInWishlist(props.product.id));
const imageSrc = computed(() => getImageUrl(props.product.image));

const promotionalPrice = computed(() => {
  if (!props.product.promotion || !props.product.promotionDiscount) return null;
  const basePrice = parseFloat(props.product.price);
  const discount = props.product.promotionDiscount;
  if (props.product.promotionType === 'percentage') return basePrice * (1 - discount / 100);
  if (props.product.promotionType === 'fixed_amount') return Math.max(0, basePrice - discount);
  return null;
});

const fallbackImage = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="18" font-family="Arial, sans-serif">No image</text></svg>';

const onImageError = (event) => {
  if (event.target.dataset.fallbackApplied) return;
  event.target.dataset.fallbackApplied = 'true';
  event.target.src = fallbackImage;
};
</script>
