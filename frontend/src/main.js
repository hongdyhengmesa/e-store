import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { createPinia } from 'pinia'
import router from './router'
import axios from 'axios'
import { useWishlist } from './stores/wishlist'

// Configure axios to always include credentials (cookies)
axios.defaults.withCredentials = true

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)
app.mount('#app')

// Restore saved wishlist items after the store is available.
const wishlistStore = useWishlist()
wishlistStore.loadFromLocalStorage()
