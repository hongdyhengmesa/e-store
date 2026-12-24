<template>
  <div>
    <!-- Intro -->
    <div class="auth-reveal mb-7">
      <div class="mb-6 grid h-12 w-12 animate-auth-pop place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
        <UserPlus :size="22" aria-hidden="true" />
      </div>
      <p class="eyebrow">Get started</p>
      <h1 class="font-display text-3xl font-bold leading-tight tracking-tight text-ink-900">
        Create your account
      </h1>
      <p class="mt-2.5 text-sm leading-relaxed text-ink-500">
        Join E-Store in a few simple steps — it only takes a minute.
      </p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Username -->
      <div class="auth-reveal auth-field" style="--delay: 80ms">
        <label for="register-username" class="label">Username</label>
        <div class="relative">
          <UserRound class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18" aria-hidden="true" />
          <input
            id="register-username"
            v-model.trim="formData.username"
            type="text"
            class="input py-3 pl-11"
            :class="errors.username ? '!border-red-300 !ring-red-100' : ''"
            placeholder="johndoe"
            autocomplete="username"
            :aria-invalid="Boolean(errors.username)"
            :aria-describedby="errors.username ? 'username-error' : undefined"
            required
            @input="errors.username = ''"
          />
        </div>
        <p v-if="errors.username" id="username-error" class="mt-1.5 text-xs font-medium text-red-600">
          {{ errors.username }}
        </p>
      </div>

      <!-- Email -->
      <div class="auth-reveal auth-field" style="--delay: 140ms">
        <label for="register-email" class="label">Email address</label>
        <div class="relative">
          <Mail class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18" aria-hidden="true" />
          <input
            id="register-email"
            v-model.trim="formData.email"
            type="email"
            class="input py-3 pl-11"
            :class="errors.email ? '!border-red-300 !ring-red-100' : ''"
            placeholder="you@example.com"
            autocomplete="email"
            :aria-invalid="Boolean(errors.email)"
            :aria-describedby="errors.email ? 'email-error' : undefined"
            required
            @input="errors.email = ''"
          />
        </div>
        <p v-if="errors.email" id="email-error" class="mt-1.5 text-xs font-medium text-red-600">
          {{ errors.email }}
        </p>
      </div>

      <!-- Password -->
      <div class="auth-reveal auth-field" style="--delay: 200ms">
        <label for="register-password" class="label">Password</label>
        <div class="relative">
          <LockKeyhole class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18" aria-hidden="true" />
          <input
            id="register-password"
            v-model="formData.password"
            :type="showPassword ? 'text' : 'password'"
            class="input py-3 pl-11 pr-12"
            :class="errors.password ? '!border-red-300 !ring-red-100' : ''"
            placeholder="Create a password"
            autocomplete="new-password"
            :aria-invalid="Boolean(errors.password)"
            :aria-describedby="errors.password ? 'password-error' : undefined"
            required
            @input="onPasswordInput"
          />
          <button type="button" @click="showPassword = !showPassword"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            class="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-brand-600">
            <EyeOff v-if="showPassword" :size="18" />
            <Eye v-else :size="18" />
          </button>
        </div>

        <!-- Strength meter -->
        <div v-if="formData.password" class="mt-2.5" aria-live="polite">
          <div class="flex gap-1.5">
            <span v-for="n in 4" :key="n" class="h-1.5 flex-1 rounded-full transition-colors duration-300"
              :class="n <= strength.score ? strength.bar : 'bg-ink-200'"></span>
          </div>
          <p class="mt-1.5 text-xs font-medium" :class="strength.labelClass">
            Password strength: {{ strength.label }}
          </p>
        </div>
        <p v-if="errors.password" id="password-error" class="mt-1.5 text-xs font-medium text-red-600">
          {{ errors.password }}
        </p>
      </div>

      <!-- Confirm password -->
      <div class="auth-reveal auth-field" style="--delay: 260ms">
        <label for="register-confirm-password" class="label">Confirm password</label>
        <div class="relative">
          <ShieldCheck class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
            :size="18" aria-hidden="true" />
          <input
            id="register-confirm-password"
            v-model="formData.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            class="input py-3 pl-11 pr-12"
            :class="errors.confirmPassword ? '!border-red-300 !ring-red-100' : ''"
            placeholder="Repeat your password"
            autocomplete="new-password"
            :aria-invalid="Boolean(errors.confirmPassword)"
            :aria-describedby="errors.confirmPassword ? 'confirm-error' : undefined"
            required
            @input="onConfirmInput"
          />
          <button type="button" @click="showConfirmPassword = !showConfirmPassword"
            :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
            class="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-ink-400 transition hover:bg-ink-100 hover:text-brand-600">
            <EyeOff v-if="showConfirmPassword" :size="18" />
            <Eye v-else :size="18" />
          </button>
          <Transition name="auth-check">
            <Check v-if="passwordsMatch" :size="17"
              class="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2 text-emerald-500" />
          </Transition>
        </div>
        <p v-if="errors.confirmPassword" id="confirm-error" class="mt-1.5 text-xs font-medium text-red-600">
          {{ errors.confirmPassword }}
        </p>
      </div>

      <!-- Submit -->
      <div class="auth-reveal mt-1" style="--delay: 320ms">
        <button type="submit" :disabled="loading" class="auth-btn-shine btn btn-primary btn-lg w-full">
          <Loader2 v-if="loading" :size="18" class="animate-spin" />
          <span>{{ loading ? 'Creating account...' : 'Create account' }}</span>
          <ArrowRight v-if="!loading" :size="18" />
        </button>
      </div>

      <!-- Server feedback -->
      <p v-if="error" role="alert" aria-live="assertive"
        class="flex animate-auth-shake items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-relaxed text-red-700">
        <AlertCircle :size="17" class="mt-0.5 shrink-0" />
        <span>{{ error }}</span>
      </p>
    </form>

    <p class="auth-reveal mt-6 text-center text-sm text-ink-500" style="--delay: 380ms">
      Already have an account?
      <router-link to="/login" class="font-semibold text-brand-600 transition hover:text-brand-700">
        Sign in
      </router-link>
    </p>

    <p class="auth-reveal mt-7 text-center text-xs leading-relaxed text-ink-400" style="--delay: 440ms">
      By creating an account, you agree to our terms of service and privacy policy.
    </p>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import {
  UserPlus,
  UserRound,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff,
  Check,
  Loader2,
  AlertCircle,
  ArrowRight,
} from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const loading = ref(false);
const error = ref('');

