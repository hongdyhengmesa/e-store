<!-- CartPage.vue -->
<script setup>
import { onMounted } from 'vue';
import { ShoppingCart } from 'lucide-vue-next';
import CartList from "@/components/cart/CartList.vue";
import OrderSummary from "@/components/order/OrderSummary.vue";
import Header from "@/components/layout/Header.vue";
import Footer from "@/components/layout/Footer.vue";
import { useCart } from "@/stores/carts";
import { useAuthStore } from "@/stores/auth";
import { useRouter } from "vue-router";

const cartStore = useCart();
const authStore = useAuthStore();
const router = useRouter();

// Fetch cart data when component is mounted
onMounted(async () => {
  // Verify user is authenticated
  if (!authStore.isAuthenticated) {
    router.push({ name: "login" });
    return;
  }

  await cartStore.getCart();
});
</script>

<template>
  <div class="flex min-h-screen flex-col bg-ink-50">
    <Header />

    <main class="container-page flex-1 pb-16 pt-24">
      <div class="mb-8 animate-fade-up">
        <p class="eyebrow">
          <ShoppingCart :size="13" />
          Your Selection
        </p>
        <h1 class="section-title">Shopping Cart</h1>
        <p class="section-subtitle">Review your items and continue to checkout when you're ready.</p>
      </div>

      <div class="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <div class="min-w-0 lg:col-span-2">
          <CartList :items="cartStore.cart" />
        </div>

        <div class="min-w-0 lg:col-span-1">
          <div class="lg:sticky lg:top-24">
            <OrderSummary :subtotal="cartStore.subtotal" :shipping="cartStore.shipping" :tax="cartStore.tax" />
          </div>
        </div>
      </div>
    </main>

    <Footer />
  </div>
</template>
