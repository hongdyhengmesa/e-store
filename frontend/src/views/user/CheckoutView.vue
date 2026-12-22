<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { Lock, Check, CheckCircle2, ArrowLeft } from 'lucide-vue-next';
import PaymentMethod from '@/components/payment/PaymentMethod.vue';
import PaymentForm from '@/components/payment/PaymentForm.vue';
import OrderSummary from '@/components/order/OrderSummary.vue';
import CartList from '@/components/cart/CartList.vue';
import Header from '@/components/layout/Header.vue';
import Footer from '@/components/layout/Footer.vue';
import { useCart } from '@/stores/carts';
import { useCheckoutStore } from '@/stores/checkout';

const cartStore = useCart();
const checkoutStore = useCheckoutStore();

// Default to a valid payment method so the form renders.
const paymentMethod = ref('card');
const hasItemsInCart = computed(() => Array.isArray(cartStore.cart) && cartStore.cart.length > 0);
const cartTotal = computed(() => Number(cartStore.total || 0));

// If the cart becomes empty, reset checkout state so stale messages disappear.
watch(
  () => cartStore.cart?.length || 0,
  (len) => {
    if (len === 0) checkoutStore.resetCheckout();
  },
);

// If the user already created a manual-payment order then switches to card,
// create the Stripe intent so the card form can load.
watch(paymentMethod, (method) => {
  if (method === 'card' && checkoutStore.orderId && !checkoutStore.clientSecret
    && checkoutStore.status !== 'loading') {
    checkoutStore.createPaymentIntent().catch((err) => {
      console.error('Failed to prepare card payment:', err);
    });
  }
});

onMounted(async () => {
  await cartStore.getCart();
});

// Called from OrderSummary when the user clicks "Pay Now".
const handleCheckout = async () => {
  if (!hasItemsInCart.value) {
    checkoutStore.error = 'Cart is empty. Add items before paying.';
    checkoutStore.status = 'idle';
    return;
  }

  // An order already exists — the user just needs to finish payment.
  if (checkoutStore.orderId || checkoutStore.status === 'loading') return;

  try {
    await checkoutStore.createOrderFromCart();

    // Only cards use a Stripe intent. KHQR/bank pay by slip upload + admin review.
    if (paymentMethod.value === 'card') {
      await checkoutStore.createPaymentIntent();
    }
  } catch (err) {
    console.error('Checkout failed:', err);
  }
};
</script>

<template>
  <div class="flex min-h-screen flex-col bg-ink-50">
    <Header />

    <main class="container-page flex-1 pb-16 pt-24">
      <!-- Heading + progress -->
      <div class="mb-8 animate-fade-up">
        <p class="eyebrow">
          <Lock :size="13" />
          Almost There
        </p>
        <div class="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 class="section-title">Secure checkout</h1>
            <p class="section-subtitle">Review your order and choose how you’d like to pay.</p>
          </div>

          <ol class="flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-wide">
            <li class="flex items-center gap-2 text-brand-600">
              <span class="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-white">
                <Check :size="13" :stroke-width="3" />
              </span>
              Cart
            </li>
            <li class="h-px w-5 bg-ink-200 sm:w-8"></li>
            <li class="flex items-center gap-2 text-brand-700">
              <span class="grid h-6 w-6 place-items-center rounded-full border-2 border-brand-600 bg-white">2</span>
              Payment
            </li>
            <li class="h-px w-5 bg-ink-200 sm:w-8"></li>
            <li class="flex items-center gap-2 text-ink-400">
              <span class="grid h-6 w-6 place-items-center rounded-full border border-ink-200 bg-white">3</span>
              Done
            </li>
          </ol>
        </div>
      </div>

      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
        <!-- LEFT: Payment -->
        <div class="flex min-w-0 flex-col gap-5 lg:col-span-2">
          <p v-if="hasItemsInCart && checkoutStore.orderId"
            role="status"
            class="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-sm leading-relaxed text-brand-800">
            <CheckCircle2 :size="17" class="mt-0.5 shrink-0 text-brand-600" />
            <span>Order #{{ checkoutStore.orderId }} created. Complete your payment below to confirm it.</span>
          </p>

          <PaymentMethod v-model="paymentMethod" />
          <PaymentForm :modelValue="paymentMethod" :clientSecret="checkoutStore.clientSecret"
            :loading="checkoutStore.status === 'loading'" :error="checkoutStore.error" :amount="cartTotal"
            :order-id="checkoutStore.orderId" />
        </div>

        <!-- RIGHT: Order review -->
        <aside class="min-w-0 lg:col-span-1">
          <div class="flex flex-col gap-4 lg:sticky lg:top-24">
            <CartList :items="cartStore.cart" compact />
            <OrderSummary :subtotal="cartStore.subtotal" :shipping="cartStore.shipping" :tax="cartStore.tax"
              :payment-method="paymentMethod" @checkout="handleCheckout" />
            <RouterLink to="/cartView"
              class="inline-flex items-center justify-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-ink-500 transition hover:text-brand-600">
              <ArrowLeft :size="13" />
              Back to cart
            </RouterLink>
          </div>
        </aside>
      </div>
    </main>

    <Footer />
  </div>
</template>
