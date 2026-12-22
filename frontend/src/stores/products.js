import { defineStore } from 'pinia'
import getImageUrl from '@/utils/convertImagePath'

const API_URL = '/api/products'

// The backend returns nested relations; the UI consumes a flat shape. Keeping
// this in one place means cards, detail pages and admin tables all agree.
const normalizeProduct = (p) => {
  const primaryImage =
    (Array.isArray(p.images) && p.images.find((i) => i.isPrimary)) || p.images?.[0]

  const activePromotion = Array.isArray(p.promotions)
    ? p.promotions.find((promo) => {
        if (!promo.isActive) return false
        const now = new Date()
        return (
          (!promo.startDate || new Date(promo.startDate) <= now) &&
          (!promo.endDate || now <= new Date(promo.endDate))
        )
      })
    : null

  let promotionText = ''
  let promotionDiscount = null
  if (activePromotion) {
    const value = parseFloat(activePromotion.value)
    if (activePromotion.type === 'percentage') {
      promotionDiscount = value
      promotionText = `${activePromotion.value}% OFF`
    } else if (activePromotion.type === 'fixed_amount') {
      promotionDiscount = value
      promotionText = `$${activePromotion.value} OFF`
    }
    if (activePromotion.name) {
      promotionText = `${activePromotion.name} - ${promotionText}`
    }
  }

  return {
    id: p.id,
    name: p.name || '',
    description: p.description || '',
    price: Number(p.price) || 0,
    stock: Number(p.stock) || 0,
    image: primaryImage?.imageUrl ? getImageUrl(primaryImage.imageUrl) : '',
    brand: p.brand?.name || '',
    brandId: p.brand?.id ?? null,
    category: p.category?.name || '',
    categoryId: p.category?.id ?? null,
    rating: Number(p.averageRating ?? p.rating ?? 0),
    totalReviews: Number(p.totalReviews ?? p.reviewCount ?? 0),
    promotion: promotionText || null,
    promotionDiscount,
    promotionType: activePromotion?.type || null,
  }
}

export const useProduct = defineStore('products', {
  state: () => ({
    products: [],
    loading: false,
    error: null,
  }),

  getters: {
    getByCategory: (state) => (catName) => {
      if (!catName) return state.products
      return state.products.filter(
        (p) => (p.category || '').toLowerCase() === String(catName).toLowerCase(),
      )
    },
    searchSuggestions: (state) => (query) => {
      if (!query) return []
      const q = String(query).toLowerCase()
      return state.products.filter((p) => (p.name || '').toLowerCase().includes(q)).slice(0, 5)
    },
    getProductsByBrand: (state) => (brandName) => {
      if (!brandName) return state.products
      return state.products.filter(
        (p) => (p.brand || '').toLowerCase() === String(brandName).toLowerCase(),
      )
    },
    getPopularProducts: (state) =>
      state.products.slice().sort((a, b) => b.totalReviews - a.totalReviews),
  },

  actions: {
    async fetchAllProducts() {
      this.loading = true
      this.error = null
      try {
        const res = await fetch(API_URL)
        if (!res.ok) throw new Error('Failed to fetch products')
        const data = await res.json()
        this.products = (Array.isArray(data) ? data : []).map(normalizeProduct)
        return this.products
      } catch (err) {
        console.error('Failed to fetch products:', err)
        this.error = err.message || 'Failed to fetch products'
        this.products = []
        throw err
      } finally {
        this.loading = false
      }
    },

    buildProductForm(form, imageFile) {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('price', Number(form.price))
      fd.append('stock', Number(form.stock))
      fd.append('categoryId', Number(form.categoryId))
      fd.append('description', form.description || '')
      if (form.brandId) fd.append('brandId', Number(form.brandId))
      if (imageFile) fd.append('image', imageFile)
      return fd
    },

    async createProduct(form, imageFile) {
      this.error = null
      const res = await fetch(API_URL, {
        method: 'POST',
        body: this.buildProductForm(form, imageFile),
      })
      if (!res.ok) throw new Error('Create product failed')
      this.products.unshift(normalizeProduct(await res.json()))
    },

    async updateProduct(id, form, imageFile) {
      this.error = null
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        body: this.buildProductForm(form, imageFile),
      })
      if (!res.ok) throw new Error('Update failed')
      const updated = normalizeProduct(await res.json())
      const index = this.products.findIndex((p) => p.id === id)
      if (index !== -1) this.products[index] = updated
    },

    async deleteProduct(id) {
      this.error = null
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      this.products = this.products.filter((p) => p.id !== id)
    },
  },
})
