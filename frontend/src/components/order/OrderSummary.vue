<script setup>
import { useRoute } from 'vue-router';
import { ShoppingCart, Lock, Loader2 } from 'lucide-vue-next';
import { useCheckoutStore } from '@/stores/checkout';
import { useCart } from '@/stores/carts';

const props = defineProps({
  subtotal: Number,
  shipping: Number,
  tax: Number,
  paymentMethod: { type: String, default: 'card' },
});

const emit = defineEmits(['checkout']);
const path = useRoute().path;
const checkoutStore = useCheckoutStore();
const cartStore = useCart();

const handleButtonClick = () => {
  if (path === '/checkoutView'
    && !checkoutStore.orderId && checkoutStore.status !== 'loading') {
    emit('checkout');
  }
};
</script>

<template>
  <div class="card p-5 sm:p-6">
    <div class="mb-5 flex items-center gap-3">
      <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <ShoppingCart :size="19" />
      </div>
      <div>
        <h2 class="font-display text-lg font-bold text-ink-900">Order Summary</h2>
        <p class="text-xs text-ink-500">A clear breakdown of your total</p>
      </div>
    </div>

    <dl class="space-y-3 text-sm">
      <div class="flex items-center justify-between gap-4 text-ink-600">
        <dt>Subtotal</dt>
        <dd class="font-semibold text-ink-900">${{ subtotal.toFixed(2) }}</dd>
      </div>
      <div class="flex items-center justify-between gap-4 text-ink-600">
        <dt>Standard Shipping</dt>
        <dd class="font-semibold text-ink-900">${{ shipping.toFixed(2) }}</dd>
      </div>
      <div class="flex items-center justify-between gap-4 text-ink-600">
        <dt>Tax</dt>
        <dd class="font-semibold text-ink-900">${{ tax.toFixed(2) }}</dd>
      </div>
    </dl>

    <div class="my-5 border-t border-dashed border-ink-200"></div>

    <div class="flex items-baseline justify-between gap-4">
      <span class="font-semibold text-ink-800">Total</span>
      <span class="font-display text-2xl font-bold text-brand-700">${{ (subtotal + shipping + tax).toFixed(2) }}</span>
    </div>
    <p class="mt-1 text-right text-xs text-ink-400">All taxes included</p>

    <button v-if="path === '/checkoutView'" @click="handleButtonClick"
      :disabled="checkoutStore.orderId || checkoutStore.status === 'loading' || cartStore.cart.length === 0"
      class="btn btn-primary btn-lg mt-6 w-full">
      <Loader2 v-if="checkoutStore.status === 'loading'" :size="18" class="animate-spin" />
      <Lock v-else :size="16" />
      <span>{{ checkoutStore.status === 'loading' ? 'Creating order...'
        : checkoutStore.orderId ? 'Complete payment below'
        : paymentMethod === 'card' ? 'Pay Now' : 'Continue to payment' }}</span>
    </button>

    <RouterLink v-else to="/checkoutView" class="mt-6 block">
      <button :disabled="cartStore.cart.length === 0" class="btn btn-primary btn-lg w-full">
        <span>Continue to checkout</span>
        <Lock :size="16" />
      </button>
    </RouterLink>

    <div class="mt-4 flex items-center justify-center gap-2 text-xs text-ink-500">
      <Lock :size="11" class="text-brand-600" />
      Secure checkout · Encrypted payment
    </div>
  </div>
</template>
