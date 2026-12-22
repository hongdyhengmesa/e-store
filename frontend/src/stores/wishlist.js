import { defineStore } from "pinia";

const WISHLIST_KEY = "ecommerce_wishlist";

export const useWishlist = defineStore("wishlistStore", {
  state: () => ({
    wishlist: [],
    loading: false,
  }),

  getters: {
    isInWishlist: (state) => (productId) =>
      state.wishlist.some((item) => item.id === productId),
    wishlistCount: (state) => state.wishlist.length,
    wishlistCountByProductId: (state) => (productId) =>
      state.wishlist.filter((item) => item.id === productId).length,
  },

  actions: {
    loadFromLocalStorage() {
      try {
        const stored = localStorage.getItem(WISHLIST_KEY);
        this.wishlist = stored ? JSON.parse(stored) : [];
      } catch (error) {
        console.error("Error loading wishlist from localStorage:", error);
        this.wishlist = [];
      }
    },

    saveToLocalStorage() {
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(this.wishlist));
      } catch (error) {
        console.error("Error saving wishlist to localStorage:", error);
      }
    },

    addToWishlist(product) {
      if (!this.isInWishlist(product.id)) {
        this.wishlist.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          brand: product.brand,
          rating: product.rating,
          stock: product.stock,
          addedAt: new Date().toISOString(),
        });
        this.saveToLocalStorage();
      }
    },

    removeFromWishlist(productId) {
      this.wishlist = this.wishlist.filter((item) => item.id !== productId);
      this.saveToLocalStorage();
    },

    toggleWishlist(product) {
      if (this.isInWishlist(product.id)) {
        this.removeFromWishlist(product.id);
      } else {
        this.addToWishlist(product);
      }
    },

    clearWishlist() {
      this.wishlist = [];
      this.saveToLocalStorage();
    },

    // Returns 0 or 1 for a given product id.
    getWishListByProductId(productId) {
      return this.wishlistCountByProductId(productId);
    },
  },
});
