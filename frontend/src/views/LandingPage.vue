<template>
  <div class="w-full overflow-x-hidden bg-white">
    <!-- Single hero — the banner carousel falls back to a designed hero when empty -->
    <BannerHero></BannerHero>

    <!-- Category Preview -->
    <CategoryPreview></CategoryPreview>

    <!-- Inspiring Quote Section -->
    <section class="section section-tint">
      <div class="container-page">
        <figure class="mx-auto max-w-4xl text-center">
          <div class="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
            <svg class="h-7 w-7" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 21c3 0 7-1 7-8V5c0-1.25-4.716-5-7-5C5.37 0 3 2.55 3 7v13zm14 0c3 0 7-1 7-8V5c0-1.25-4.716-5-7-5-1.63 0-3 2.55-3 7v13z"></path>
            </svg>
          </div>
          <blockquote class="font-display text-2xl font-bold leading-relaxed text-ink-900 sm:text-3xl">
            "The best products at unbeatable prices. Your shopping destination for quality and value."
          </blockquote>
          <figcaption class="mt-5 text-base text-ink-500">
            Join thousands of satisfied customers worldwide
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- Register / Login CTA Section -->
    <section v-if="!authStore.isAuthenticated" class="section">
      <div class="container-page">
        <div class="mb-10 text-center">
          <span class="eyebrow justify-center">Join the community</span>
          <h2 class="section-title">Your next great find starts here</h2>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <!-- Sign Up Card -->
          <div class="card card-hover flex flex-col items-center p-7 text-center sm:p-9">
            <div class="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <svg class="h-9 w-9" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
              </svg>
            </div>
            <h3 class="font-display text-xl font-bold text-ink-900 sm:text-2xl">Create an Account</h3>
            <p class="mt-3 max-w-sm text-ink-500">Get exclusive deals, faster checkout, and track your orders.</p>
            <router-link to="/register" class="btn-primary mt-7 w-full sm:w-auto">Sign Up Now</router-link>
            <p class="mt-5 text-sm text-ink-500">
              Already have an account? <router-link to="/login" class="font-semibold text-brand-600 hover:underline">Sign In</router-link>
            </p>
          </div>

          <!-- Login Card -->
          <div class="card card-hover flex flex-col items-center p-7 text-center sm:p-9">
            <div class="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <svg class="h-9 w-9" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
              </svg>
            </div>
            <h3 class="font-display text-xl font-bold text-ink-900 sm:text-2xl">Welcome Back</h3>
            <p class="mt-3 max-w-sm text-ink-500">Sign in to view your saved items and personalized recommendations.</p>
            <router-link to="/login" class="btn-primary mt-7 w-full sm:w-auto">Sign In</router-link>
            <p class="mt-5 text-sm text-ink-500">
              New here? <router-link to="/register" class="font-semibold text-brand-600 hover:underline">Create Account</router-link>
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured / Trending Products -->
    <ProductSection
      title="Trending Now"
      :products="productsStore.getPopularProducts"
      :show="true"
      viewMorePath="/products?sort=popular"
    />

    <!-- Best Selling Products -->
    <ProductSection
      title="Best Sellers"
      :products="productsStore.products.slice().sort((a,b) => b.totalReviews - a.totalReviews)"
      :show="true"
      viewMorePath="/products?sort=bestselling"
    />

    <!-- Recommended Products -->
    <ProductSection
      title="Recommended For You"
      :products="productsStore.products.slice(0, Math.min(30, productsStore.products.length))"
      :show="true"
      viewMorePath="/products"
    />

    <!-- Category-Specific Section -->
    <ProductSection
      v-if="productsStore.getByCategory('Accessories').length > 0"
      title="Accessories & Gear"
      :products="productsStore.getByCategory('Accessories')"
      :show="true"
      viewMorePath="/products?category=Accessories"
    />

    <!-- Benefits Section -->
    <section class="section section-tint">
      <div class="container-page">
        <div class="mb-10 text-center sm:mb-12">
          <span class="eyebrow justify-center">Why choose us</span>
          <h2 class="section-title">Why Shop With Us?</h2>
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          <!-- Fast Shipping -->
          <article class="card card-hover p-6 text-center sm:p-7">
            <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 font-display text-xl font-extrabold text-brand-600">1</div>
            <h3 class="font-display text-lg font-bold text-ink-900">Fast Shipping</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-500">Free shipping on orders over $50. Delivery in 3-5 business days.</p>
          </article>

          <!-- Secure Payment -->
          <article class="card card-hover p-6 text-center sm:p-7">
            <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 font-display text-xl font-extrabold text-brand-600">2</div>
            <h3 class="font-display text-lg font-bold text-ink-900">Secure Payment</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-500">100% secure &amp; encrypted. Your data is always protected.</p>
          </article>

          <!-- Easy Returns -->
          <article class="card card-hover p-6 text-center sm:p-7">
            <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 font-display text-xl font-extrabold text-brand-600">3</div>
            <h3 class="font-display text-lg font-bold text-ink-900">Easy Returns</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-500">30-day money-back guarantee. Hassle-free returns process.</p>
          </article>

          <!-- 24/7 Support -->
          <article class="card card-hover p-6 text-center sm:p-7">
            <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 font-display text-xl font-extrabold text-brand-600">4</div>
            <h3 class="font-display text-lg font-bold text-ink-900">24/7 Support</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-500">Dedicated customer service team ready to help anytime.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Customer Testimonials Section -->
    <section class="section">
      <div class="container-page">
        <div class="mb-10 text-center sm:mb-12">
          <span class="eyebrow justify-center">Testimonials</span>
          <h2 class="section-title">What Our Customers Say</h2>
        </div>

        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          <!-- Testimonial 1 -->
          <article class="card card-hover flex flex-col p-6 sm:p-8">
            <div class="mb-4 flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <blockquote class="flex-1 leading-relaxed text-ink-600 italic">"Amazing quality and super fast shipping! I received my order in just 3 days. Will definitely shop again."</blockquote>
            <div class="mt-6 flex items-center border-t border-ink-100 pt-5">
              <div class="mr-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">SR</div>
              <div>
                <p class="font-semibold text-ink-900">Sarah Roberts</p>
                <span class="chip mt-1 bg-ink-50 !px-2 !py-0.5 text-[10px] text-ink-500">Verified Buyer</span>
              </div>
            </div>
          </article>

          <!-- Testimonial 2 -->
          <article class="card card-hover flex flex-col p-6 sm:p-8">
            <div class="mb-4 flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <blockquote class="flex-1 leading-relaxed text-ink-600 italic">"Great prices and excellent customer service. They helped me with my questions immediately. Highly recommended!"</blockquote>
            <div class="mt-6 flex items-center border-t border-ink-100 pt-5">
              <div class="mr-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">MK</div>
              <div>
                <p class="font-semibold text-ink-900">Michael Khan</p>
                <span class="chip mt-1 bg-ink-50 !px-2 !py-0.5 text-[10px] text-ink-500">Verified Buyer</span>
              </div>
            </div>
          </article>

          <!-- Testimonial 3 -->
          <article class="card card-hover flex flex-col p-6 sm:p-8">
            <div class="mb-4 flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
              <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
            </div>
            <blockquote class="flex-1 leading-relaxed text-ink-600 italic">"The product quality exceeded my expectations. Best online shopping experience I've had. Perfect!"</blockquote>
            <div class="mt-6 flex items-center border-t border-ink-100 pt-5">
              <div class="mr-4 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">EM</div>
              <div>
                <p class="font-semibold text-ink-900">Emma Martinez</p>
                <span class="chip mt-1 bg-ink-50 !px-2 !py-0.5 text-[10px] text-ink-500">Verified Buyer</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Trust Badges Section -->
    <section class="section section-tint border-t border-ink-100">
      <div class="container-page">
        <div class="mb-10 text-center">
          <span class="eyebrow justify-center">By the numbers</span>
          <h2 class="section-title">Trusted by millions worldwide</h2>
        </div>

        <div class="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          <div class="text-center">
            <p class="font-display text-3xl font-extrabold text-brand-600 sm:text-4xl">10M+</p>
            <p class="mt-2 text-sm text-ink-500">Happy Customers</p>
          </div>
          <div class="text-center">
            <p class="font-display text-3xl font-extrabold text-brand-600 sm:text-4xl">100%</p>
            <p class="mt-2 text-sm text-ink-500">Secure Checkout</p>
          </div>
          <div class="text-center">
            <p class="font-display text-3xl font-extrabold text-brand-600 sm:text-4xl">30 Days</p>
            <p class="mt-2 text-sm text-ink-500">Money Back</p>
          </div>
          <div class="text-center">
            <p class="font-display text-3xl font-extrabold text-brand-600 sm:text-4xl">24/7</p>
            <p class="mt-2 text-sm text-ink-500">Customer Support</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import ProductSection from '@/components/product/ProductSection.vue';
import BannerHero from '@/components/BannerHero.vue';
import { useAuthStore } from '@/stores/auth';
import CategoryPreview from '@/components/CategoryPreview.vue';
import { onMounted } from 'vue';
import { useProduct } from '@/stores/products';
const productsStore = useProduct();
const authStore=useAuthStore();
onMounted(async () => {
  if (!productsStore.products?.length) {
    try { await productsStore.fetchAllProducts() } catch (e) { /* noop */ }
  }
});
</script>

<style>

</style>
