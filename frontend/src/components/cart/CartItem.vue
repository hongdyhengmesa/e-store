<script setup>
import { useCart } from '@/stores/carts';
import { useWishlist } from '@/stores/wishlist';
import { ref } from 'vue';
import { Heart, X } from 'lucide-vue-next';

const props = defineProps({
  item: Object,
  compact: { type: Boolean, default: false },
});

const cartStore = useCart();
const wishlistStore = useWishlist();
const stockError = ref('');

const increment = async () => {
  if (props.item.stock !== undefined && props.item.quantity >= props.item.stock) {
    stockError.value = `Only ${props.item.stock} available in stock`;
    setTimeout(() => (stockError.value = ''), 3000);
    return;
  }

  try {
    stockError.value = '';
    await cartStore.updateCartItem(props.item.productId, props.item.quantity + 1);
  } catch (error) {
    stockError.value = error.message;
    setTimeout(() => (stockError.value = ''), 3000);
  }
};

const decrement = async () => {
  if (props.item.quantity > 1) {
    try {
      stockError.value = '';
      await cartStore.updateCartItem(props.item.productId, props.item.quantity - 1);
    } catch (error) {
      stockError.value = error.message;
      setTimeout(() => (stockError.value = ''), 3000);
    }
  }
};

const toggleWishlist = () => {
  const product = {
    id: props.item.productId,
    name: props.item.name,
    price: props.item.price,
    image: props.item.image,
    brand: props.item.brand,
    rating: props.item.rating || 0,
    stock: props.item.stock,
  };
  wishlistStore.toggleWishlist(product);
};
</script>

<template>
  <!-- Compact version: used in the checkout sidebar -->
  <div v-if="compact" class="rounded-xl border border-ink-100 bg-white p-3">
    <div class="flex gap-3">
      <img :src="item.image" :alt="item.name"
        class="h-16 w-16 shrink-0 rounded-lg border border-ink-100 bg-ink-50 object-contain p-1.5" />

      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="line-clamp-2 text-sm font-semibold leading-snug text-ink-900">{{ item.name }}</p>
            <p class="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-wide text-ink-400">
              {{ item.brand }}
            </p>
          </div>
          <button @click="cartStore.removeFromCart(item.productId)" type="button" title="Remove item"
            class="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-400 transition hover:bg-red-50 hover:text-red-600">
            <X :size="15" />
          </button>
        </div>

        <p v-if="item.stock !== undefined && item.stock > 0 && item.stock <= 10" class="mt-1 text-[11px] font-medium text-amber-600">
          Only {{ item.stock }} left in stock
        </p>
        <p v-if="stockError" class="mt-1 text-[11px] font-medium text-red-600">{{ stockError }}</p>

        <div class="mt-2 flex items-center justify-between gap-2">
          <div class="inline-flex items-center gap-0.5 rounded-full border border-ink-200 bg-ink-50 p-0.5">
            <button @click="decrement" type="button" :disabled="item.quantity <= 1"
              class="grid h-6 w-6 place-items-center rounded-full text-base leading-none text-ink-600 transition hover:bg-white hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink-600">
              −
            </button>
            <span class="w-5 text-center text-xs font-semibold text-ink-900">{{ item.quantity }}</span>
            <button @click="increment" type="button" :disabled="item.stock !== undefined && item.quantity >= item.stock"
              class="grid h-6 w-6 place-items-center rounded-full text-base leading-none text-ink-600 transition hover:bg-white hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink-600">
              +
            </button>
          </div>

          <p class="text-sm font-bold text-ink-900">${{ (item.price * item.quantity).toFixed(2) }}</p>
        </div>
      </div>
    </div>
  </div>

  <!-- Full version: used on the cart page -->
  <div v-else class="card card-hover animate-fade-up p-4 sm:p-5">
    <div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
      <!-- Product Image -->
      <div class="flex shrink-0 justify-center sm:block">
        <img :src="item.image" alt="product image"
          class="h-32 w-32 rounded-xl border border-ink-100 bg-ink-50 object-contain p-3 sm:h-36 sm:w-36" />
      </div>

      <!-- Product Info -->
      <div class="flex min-w-0 flex-1 flex-col gap-3">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="font-display text-base font-semibold leading-snug text-ink-900 sm:text-lg">{{ item.name }}</p>
            <p class="mt-1 text-xs font-medium uppercase tracking-wide text-ink-400">{{ item.brand }}</p>
          </div>

          <div class="flex shrink-0 gap-2">
            <button @click="toggleWishlist" type="button"
              class="flex h-9 w-9 items-center justify-center rounded-full border transition-colors"
              :class="wishlistStore.isInWishlist(item.productId)
                ? 'border-red-200 bg-red-50 hover:bg-red-100'
                : 'border-ink-200 text-ink-500 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-600'"
              :title="wishlistStore.isInWishlist(item.productId) ? 'Remove from wishlist' : 'Add to wishlist'">
              <Heart :size="17" :fill="wishlistStore.isInWishlist(item.productId) ? 'currentColor' : 'none'"
                :class="wishlistStore.isInWishlist(item.productId) ? 'text-red-500' : 'text-ink-500'" />
            </button>
            <button @click="cartStore.removeFromCart(item.productId)" type="button" title="Remove from cart"
              class="flex h-9 w-9 items-center justify-center rounded-full border border-ink-200 text-ink-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600">
              <X :size="17" />
            </button>
          </div>
        </div>

        <p class="text-sm leading-relaxed text-ink-500">
          {{ item.description && item.description.length > 70
            ? item.description.substring(0, 70) + '...'
            : item.description }}
        </p>

        <div v-if="item.stock !== undefined" class="flex flex-wrap items-center gap-2">
          <span v-if="item.stock === 0" class="chip bg-red-50 text-red-600">Out of Stock</span>
          <span v-else-if="item.quantity >= item.stock" class="chip bg-amber-50 text-amber-700">
            Maximum quantity in cart ({{ item.stock }} available)
          </span>
          <span v-else-if="item.stock <= 10" class="chip bg-amber-50 text-amber-700">
            Only {{ item.stock }} left in stock
          </span>
        </div>

        <p v-if="stockError" class="text-sm font-medium text-red-600">{{ stockError }}</p>

        <div class="mt-auto flex flex-col gap-4 pt-2 sm:flex-row sm:items-end sm:justify-between">
          <div class="flex w-fit items-center gap-1 rounded-full border border-ink-200 bg-ink-50 p-1">
            <button @click="decrement" type="button" :disabled="item.quantity <= 1"
              class="flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-ink-600 transition hover:bg-white hover:text-brand-600 hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink-600 disabled:hover:shadow-none">−</button>
            <span class="w-9 text-center font-semibold text-ink-900">{{ item.quantity }}</span>
            <button @click="increment" type="button" :disabled="item.stock !== undefined && item.quantity >= item.stock"
              class="flex h-8 w-8 items-center justify-center rounded-full text-lg leading-none text-ink-600 transition hover:bg-white hover:text-brand-600 hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink-600 disabled:hover:shadow-none">+</button>
          </div>

          <div class="text-left sm:text-right">
            <p class="font-display text-lg font-bold text-ink-900 sm:text-xl">${{ (item.price * item.quantity).toFixed(2) }}</p>
            <p class="mt-0.5 text-xs text-ink-500">${{ item.price }} each</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
