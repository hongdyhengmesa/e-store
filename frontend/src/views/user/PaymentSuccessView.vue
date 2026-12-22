<script setup>
import { onMounted, ref } from 'vue';
import { Mail, FileText } from 'lucide-vue-next';
import { useCheckoutStore } from '@/stores/checkout';
import { useCart } from '@/stores/carts';
import { useOrder } from '@/stores/order';
import Receipt from '@/components/order/Receipt.vue';

const checkoutStore = useCheckoutStore();
const cartStore = useCart();
const orderStore = useOrder();
const isSuccess = ref(false);
const orderInfo = ref(null);
const showReceipt = ref(false);

onMounted(async () => {
    // Get payment_intent from URL
    const params = new URLSearchParams(window.location.search);
    const intent = params.get('payment_intent');

    isSuccess.value = intent && intent.includes('pi_');

    if (isSuccess.value) {
        // Try to get orderId from checkout store or fetch recent orders
        let orderId = checkoutStore.orderId;
        let amount = checkoutStore.orderTotal;

        if (!orderId || !amount) {
            // If state was lost after reload, pull latest order as a fallback
            await orderStore.fetchOrders();
            const latestOrder = orderStore.orders.reduce((latest, order) => {
                if (!latest) return order;
                const latestDate = new Date(latest.createdAt || 0);
                const orderDate = new Date(order.createdAt || 0);
                return orderDate > latestDate ? order : latest;
            }, null);

            if (latestOrder) {
                orderId = latestOrder.id;
                amount = Number(latestOrder.totalAmount) || amount;
            }
        }

        if (orderId) {
            orderInfo.value = {
                orderId: orderId,
                amount: Number(amount) || 0,
            };
        }

        // Refresh cart to clear items after successful payment
        await cartStore.getCart();
    }
});

const toggleReceipt = () => {
    showReceipt.value = !showReceipt.value;
};
</script>

<template>
    <div class="flex min-h-screen flex-col items-center bg-ink-50 px-4 py-12 sm:px-6 sm:py-16">
        <div class="w-full max-w-lg rounded-2xl border border-ink-100 bg-white p-6 text-center shadow-card sm:p-10">
            <!-- Success State -->
            <div v-if="isSuccess" class="animate-fade-up">
                <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <svg class="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>

                <p class="eyebrow mt-6">Order Confirmed</p>
                <h1 class="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Payment Successful!</h1>
                <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500 sm:text-base">
                    Thank you for your order. Your payment has been processed.
                </p>

                <div v-if="orderInfo" class="mt-6 rounded-xl border border-brand-100 bg-brand-50 p-5 text-left">
                    <div class="flex items-center justify-between gap-4 border-b border-brand-100 pb-3">
                        <span class="text-xs font-semibold uppercase tracking-wide text-brand-700">Order ID</span>
                        <span class="font-mono text-sm font-semibold text-ink-900">{{ orderInfo.orderId }}</span>
                    </div>
                    <div class="mt-3 flex items-center justify-between gap-4">
                        <span class="text-xs font-semibold uppercase tracking-wide text-brand-700">Amount Paid</span>
                        <span class="font-display text-xl font-bold text-brand-700">${{ orderInfo.amount?.toFixed(2) }}</span>
                    </div>
                </div>

                <p class="mt-5 flex items-center justify-center gap-2 text-sm text-ink-500">
                    <Mail :size="14" class="text-brand-600" />
                    You will receive a confirmation email shortly.
                </p>

                <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                    <button @click="toggleReceipt" class="btn-outline flex-1">
                        <FileText :size="16" />
                        View Receipt
                    </button>
                    <RouterLink to="/" class="flex-1">
                        <button class="btn-primary w-full">Continue Shopping</button>
                    </RouterLink>
                </div>
            </div>

            <!-- Failed/Pending State -->
            <div v-else class="animate-fade-up">
                <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                    <svg class="h-8 w-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </div>

                <h1 class="mt-6 font-display text-2xl font-bold text-ink-900 sm:text-3xl">Payment Processing</h1>
                <p class="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500 sm:text-base">
                    Your payment is being processed. Please wait...
                </p>

                <p class="mt-5 text-sm text-ink-400">
                    If you are not redirected, check your email for confirmation.
                </p>

                <RouterLink to="/checkoutView" class="mt-8 block">
                    <button class="btn-secondary w-full">Back to Checkout</button>
                </RouterLink>
            </div>
        </div>

        <!-- Receipt -->
        <div v-if="isSuccess && showReceipt && orderInfo" class="mt-8 w-full max-w-2xl animate-fade-up">
            <Receipt :orderId="orderInfo.orderId" />
        </div>
    </div>
</template>
