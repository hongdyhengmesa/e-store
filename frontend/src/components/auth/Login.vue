<template>
  <section v-if="demo" aria-live="polite">
    <p class="eyebrow"><CircleCheck :size="18" /> Demo sign-in successful</p>
    <h1 class="text-4xl font-extrabold">Welcome, Alex!</h1>
    <p class="mt-3 text-sm leading-relaxed text-ink-600">This is a sample shopper profile. Leaving this preview ends the demo.</p>
    <div class="my-7 rounded-2xl border border-brand-100 bg-brand-50 p-5">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 place-items-center rounded-full bg-brand-600 font-bold text-white">AC</span>
        <div><h2 class="font-bold">Alex Chen</h2><p class="text-sm text-ink-600">alex@example.com</p></div>
      </div>
      <div class="mt-5 flex items-center gap-4 border-t border-brand-100 pt-5">
        <img src="@/assets/store/headphones.webp" class="h-16 w-16 object-contain" alt="" />
        <div><p class="text-xs font-semibold text-brand-700">Sample order · In transit</p>
          <p class="mt-1 text-sm font-bold">Wireless headphones</p></div>
      </div>
    </div>
    <router-link to="/products" class="btn-primary btn-lg w-full">Browse as guest <ArrowRight :size="18" /></router-link>
    <button class="btn-ghost mt-3 w-full" @click="demo = false">Exit demo</button>
  </section>
  <div v-else>
    <div class="mb-8">
      <h1 class="text-4xl font-extrabold tracking-tight text-ink-900">Welcome back</h1>
      <p class="mt-3 text-ink-500">Sign in to your E-Store account.</p>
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
          Remember my email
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

    <div class="my-5 flex items-center gap-4 text-sm text-ink-500">
      <span class="h-px flex-1 bg-ink-200"></span>or<span class="h-px flex-1 bg-ink-200"></span>
    </div>
    <button type="button" class="btn-outline btn-lg w-full" :disabled="loading" @click="startDemo">
      <MonitorPlay :size="19" /> Try demo login
    </button>
    <p class="mt-2 text-center text-xs text-ink-500">Preview a sample account without a password.</p>
    <p class="auth-reveal mt-7 text-center text-sm text-ink-500" style="--delay: 370ms">
      New to E-Store?
      <router-link to="/register" class="font-semibold text-brand-600 transition hover:text-brand-700">
        Create an account
      </router-link>
    </p>

  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import {
  CircleCheck,
  MonitorPlay,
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

const demo = ref(false);
const startDemo = () => {
  formData.password = '';
  showPassword.value = false;
  message.value = '';
  demo.value = true;
};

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
    message.value = err instanceof SyntaxError ? 'Sign-in is unavailable right now. Please try again later.' : err?.message || 'We couldn’t sign you in. Please try again.';
  } finally {
    loading.value = false;
  }
};
</script>