const formData = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const passwordsMatch = computed(
  () => Boolean(formData.confirmPassword) && formData.password === formData.confirmPassword,
);

const strength = computed(() => {
  const value = formData.password;
  if (!value) return { score: 0, label: '', bar: '', labelClass: '' };

  const checks = [
    value.length >= 8,
    /[a-z]/.test(value),
    /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ].filter(Boolean).length;

  if (value.length < 6 || checks <= 2) {
    return { score: 1, label: 'Weak', bar: 'bg-red-400', labelClass: 'text-red-600' };
  }
  if (checks === 3) {
    return { score: 2, label: 'Fair', bar: 'bg-amber-400', labelClass: 'text-amber-600' };
  }
  if (checks === 4) {
    return { score: 3, label: 'Good', bar: 'bg-brand-400', labelClass: 'text-brand-600' };
  }
  return { score: 4, label: 'Strong', bar: 'bg-emerald-500', labelClass: 'text-emerald-600' };
});

const onPasswordInput = () => {
  errors.password = '';
  if (formData.confirmPassword) {
    errors.confirmPassword = '';
  }
};

const onConfirmInput = () => {
  errors.confirmPassword = '';
};

const validate = () => {
  errors.username = formData.username.length >= 3 ? '' : 'Username must be at least 3 characters';
  errors.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ? ''
    : 'Enter a valid email address';
  errors.password = formData.password.length >= 6
    ? ''
    : 'Password must be at least 6 characters';
  errors.confirmPassword = formData.password === formData.confirmPassword
    ? ''
    : 'Passwords do not match';

  return !Object.values(errors).some(Boolean);
};

const handleSubmit = async () => {
  error.value = '';
  if (!validate()) return;

  loading.value = true;
  try {
    await authStore.register(formData.username, formData.email, formData.password);
    await router.push('/app');
  } catch (err) {
    error.value = err?.message || 'We couldn’t create your account. Please try again.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.auth-check-enter-active {
  animation: auth-check-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.auth-check-leave-active {
  transition: opacity 0.15s ease;
}
.auth-check-leave-to {
  opacity: 0;
}
@keyframes auth-check-pop {
  0% { opacity: 0; transform: translateY(-50%) scale(0.6); }
  70% { opacity: 1; transform: translateY(-50%) scale(1.15); }
  100% { opacity: 1; transform: translateY(-50%) scale(1); }
}
</style>
