<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import {
  CreditCard,
  Lock,
  Info,
  Loader2,
  AlertCircle,
  CheckCircle2,
  QrCode,
  Landmark,
  ShieldCheck,
  UploadCloud,
  FileImage,
} from 'lucide-vue-next';
import { loadStripe } from '@stripe/stripe-js';
import { useCart } from '@/stores/carts';
import { useCheckoutStore } from '@/stores/checkout';
import qr from '@/assets/image/qr.png';
import visa from '@/assets/image/visa.png';
import mastercard from '@/assets/image/mastercard.png';

const cartStore = useCart();
const checkoutStore = useCheckoutStore();

const props = defineProps({
  modelValue: String, // card | khqr | bank
  clientSecret: String,
  loading: Boolean,
  error: String,
  amount: Number, // cart total, checked against the order total before paying
  orderId: [Number, String],
});

const stripe = ref(null);
const elements = ref(null);
const paymentElement = ref(null);
const paymentElementReady = ref(false);
const cardComplete = ref(false);
const cardType = ref('card');
const paymentProcessing = ref(false);
const paymentError = ref(null);
const paymentSuccess = ref(false);

// Manual payment (KHQR / bank transfer) slip upload state.
const slipFile = ref(null);
const slipPreviewUrl = ref(null);
const slipError = ref(null);
const slipSubmitting = ref(false);
const manualSubmitted = ref(false);
const fileInput = ref(null);

const MAX_SLIP_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_SLIP_TYPES = ['image/jpeg', 'image/png'];

const displayError = computed(() => props.error || paymentError.value || slipError.value);

const canPay = computed(
  () => paymentElementReady.value && cardComplete.value && cardType.value === 'card'
    && !paymentProcessing.value && !paymentSuccess.value && !props.loading,
);

const buttonLabel = computed(() => {
  if (!paymentElementReady.value) return 'Loading payment form...';
  if (cardType.value !== 'card') return 'Card payment only';
  if (!cardComplete.value) return 'Complete card details';
  if (paymentProcessing.value) return 'Processing...';
  if (paymentSuccess.value) return 'Payment complete';

  // Only show an amount when it matches what the backend/Stripe will charge.
  const totalsMatch = props.amount != null && checkoutStore.orderTotal > 0
    && Math.abs(Number(checkoutStore.orderTotal) - Number(props.amount)) <= 0.01;
  return totalsMatch ? `Confirm & pay $${props.amount.toFixed(2)}` : 'Confirm payment';
});

const manualPayment = computed(() => props.modelValue === 'khqr'
  ? {
      title: 'KHQR payment',
      subtitle: 'Scan the code below with your banking app.',
      icon: QrCode,
    }
  : {
      title: 'Bank transfer',
      subtitle: 'Transfer the total to the account below.',
      icon: Landmark,
    });

const mountPaymentElement = async (secret) => {
  if (!stripe.value || !secret) return;

  paymentElementReady.value = false;
  cardComplete.value = false;
  cardType.value = 'card';
  paymentError.value = null;

  try {
    if (paymentElement.value) {
      paymentElement.value.unmount();
      paymentElement.value = null;
    }

    // Wait for the v-if branch that owns #payment-element to be rendered.
    await nextTick();

    elements.value = stripe.value.elements({
      clientSecret: secret,
      appearance: {
        theme: 'flat',
        variables: {
          colorPrimary: '#4f46e5',
          colorBackground: '#ffffff',
          colorText: '#1e293b',
          colorDanger: '#dc2626',
          fontFamily: 'Inter, system-ui, sans-serif',
          spacingUnit: '4px',
          borderRadius: '12px',
        },
      },
    });

    const instance = elements.value.create('payment', {
      // Strict collection: the billing name is mandatory and only the minimum
      // address details required by the card network are requested.
      fields: {
        billingDetails: {
          name: 'always',
          address: 'if_required',
        },
      },
      // Keep the intent card-first even if the backend enables more methods.
      paymentMethodOrder: ['card'],
    });

    instance.on('ready', () => { paymentElementReady.value = true; });
    instance.on('change', (event) => {
      cardComplete.value = event.complete;
      cardType.value = event.value?.type || 'card';
    });

    instance.mount('#payment-element');
    paymentElement.value = instance;

    // Fallback in case Stripe's ready event is delayed in a slow iframe.
    setTimeout(() => { paymentElementReady.value = true; }, 1500);
  } catch (err) {
    console.error('Mount error:', err);
    paymentError.value = 'The payment form could not be loaded. Please refresh and try again.';
  }
};

