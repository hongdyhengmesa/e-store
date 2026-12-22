<template>
    <div v-if="receipt" class="card mx-auto w-full max-w-2xl overflow-hidden p-5 sm:p-8">
        <!-- Header -->
        <div class="border-b border-ink-200 pb-6 text-center">
            <p class="eyebrow">Order Receipt</p>
            <h1 class="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Receipt</h1>
            <p class="mt-1 text-sm text-ink-600">Order #{{ receipt.orderId }}</p>
            <p class="mt-0.5 text-xs text-ink-400">{{ formatDate(receipt.orderDate) }}</p>
        </div>

        <!-- Customer Info -->
        <div class="grid grid-cols-1 gap-5 py-6 sm:grid-cols-2 sm:gap-6">
            <div class="min-w-0">
                <p class="text-xs font-bold uppercase tracking-wider text-ink-400">Bill To</p>
                <p class="mt-1 font-display text-base font-semibold text-ink-900">{{ receipt.customer.name }}</p>
                <p class="break-words text-sm text-ink-500">{{ receipt.customer.email }}</p>
            </div>
            <div class="sm:text-right">
                <p class="text-xs font-bold uppercase tracking-wider text-ink-400">Order Status</p>
                <p class="mt-1 font-semibold" :class="statusColor(receipt.orderStatus)">
                    {{ receipt.orderStatus.toUpperCase() }}
                </p>
            </div>
        </div>

        <!-- Items Table -->
        <div class="mb-6 overflow-x-auto">
            <table class="w-full min-w-[460px] text-sm">
                <thead class="border-b-2 border-ink-200">
                    <tr>
                        <th class="py-3 text-left font-semibold text-ink-600">Item</th>
                        <th class="py-3 text-right font-semibold text-ink-600">Qty</th>
                        <th class="py-3 text-right font-semibold text-ink-600">Unit Price</th>
                        <th class="py-3 text-right font-semibold text-ink-600">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in receipt.items" :key="item.productId" class="border-b border-ink-100">
                        <td class="py-4 pr-4 text-ink-800">{{ item.productName }}</td>
                        <td class="py-4 text-right text-ink-800">{{ item.quantity }}</td>
                        <td class="py-4 text-right text-ink-800">${{ item.price.toFixed(2) }}</td>
                        <td class="py-4 text-right font-semibold text-ink-900">${{ item.subtotal.toFixed(2) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Summary -->
        <div class="mb-6 flex justify-end">
            <div class="w-full sm:w-64">
                <div class="flex justify-between py-2 text-ink-600">
                    <span>Subtotal:</span>
                    <span>${{ receipt.summary.subtotal.toFixed(2) }}</span>
                </div>
                <div class="flex justify-between py-2 text-ink-600">
                    <span>Tax (8%):</span>
                    <span>${{ receipt.summary.tax.toFixed(2) }}</span>
                </div>
                <div class="flex justify-between border-b-2 border-ink-200 pb-2 pt-2 text-ink-600">
                    <span>Shipping:</span>
                    <span>${{ (receipt.summary.shipping || 0).toFixed(2) }}</span>
                </div>
                <div class="flex justify-between py-3 font-display text-lg font-bold text-ink-900">
                    <span>Total:</span>
                    <span class="text-brand-700">${{ receipt.summary.total.toFixed(2) }}</span>
                </div>
            </div>
        </div>

        <!-- Payment Info -->
        <div class="mb-6 rounded-xl bg-ink-50 p-4">
            <p class="mb-3 text-xs font-bold uppercase tracking-wider text-ink-500">Payment Details</p>
            <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                    <p class="text-ink-500">Method:</p>
                    <p class="font-semibold capitalize text-ink-800">{{ receipt.payment.method }}</p>
                </div>
                <div>
                    <p class="text-ink-500">Status:</p>
                    <p class="font-semibold capitalize" :class="paymentStatusColor(receipt.payment.status)">
                        {{ receipt.payment.status }}
                    </p>
                </div>
                <div v-if="receipt.payment.transactionId" class="sm:col-span-2">
                    <p class="text-ink-500">Transaction ID:</p>
                    <p class="break-all font-mono text-xs text-ink-700">{{ receipt.payment.transactionId }}</p>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="border-t border-ink-200 pt-6 text-center">
            <p class="mb-4 text-sm text-ink-500">Thank you for your purchase!</p>
            <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button @click="printReceipt" class="btn-outline">
                    <Printer :size="16" />
                    Print Receipt
                </button>
                <button @click="downloadReceipt" class="btn-secondary">
                    <Download :size="16" />
                    Download PDF
                </button>
            </div>
        </div>
    </div>

    <!-- Loading state -->
    <div v-else-if="loading" class="card mx-auto w-full max-w-md px-6 py-12 text-center">
        <div class="skeleton mx-auto mb-4 h-6 w-40"></div>
        <p class="text-sm text-ink-500">Loading receipt...</p>
    </div>

    <!-- Error state -->
    <div v-else class="card mx-auto w-full max-w-md px-6 py-12 text-center">
        <p class="text-sm font-medium text-red-600">Unable to load receipt. Please try again.</p>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { toast } from '@/utils/toast';
import { Printer, Download } from 'lucide-vue-next';

const props = defineProps({
    orderId: {
        type: [Number, String],
        required: false,
    },
});

const route = useRoute();
const orderId = props.orderId || route.params.orderId;

const receipt = ref(null);

onMounted(async () => {
    if (!orderId) {
        console.error('No orderId provided');
        return;
    }

    try {
        const response = await fetch(`/api/orders/${orderId}/receipt`, {
            credentials: 'include',
        });

        if (!response.ok) {
            throw new Error('Failed to fetch receipt');
        }

        receipt.value = await response.json();
    } catch (err) {
        console.error('Error loading receipt:', err);
    }
});

const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const statusColor = (status) => {
    const colors = {
        paid: 'text-green-600',
        pending: 'text-yellow-600',
        processing: 'text-blue-600',
        shipped: 'text-blue-600',
        delivered: 'text-green-600',
        cancelled: 'text-red-600',
    };
    return colors[status] || 'text-gray-600';
};

const paymentStatusColor = (status) => {
    const colors = {
        success: 'text-green-600',
        pending: 'text-yellow-600',
        failed: 'text-red-600',
    };
    return colors[status] || 'text-gray-600';
};

const printReceipt = () => {
    window.print();
};

const downloadReceipt = () => {
    // This would require html2pdf library
    toast.info('PDF download is coming soon. Use Print → Save as PDF for now.');
};
</script>

<style scoped>
@media print {
    body {
        margin: 0;
        padding: 0;
    }

    button {
        display: none;
    }

    .bg-ink-50 {
        background-color: #f8fafc;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }
}
</style>
