<script setup>
import { CreditCard, QrCode, Landmark, Check, Lock } from 'lucide-vue-next';
import khqr from '@/assets/image/khqr.png';

const method = defineModel({ type: String, default: 'card' });

const options = [
  {
    id: 'card',
    title: 'Credit / Debit Card',
    description: 'Visa, Mastercard and most major cards',
    icon: CreditCard,
  },
  {
    id: 'khqr',
    title: 'KHQR Payment',
    description: 'Scan the code, then upload your payment slip',
    icon: QrCode,
    image: khqr,
  },
  {
    id: 'bank',
    title: 'Bank Transfer',
    description: 'Transfer funds, then upload your payment slip',
    icon: Landmark,
  },
];
</script>

<template>
  <section class="card p-5 sm:p-6">
    <div class="mb-5 flex items-start justify-between gap-4">
      <div>
        <h2 class="font-display text-lg font-bold text-ink-900">Payment method</h2>
        <p class="mt-1 text-sm text-ink-500">Choose the option that works best for you.</p>
      </div>
      <span class="chip shrink-0 bg-ink-100 text-ink-500">
        <Lock :size="11" />
        Secure
      </span>
    </div>

    <div class="grid gap-3">
      <label v-for="option in options" :key="option.id"
        class="group relative flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-all duration-200"
        :class="method === option.id
          ? 'border-brand-500 bg-brand-50/70 shadow-soft ring-1 ring-brand-200'
          : 'border-ink-200 bg-white hover:border-brand-200 hover:bg-ink-50'">
        <input v-model="method" type="radio" name="payment-method" :value="option.id" class="sr-only" />

        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors"
          :class="method === option.id ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-500 group-hover:bg-brand-100 group-hover:text-brand-600'">
          <component :is="option.icon" :size="19" />
        </span>

        <span class="min-w-0 flex-1">
          <span class="block text-sm font-semibold text-ink-900">{{ option.title }}</span>
          <span class="mt-0.5 block text-xs leading-relaxed text-ink-500">{{ option.description }}</span>
        </span>

        <img v-if="option.image" :src="option.image" alt="KHQR sample"
          class="hidden h-10 w-10 rounded-lg border border-ink-100 bg-white object-contain p-1 sm:block" />

        <span v-if="method === option.id" class="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
          <Check :size="13" :stroke-width="3" />
        </span>
        <span v-else class="h-5 w-5 shrink-0 rounded-full border border-ink-300 bg-white transition group-hover:border-brand-300"></span>
      </label>
    </div>
  </section>
</template>
