<template>
  <footer class="bg-ink-900 text-ink-300">
    <div class="container-page py-14 sm:py-16">
      <!-- Intro -->
      <div class="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <p class="eyebrow text-brand-400">Stay in the loop</p>
          <h2 class="max-w-xl font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
            The latest tech, the best deals — straight to your inbox.
          </h2>
        </div>
        <form class="flex flex-col gap-3 sm:flex-row" @submit.prevent>
          <input type="email" placeholder="Your email address" class="input border-white/15 bg-white/5 text-white placeholder:text-ink-500 focus:border-brand-400 focus:ring-brand-500/20" />
          <button type="submit" class="btn-primary shrink-0">Subscribe</button>
        </form>
      </div>

      <!-- Columns -->
      <div class="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div class="sm:col-span-2 lg:col-span-2">
          <div class="flex items-center gap-2.5">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 11H4L5 9z" />
              </svg>
            </span>
            <span class="font-display text-xl font-extrabold text-white">E-Store</span>
          </div>
          <p class="mt-4 max-w-sm text-sm leading-relaxed text-ink-400">
            Your destination for the newest electronics and tech accessories, curated for quality and value.
          </p>
          <div class="mt-5 flex items-center gap-2.5">
            <a v-for="social in socials" :key="social.label" href="#" :aria-label="social.label" class="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-ink-400 transition hover:border-brand-400 hover:text-white">
              <component :is="social.icon" :size="17" />
            </a>
          </div>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-bold uppercase tracking-wider text-white">Shop</h3>
          <ul class="space-y-2.5 text-sm">
            <li><router-link to="/app" class="footer-link">All products</router-link></li>
            <li><router-link :to="{ name: 'aboutUsView' }" class="footer-link">Categories</router-link></li>
            <li><router-link to="/wishlist" class="footer-link">Wishlist</router-link></li>
            <li><router-link to="/cartView" class="footer-link">Cart</router-link></li>
          </ul>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-bold uppercase tracking-wider text-white">Company</h3>
          <ul class="space-y-2.5 text-sm">
            <li><router-link :to="{ name: 'aboutUsView' }" class="footer-link">About us</router-link></li>
            <li><router-link :to="{ name: 'contactUsView' }" class="footer-link">Contact us</router-link></li>
            <li><a href="#" class="footer-link">Terms &amp; conditions</a></li>
            <li><a href="#" class="footer-link">Privacy policy</a></li>
          </ul>
        </div>

        <div>
          <h3 class="mb-4 text-sm font-bold uppercase tracking-wider text-white">Get in touch</h3>
          <ul class="space-y-3 text-sm text-ink-400">
            <li class="flex gap-2.5"><span class="text-brand-400">◎</span> Phnom Penh, Russia Blvd, Toul Kork</li>
            <li class="flex gap-2.5"><span class="text-brand-400">✆</span> +855 999 999 999</li>
            <li class="flex gap-2.5"><span class="text-brand-400">✉</span> e-store@gmail.com</li>
          </ul>
        </div>
      </div>

      <!-- Bottom -->
      <div class="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-ink-500 sm:flex-row">
        <p>© {{ new Date().getFullYear() }} E-Store. All rights reserved.</p>
        <div class="flex items-center gap-2">
          <span v-for="pay in ['VISA', 'MC', 'PAYPAL']" :key="pay" class="rounded-md border border-white/10 px-2 py-1 font-semibold tracking-wide text-ink-400">{{ pay }}</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-vue-next'

const socials = [
  { label: 'Facebook', icon: Facebook },
  { label: 'Instagram', icon: Instagram },
  { label: 'Twitter', icon: Twitter },
  { label: 'YouTube', icon: Youtube },
]
</script>

<style scoped>
.footer-link {
  @apply text-ink-400 transition-colors duration-200 hover:text-white;
}
</style>
