<template>
  <div class="min-h-screen bg-white">
    <!-- Hero -->
    <div class="relative flex h-[340px] items-center justify-center overflow-hidden sm:h-[420px]">
      <img :src="store_img" class="absolute inset-0 h-full w-full object-cover" alt="Store Background">
      <div aria-hidden="true"
        class="absolute inset-0 bg-gradient-to-b from-ink-900/75 via-ink-900/50 to-ink-900/75"></div>

      <div class="animate-floating slide-fade-in relative z-10 px-4 text-center sm:px-6">
        <p class="eyebrow mb-3 justify-center text-brand-200">About E-Store</p>
        <h1 class="font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
          Your trusted destination for the latest electronics
        </h1>
        <h2 class="mt-3 text-base font-medium text-white/85 sm:text-xl">
          High-quality tech products at honest prices
        </h2>
      </div>
    </div>

    <!-- About + Mission -->
    <section class="section section-tint px-4 sm:px-6 lg:px-8">
      <div class="container-page">
        <div class="mx-auto max-w-3xl text-center">
          <p class="eyebrow justify-center">Who we are</p>
          <h2 class="section-title">About Us</h2>
          <p class="section-subtitle mx-auto text-base sm:text-lg">
            Founded in <span class="font-semibold text-ink-800">2025</span>, E-Store was built with a simple vision:
            <span class="font-semibold text-ink-800">make high-quality electronics accessible to everyone.</span>
            We saw customers struggling with overpriced gadgets, limited availability, and slow delivery — so we created
            a platform where <span class="font-semibold text-brand-600">trust, affordability, and speed</span> come first.
          </p>

          <blockquote class="mx-auto mt-7 max-w-2xl border-l-4 border-brand-500 pl-5 text-left text-base italic leading-relaxed text-ink-600 sm:text-lg">
            “Technology should empower your life — not empty your wallet.”
          </blockquote>
        </div>

        <div class="mx-auto mt-14 max-w-3xl text-center sm:mt-20">
          <p class="eyebrow justify-center">What drives us</p>
          <h2 class="section-title">Our Mission</h2>
          <p class="section-subtitle mx-auto text-base sm:text-lg">
            Our mission is to deliver <span class="font-semibold text-ink-800">affordable, reliable, and innovative</span>
            electronics to every customer. We work endlessly to ensure you enjoy the latest tech with fast shipping,
            exceptional service, and a smooth shopping experience — every single time.
          </p>

          <blockquote class="mx-auto mt-7 max-w-2xl border-l-4 border-brand-500 pl-5 text-left text-base italic leading-relaxed text-ink-600 sm:text-lg">
            “We don’t just sell products — we deliver possibilities.”
          </blockquote>
          <blockquote class="mt-4 text-sm italic text-ink-400 sm:text-base">
            “Your satisfaction is not an option — it’s our priority.”
          </blockquote>
        </div>
      </div>
    </section>

    <!-- Story / Image -->
    <section class="section overflow-hidden px-4 sm:px-6 lg:px-8">
      <div class="container-page grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div class="space-y-5">
          <h2 class="font-display text-3xl font-bold leading-tight text-ink-900 sm:text-4xl">
            <span ref="typingText"></span>
          </h2>

          <p class="pop-up text-base leading-relaxed text-ink-600 opacity-0 translate-y-4 sm:text-lg">
            At <span class="font-semibold text-ink-900">PTC Computer</span>, we are committed to delivering
            technology that improves your life — from personal gadgets to business-grade solutions.
          </p>

          <p class="pop-up delay-200 text-base leading-relaxed text-ink-500 opacity-0 translate-y-4">
            With trusted partnerships, expert support, and a passion for innovation, we continue to
            empower customers across Cambodia with reliable tech and exceptional service.
          </p>

          <button class="btn btn-primary btn-lg animate-btn-glow">
            Learn More About Us
          </button>
        </div>

        <div class="relative flex items-center justify-center">
          <div aria-hidden="true"
            class="absolute h-64 w-64 rounded-full bg-brand-300 opacity-40 blur-[100px] sm:h-80 sm:w-80"></div>
          <img
            src="../assets/mac_book_hero.jpg"
            alt="Our workspace"
            class="float-anim relative z-10 w-full max-w-xl rounded-2xl object-cover shadow-card"
          />
        </div>
      </div>
    </section>

    <!-- Core values -->
    <section class="section section-tint px-4 sm:px-6 lg:px-8">
      <div class="container-page">
        <div class="mx-auto max-w-2xl text-center">
          <p class="eyebrow justify-center">What we stand for</p>
          <h2 class="section-title">Our Core Values</h2>
        </div>

        <div class="core-values mt-10 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-3">
          <div class="card card-hover flex flex-col items-center p-6 text-center sm:p-8">
            <div class="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-50">
              <img :src="medal" alt="trust" class="h-14 w-14 object-contain">
            </div>
            <h3 class="font-display text-xl font-bold text-ink-900">Trust</h3>
            <p class="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
              We build trust with clients and partners through transparency, honesty,
              and consistent delivery. Every interaction reflects our commitment to
              long-term relationships and customer satisfaction.
            </p>
          </div>

          <div class="card card-hover flex flex-col items-center p-6 text-center sm:p-8">
            <div class="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-50">
              <img :src="medal" alt="quality" class="h-14 w-14 object-contain">
            </div>
            <h3 class="font-display text-xl font-bold text-ink-900">Quality</h3>
            <p class="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
              Quality is at the heart of everything we do. From our products to our
              customer service, we follow strict standards to ensure reliability,
              performance, and lasting value.
            </p>
          </div>

          <div class="card card-hover flex flex-col items-center p-6 text-center sm:p-8">
            <div class="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-50">
              <img :src="medal" alt="innovation" class="h-14 w-14 object-contain">
            </div>
            <h3 class="font-display text-xl font-bold text-ink-900">Innovation</h3>
            <p class="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
              We embrace new ideas and emerging technologies to deliver modern
              solutions. Innovation keeps us ahead and allows us to provide smarter,
              more efficient experiences for our customers.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Why choose us -->
    <section class="section px-4 sm:px-6 lg:px-8">
      <div ref="sectionRef" class="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div class="opacity-0 translate-y-6 transition-all duration-700"
          :class="visible ? 'opacity-100 translate-y-0' : ''">
          <p class="eyebrow">Why E-Store</p>
          <h2 class="section-title">
            Why Choose <span class="text-brand-600">E Store?</span>
          </h2>

          <ul class="mt-8 space-y-7">
            <li class="group flex items-start gap-4 transition-all duration-500"
                :class="[ 'fade-in-item delay-200', visible ? 'visible-item' : '' ]">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:scale-110">
                <Cpu :size="22" />
              </div>
              <p class="text-sm leading-relaxed text-ink-600 sm:text-base">
                <span class="font-semibold text-ink-900">Expertise:</span>
                Experienced professionals offering reliable, expert guidance for all your computing needs.
              </p>
            </li>

            <li class="group flex items-start gap-4 transition-all duration-500"
                :class="[ 'fade-in-item delay-200', visible ? 'visible-item' : '' ]">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:scale-110">
                <Tags :size="22" />
              </div>
              <p class="text-sm leading-relaxed text-ink-600 sm:text-base">
                <span class="font-semibold text-ink-900">Competitive Pricing:</span>
                We deliver top-tier products at prices that give you the highest long-term value.
              </p>
            </li>

            <li class="group flex items-start gap-4 transition-all duration-500"
                :class="[ 'fade-in-item delay-200', visible ? 'visible-item' : '' ]">
              <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:scale-110">
                <Truck :size="22" />
              </div>
              <p class="text-sm leading-relaxed text-ink-600 sm:text-base">
                <span class="font-semibold text-ink-900">Convenience:</span>
                Enjoy seamless browsing, fast checkout, and reliable nationwide delivery.
              </p>
            </li>
          </ul>
        </div>

        <div class="relative opacity-0 scale-95 transition-all duration-700"
          :class="visible ? 'opacity-100 scale-100' : ''">
          <div aria-hidden="true" class="absolute inset-0 rounded-full bg-brand-400 opacity-20 blur-3xl animate-pulse"></div>
          <img
            :src="phone"
            alt="Latest smartphone"
            class="relative z-10 mx-auto w-full max-w-2xl rounded-2xl drop-shadow-2xl animate-floating"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import Header from '@/components/layout/Header.vue';
