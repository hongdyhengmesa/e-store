/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
    "node_modules/flowbite/**/*.js",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bddaff",
          300: "#91bcff",
          400: "#5d98ff",
          500: "#3476ff",
          600: "#155bea",
          700: "#1248c4",
          800: "#153d9d",
          900: "#16357b",
          950: "#0c204e",
        },
        ink: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
        },
      },
      borderRadius: {
        card: "1rem",
        xl: "0.9rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.06)",
        card: "0 4px 6px -1px rgba(15, 23, 42, 0.05), 0 18px 36px -14px rgba(15, 23, 42, 0.14)",
        lift: "0 22px 45px -15px rgba(15, 23, 42, 0.22)",
        glow: "0 10px 30px -10px rgba(21, 91, 234, 0.27)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-500px 0" },
          "100%": { backgroundPosition: "500px 0" },
        },
        "auth-enter": {
          "0%": { opacity: "0", transform: "translateY(22px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "auth-reveal": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "auth-pop": {
          "0%": { opacity: "0", transform: "scale(0.75)" },
          "60%": { opacity: "1", transform: "scale(1.06)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "auth-orb": {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(24px, -28px, 0) scale(1.08)" },
        },
        "auth-shake": {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-5px)" },
          "40%, 80%": { transform: "translateX(5px)" },
        },
        "auth-sheen": {
          "0%": { transform: "translateX(-120%) skewX(-20deg)" },
          "100%": { transform: "translateX(220%) skewX(-20deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.6s linear infinite",
        "auth-enter": "auth-enter 0.65s cubic-bezier(0.22, 1, 0.36, 1) both",
        "auth-reveal": "auth-reveal 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
        "auth-pop": "auth-pop 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "auth-orb": "auth-orb 14s ease-in-out infinite",
        "auth-shake": "auth-shake 0.4s ease-in-out both",
        "auth-sheen": "auth-sheen 0.8s ease-in-out",
      },
    },
  },
  plugins: [require("flowbite/plugin")],
};