onMounted(async () => {
  const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  if (!stripeKey) {
    console.error('Missing VITE_STRIPE_PUBLISHABLE_KEY in .env');
    paymentError.value = 'Payment is not configured. Please contact support.';
    return;
  }

  stripe.value = await loadStripe(stripeKey);
  if (props.clientSecret) await mountPaymentElement(props.clientSecret);
});

watch(
  () => props.clientSecret,
  (secret) => { if (secret) mountPaymentElement(secret); },
);

// Switching methods removes/recreates #payment-element, so remount Stripe when returning to card.
// Also clear any slip state so a stale file from another method can't be submitted.
watch(
  () => props.modelValue,
  (value) => {
    resetManualPayment();
    if (value === 'card' && props.clientSecret && stripe.value) {
      mountPaymentElement(props.clientSecret);
    }
  },
);

const resetManualPayment = () => {
  if (slipPreviewUrl.value) URL.revokeObjectURL(slipPreviewUrl.value);
  slipPreviewUrl.value = null;
  slipFile.value = null;
  slipError.value = null;
  slipSubmitting.value = false;
  manualSubmitted.value = false;
  if (fileInput.value) fileInput.value.value = '';
};

const onSlipSelected = (event) => {
  slipError.value = null;
  if (slipPreviewUrl.value) URL.revokeObjectURL(slipPreviewUrl.value);
  slipPreviewUrl.value = null;

  const file = event.target.files?.[0];
  if (!file) {
    slipFile.value = null;
    return;
  }

  if (!ACCEPTED_SLIP_TYPES.includes(file.type)) {
    slipFile.value = null;
    slipError.value = 'Only JPG and PNG images are accepted.';
    if (fileInput.value) fileInput.value.value = '';
    return;
  }

  if (file.size > MAX_SLIP_BYTES) {
    slipFile.value = null;
    slipError.value = 'The slip image must be 5 MB or smaller.';
    if (fileInput.value) fileInput.value.value = '';
    return;
  }

  slipFile.value = file;
  slipPreviewUrl.value = URL.createObjectURL(file);
};

const submitManualPayment = async () => {
  slipError.value = null;

  if (!props.orderId) {
    slipError.value = 'Your order could not be created. Please go back and try again.';
    return;
  }
  if (!slipFile.value) {
    slipError.value = 'Please choose a payment slip image before submitting.';
    return;
  }

  slipSubmitting.value = true;

  try {
    const formData = new FormData();
    formData.append('orderId', String(props.orderId));
    formData.append('method', props.modelValue);
    formData.append('proof', slipFile.value);

    const res = await fetch('/api/payments/manual', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.msg || 'Could not submit your payment slip.');
    }

    manualSubmitted.value = true;
  } catch (err) {
    slipError.value = err.message || 'Could not submit your payment slip. Please try again.';
  } finally {
    slipSubmitting.value = false;
  }
};

const handlePayment = async () => {
  if (!stripe.value || !elements.value) {
    paymentError.value = 'Payment is not ready yet. Please try again.';
    return;
  }

  if (!paymentElementReady.value) {
    paymentError.value = 'The payment form is still loading.';
    return;
  }

  if (cardType.value !== 'card') {
    paymentError.value = 'Only credit and debit cards are accepted for this payment.';
    return;
  }

  if (!cardComplete.value) {
    paymentError.value = 'Please complete every card field, including the billing name, before paying.';
    return;
  }

  paymentProcessing.value = true;
  paymentError.value = null;

  try {
    const { paymentIntent, error } = await stripe.value.confirmPayment({
      elements: elements.value,
      confirmParams: { return_url: `${window.location.origin}/payment-success` },
      redirect: 'if_required',
    });

    if (error) {
      paymentError.value = error.message;
      paymentProcessing.value = false;
      return;
    }

    if (paymentIntent) {
      paymentSuccess.value = true;

      // Testing without webhooks: confirm on the backend, then clear the cart.
      try {
        await checkoutStore.confirmPaymentSuccess();
        await cartStore.clearCart();
      } catch (err) {
        console.error('Failed to finalise payment on the backend:', err);
      }

      setTimeout(() => {
        window.location.href = `/payment-success?payment_intent=${paymentIntent.id}`;
      }, 1000);
    }
  } catch (err) {
    console.error('Confirm payment error:', err);
    paymentError.value = 'Payment failed. Please try again.';
    paymentProcessing.value = false;
  }
};
</script>