import Footer from '@/components/layout/Footer.vue';
import { onMounted, ref } from "vue";
import { Cpu, Tags, Truck } from 'lucide-vue-next';
import medal from '@/assets/medal.jpg'
import phone from '/category_img/phone_banner.jpg'
import store_img from '@/assets/store.jpg'
const typingText = ref(null);
const visible = ref(false)
const sectionRef = ref(null)
onMounted(() => {
  const text = "Trusted by Thousands Across Cambodia";
  let index = 0;

  function typeLetter() {
    if (index < text.length) {
      typingText.value.textContent = text.slice(0, index + 1);
      index++;
      setTimeout(typeLetter, 55);
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting){
         visible.value = true
         observer.disconnect()
      }
    },
    { threshold: 0.2 }
  )
  observer.observe(sectionRef.value)

  typeLetter();

  const popUps = document.querySelectorAll(".pop-up");
  popUps.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add("pop-up-show");
    }, 300 + i * 150);
  });
});
</script>
<style scoped>
.pop-up {
  transition: all 0.7s ease-out;
}
.pop-up-show {
  opacity: 1;
  transform: translateY(0);
}

/* Button Glow */
@keyframes btnPulse {
  0% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.35); }
  50% { box-shadow: 0 0 0 12px rgba(79, 70, 229, 0); }
  100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
}
.animate-btn-glow {
  animation: btnPulse 2s infinite ease-in-out;
}

.fade-in-item {
  opacity: 0;
  transform: translateY(15px);
}

.visible-item {
  opacity: 1 !important;
  transform: translateY(0) !important;
}

.fade-in-item.delay-100 {
  transition: all 0.7s ease 0.1s;
}
.fade-in-item.delay-200 {
  transition: all 0.7s ease 0.2s;
}
.fade-in-item.delay-300 {
  transition: all 0.7s ease 0.3s;
}

/* floating image */
@keyframes float {
  0%,100% { transform: translateY(0); }
  50%     { transform: translateY(-10px); }
}
@keyframes slideFadeIn {
  0% {
    transform: translateY(-50px);
    opacity: 0;
  }
  60% {
    transform: translateY(10px);
    opacity: 1;
  }
  100% {
    transform: translateY(0);
  }
}

.animate-floating {
  animation: float 6s ease-in-out infinite;
}
.slide-fade-in {
  animation: slideFadeIn 1s ease-out forwards;
}

@media (prefers-reduced-motion: reduce) {
  .animate-floating,
  .animate-btn-glow,
  .slide-fade-in {
    animation: none;
  }
  .pop-up,
  .fade-in-item {
    opacity: 1;
    transform: none;
  }
}
</style>
