<template>
  <div>
    <!-- Intro -->
    <div class="auth-reveal mb-8">
      <div class="mb-6 grid h-12 w-12 animate-auth-pop place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
        <LockKeyhole :size="22" aria-hidden="true" />
      </div>
      <p class="eyebrow">Welcome back</p>
      <h1 class="font-display text-3xl font-bold leading-tight tracking-tight text-ink-900">
        Sign in to your account
      </h1>
      <p class="mt-2.5 text-sm leading-relaxed text-ink-500">
        Enter your details to pick up right where you left off.
      </p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-5">
      <!-- Email -->
      <div class="auth-reveal auth-field" style="--delay: 90ms">
        <label for="login-email" class="label">Email address</label>
        <div class="relative">
          <Mail class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18" aria-hidden="true" />
          <input
            id="login-email"
            v-model.trim="formData.email"
            type="email"
            class="input py-3 pl-11"
            placeholder="you@example.com"
            autocomplete="email"
            :aria-invalid="Boolean(message)"
            :aria-describedby="message ? 'login-error' : undefined"
            required
            @input="message = ''"
          />
        </div>
      </div>

      <!-- Password -->
      <div class="auth-reveal auth-field" style="--delay: 160ms">
        <label for="login-password" class="label">Password</label>
        <div class="relative">
          <LockKeyhole class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18" aria-hidden="true" />
          <input
            id="login-password"
            v-model="formData.password"
            :type="showPassword ? 'text' : 'password'"
            class="input py-3 pl-11 pr-12"
            placeholder="Enter your password"
            autocomplete="current-password"
            :aria-invalid="Boolean(message)"
            :aria-describedby="message ? 'login-error' : undefined"
            required
            @input="message = ''"
          />
          <button
            type="button"
            @click="showPassword = !showPassword"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            class="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-brand-600"
          >
            <EyeOff v-if="showPassword" :size="18" />
            <Eye v-else :size="18" />
          </button>
        </div>
      </div>

      <!-- Options -->
      <div class="auth-reveal flex flex-wrap items-center justify-between gap-3" style="--delay: 230ms">
        <label class="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink-600">
          <input v-model="remember" type="checkbox"
            class="h-4 w-4 rounded border-ink-300 accent-brand-600 focus:ring-brand-500" />
          Remember me
        </label>
        <router-link :to="{ name: 'contactUsView' }"
          class="text-sm font-semibold text-brand-600 transition hover:text-brand-700">
          Need help?
        </router-link>
      </div>

      <!-- Submit -->
      <div class="auth-reveal" style="--delay: 300ms">
        <button type="submit" :disabled="loading" class="auth-btn-shine btn btn-primary btn-lg w-full">
          <Loader2 v-if="loading" :size="18" class="animate-spin" />
          <span>{{ loading ? 'Signing in...' : 'Sign in' }}</span>
          <ArrowRight v-if="!loading" :size="18" class="transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>

      <!-- Feedback -->
      <p v-if="message" id="login-error" role="alert" aria-live="assertive"
        class="flex animate-auth-shake items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-700">
        <AlertCircle :size="17" class="mt-0.5 shrink-0" />
        <span>{{ message }}</span>
      </p>
    </form>

    <p class="auth-reveal mt-7 text-center text-sm text-ink-500" style="--delay: 370ms">
      New to E-Store?
      <router-link to="/register" class="font-semibold text-brand-600 transition hover:text-brand-700">
        Create an account
      </router-link>
    </p>

    <div class="auth-reveal mt-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400" style="--delay: 440ms">
      <span class="h-px flex-1 bg-ink-200"></span>
      Protected by secure checkout
      <span class="h-px flex-1 bg-ink-200"></span>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ArrowRight,
} from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { isManagementRole } from '@/constants/permissions';

const router = useRouter();
const authStore = useAuthStore();

const REMEMBER_KEY = 'estore:rememberedEmail';
const showPassword = ref(false);
const remember = ref(false);
const loading = ref(false);
const message = ref('');

const formData = reactive({
  email: '',
  password: '',
});

onMounted(() => {
  const savedEmail = localStorage.getItem(REMEMBER_KEY);
  if (savedEmail) {
    formData.email = savedEmail;
    remember.value = true;
  }
});

const handleSubmit = async () => {
  message.value = '';
  loading.value = true;

  try {
    await authStore.login(formData.email, formData.password);

    if (remember.value) {
      localStorage.setItem(REMEMBER_KEY, formData.email);
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }

    if (isManagementRole(authStore.user?.roleId)) {
      await router.push({ name: 'adminDashboard' });
      return;
    }
    await router.push({ name: 'home' });
  } catch (err) {
    message.value = err?.message || 'We couldn’t sign you in. Please try again.';
  } finally {
    loading.value = false;
  }
};
</script>