<template>
  <div class="space-y-4">
    <!-- Shared feedback -->
    <p v-if="displayError" role="alert" aria-live="assertive"
      class="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700">
      <AlertCircle :size="17" class="mt-0.5 shrink-0" />
      <span>{{ displayError }}</span>
    </p>

    <p v-if="paymentSuccess" role="status"
      class="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
      <CheckCircle2 :size="17" class="mt-0.5 shrink-0" />
      Payment successful! Redirecting you to your receipt...
    </p>

    <!-- Card payment -->
    <section v-if="modelValue === 'card'" class="card p-5 sm:p-6">
      <div class="mb-5 flex items-start justify-between gap-4">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
            <CreditCard :size="19" />
          </span>
          <div>
            <h2 class="font-display text-lg font-bold text-ink-900">Card details</h2>
            <p class="mt-0.5 text-xs text-ink-500">Credit and debit cards only. All fields are required.</p>
            <div class="mt-2.5 flex flex-wrap items-center gap-2">
              <img :src="visa" alt="Visa" class="h-5 w-auto rounded border border-ink-100 bg-white px-1" />
              <img :src="mastercard" alt="Mastercard" class="h-5 w-auto rounded border border-ink-100 bg-white px-1" />
              <span class="chip bg-ink-100 px-2 py-0.5 text-[10px] text-ink-500">Amex</span>
              <span class="chip bg-ink-100 px-2 py-0.5 text-[10px] text-ink-500">Discover</span>
            </div>
          </div>
        </div>
        <span class="chip shrink-0 bg-brand-50 text-brand-700">
          <Lock :size="11" />
          Stripe
        </span>
      </div>

      <!-- Preparing the payment intent -->
      <div v-if="loading" class="flex flex-col items-center gap-3 py-12 text-center">
        <Loader2 :size="28" class="animate-spin text-brand-600" />
        <p class="text-sm font-medium text-ink-600">Preparing secure payment...</p>
        <p class="text-xs text-ink-400">This usually takes just a moment.</p>
      </div>

      <!-- Ready to pay -->
      <div v-else-if="clientSecret">
        <div id="payment-element" class="min-h-[3.5rem]"></div>

        <p v-if="cardType !== 'card'" role="status"
          class="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800">
          <Info :size="15" class="mt-0.5 shrink-0" />
          Only credit and debit cards are accepted. Please switch the payment method in the Payment Element to a card.
        </p>
        <p v-else-if="paymentElementReady && !cardComplete" role="status"
          class="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800">
          <Info :size="15" class="mt-0.5 shrink-0" />
          Fill in every card field, including the billing name, to unlock payment.
        </p>

        <button @click="handlePayment" :disabled="!canPay" class="btn btn-primary btn-lg mt-5 w-full">
          <Loader2 v-if="paymentProcessing || !paymentElementReady" :size="18" class="animate-spin" />
          <Lock v-else-if="canPay" :size="17" />
          <Info v-else :size="17" />
          <span>{{ buttonLabel }}</span>
        </button>

        <ul class="mt-4 grid gap-2 rounded-xl bg-ink-50 px-4 py-3 text-xs text-ink-500">
          <li class="flex items-center gap-2">
            <ShieldCheck :size="14" class="shrink-0 text-brand-600" />
            Card number, expiry and CVC are validated in real time by Stripe.
          </li>
          <li class="flex items-center gap-2">
            <ShieldCheck :size="14" class="shrink-0 text-brand-600" />
            Billing name is required; unsupported or expired cards are rejected.
          </li>
          <li class="flex items-center gap-2">
            <ShieldCheck :size="14" class="shrink-0 text-brand-600" />
            Your bank may request 3-D Secure verification.
          </li>
        </ul>
      </div>

      <!-- Waiting for "Pay Now" -->
      <div v-else class="flex flex-col items-center gap-3 rounded-xl border border-dashed border-ink-200 bg-ink-50/60 px-6 py-10 text-center">
        <span class="grid h-11 w-11 place-items-center rounded-full bg-white text-ink-400 shadow-soft">
          <Info :size="21" />
        </span>
        <p class="text-sm font-semibold text-ink-700">Almost ready</p>
        <p class="max-w-xs text-xs leading-relaxed text-ink-500">
          Click <strong class="font-semibold text-ink-700">Pay Now</strong> in the order summary to create your order and unlock the card form.
        </p>
      </div>
    </section>

    <!-- Manual payment methods -->
    <section v-else class="card p-5 sm:p-6">
      <div class="mb-5 flex items-start justify-between gap-4">
        <div class="flex items-start gap-3">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
            <component :is="manualPayment.icon" :size="19" />
          </span>
          <div>
            <h2 class="font-display text-lg font-bold text-ink-900">{{ manualPayment.title }}</h2>
            <p class="mt-0.5 text-xs text-ink-500">{{ manualPayment.subtitle }}</p>
          </div>
        </div>
        <span class="chip shrink-0 bg-amber-50 text-amber-700">Manual review</span>
      </div>

      <!-- Order not created yet -->
      <div v-if="!orderId" class="flex flex-col items-center gap-3 rounded-xl border border-dashed border-ink-200 bg-ink-50/60 px-6 py-10 text-center">
        <span class="grid h-11 w-11 place-items-center rounded-full bg-white text-ink-400 shadow-soft">
          <Info :size="21" />
        </span>
        <p class="text-sm font-semibold text-ink-700">Almost ready</p>
        <p class="max-w-xs text-xs leading-relaxed text-ink-500">
          Click <strong class="font-semibold text-ink-700">Continue to payment</strong> in the order summary
          to create your order and unlock the slip upload.
        </p>
      </div>

      <!-- Already submitted, awaiting admin review -->
      <div v-else-if="manualSubmitted" role="status"
        class="flex flex-col items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-8 text-center">
        <span class="grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 :size="24" />
        </span>
        <p class="text-sm font-bold text-emerald-800">Payment slip submitted</p>
        <p class="max-w-sm text-xs leading-relaxed text-emerald-700">
          We've received your slip and will review it shortly. Your order status will update once
          an admin confirms the payment.
        </p>
      </div>

      <!-- Payment instructions + slip upload -->
      <div v-else class="space-y-5">
        <div class="flex flex-col items-center gap-4 text-center">
          <img v-if="modelValue === 'khqr'" :src="qr" alt="KHQR payment code"
            class="w-44 rounded-xl border border-ink-100 bg-white p-2 shadow-soft sm:w-52" />

          <div v-else class="w-full space-y-1.5 rounded-xl bg-ink-50 p-4 text-left text-sm text-ink-600">
            <p><span class="text-ink-400">Bank:</span> <strong class="font-semibold text-ink-800">ABA Bank</strong></p>
            <p><span class="text-ink-400">Account name:</span> <strong class="font-semibold text-ink-800">E-Store</strong></p>
            <p><span class="text-ink-400">Account number:</span> <strong class="font-semibold text-ink-800">000 123 456</strong></p>
          </div>

          <p class="max-w-sm text-xs leading-relaxed text-ink-500">
            Pay the order total shown in the summary, then upload a clear photo or screenshot of
            your payment slip below. An admin will verify it and confirm your order.
          </p>
        </div>

        <div class="border-t border-dashed border-ink-200 pt-5">
          <label class="mb-2 block text-xs font-bold uppercase tracking-wide text-ink-600">
            Payment slip <span class="text-red-500">*</span>
          </label>

          <input ref="fileInput" type="file" accept="image/jpeg,image/png" class="hidden"
            @change="onSlipSelected" />

          <button type="button" @click="fileInput?.click()"
            class="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink-200 bg-ink-50/60 px-4 py-5 text-sm font-semibold text-ink-600 transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-700">
            <UploadCloud :size="19" />
            {{ slipFile ? 'Change slip image' : 'Choose slip image' }}
          </button>

          <div v-if="slipPreviewUrl" class="mt-3 flex items-center gap-3 rounded-xl border border-ink-100 bg-white p-3">
            <img :src="slipPreviewUrl" alt="Slip preview"
              class="h-16 w-16 shrink-0 rounded-lg border border-ink-100 object-cover" />
            <div class="min-w-0 flex-1">
              <p class="flex items-center gap-1.5 truncate text-sm font-semibold text-ink-800">
                <FileImage :size="15" class="shrink-0 text-brand-600" />
                {{ slipFile.name }}
              </p>
              <p class="mt-0.5 text-xs text-ink-400">{{ (slipFile.size / 1024).toFixed(0) }} KB · JPG/PNG</p>
            </div>
          </div>

          <p class="mt-2 text-[11px] text-ink-400">JPG or PNG only · Maximum 5 MB</p>

          <button type="button" @click="submitManualPayment"
            :disabled="!slipFile || slipSubmitting" class="btn btn-primary btn-lg mt-4 w-full">
            <Loader2 v-if="slipSubmitting" :size="18" class="animate-spin" />
            <UploadCloud v-else :size="17" />
            <span>{{ slipSubmitting ? 'Submitting...' : 'Submit payment slip' }}</span>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
