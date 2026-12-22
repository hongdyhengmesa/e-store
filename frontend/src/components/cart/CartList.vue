<script setup>
import { Trash2, ShoppingCart } from 'lucide-vue-next';
import CartItem from '@/components/cart/CartItem.vue';
import { useCart } from '@/stores/carts';

defineProps({
  items: Array,
  compact: { type: Boolean, default: false },
});

const cartStore = useCart();
</script>

<template>
  <section>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="font-display text-base font-bold text-ink-900 sm:text-lg">
          {{ compact ? 'Order items' : 'Your items' }}
        </h2>
        <p class="mt-0.5 text-xs text-ink-500">
          {{ cartStore.cart.length }} {{ cartStore.cart.length === 1 ? 'item' : 'items' }}
          {{ compact ? 'in this order' : 'in your cart' }}
        </p>
      </div>

      <button v-if="!compact && cartStore.cart.length > 0" @click="cartStore.clearCart()"
        class="btn btn-sm border border-ink-200 bg-white text-ink-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
        <Trash2 :size="15" />
        Clear all
      </button>
    </div>

    <div v-if="items.length === 0"
      class="card flex flex-col items-center justify-center px-6 text-center"
      :class="compact ? 'py-9' : 'py-14 sm:py-16'">
      <div class="mb-4 grid place-items-center rounded-full bg-ink-100" :class="compact ? 'h-11 w-11' : 'h-14 w-14'">
        <ShoppingCart :size="compact ? 20 : 26" class="text-ink-400" />
      </div>
      <p class="font-display text-base font-semibold text-ink-800 sm:text-lg">Your cart is empty</p>
      <p v-if="!compact" class="mt-1 max-w-xs text-sm leading-relaxed text-ink-500">
        Browse the store and add something you love to get started.
      </p>
    </div>

    <div v-else :class="compact ? 'space-y-2.5' : 'space-y-4'">
      <CartItem v-for="item in items" :key="item.productId" :item="item" :compact="compact" />
    </div>
  </section>
</template>
