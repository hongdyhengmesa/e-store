import { defineStore } from "pinia";
import getImageUrl from "@/utils/convertImagePath";

export const useCart = defineStore("cartStore", {
  state: () => ({
    cart: [],
    error: null,
    loading: false,
  }),

  getters: {
    cartCount(state) {
      return state.cart.reduce((sum, item) => sum + item.quantity, 0);
    },

    subtotal(state) {
      return state.cart.reduce(
        (sum, item) => sum + (item.price * item.quantity || 0),
        0,
      );
    },

    // Keep in sync with the backend orderController calculation.
    tax() {
      return Math.round(this.subtotal * 0.08 * 100) / 100;
    },

    shipping() {
      return this.subtotal > 2000 ? 0 : 15;
    },

    total() {
      return Math.round((this.subtotal + this.tax + this.shipping) * 100) / 100;
    },
  },

  actions: {
    async getCart() {
      this.loading = true;
      this.error = null;

      try {
        const response = await fetch("/api/carts", {
          credentials: "include", // Send cookies with request
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (response.status === 401) {
          throw new Error("Please login first");
        }

        if (!response.ok) {
          throw new Error(`Failed to fetch cart (${response.status})`);
        }

        const data = await response.json();
        // Transform backend data structure to match frontend expectations
        this.cart = (data.items || []).map((item) => ({
          id: item.id,
          productId: item.productId,
          quantity: item.quantity,
          name: item.product?.name || "Unknown Product",
          description: item.product?.description || "",
          price: parseFloat(item.product?.price) || 0,
          stock: item.product?.stock || 0,
          image: (() => {
            const primary = item.product?.images?.find((img) => img.isPrimary) || item.product?.images?.[0];
            return primary?.imageUrl ? getImageUrl(primary.imageUrl) : "";
          })(),
          brand: item.product?.brand?.name || "Unknown Brand",
        }));
        return true;
      } catch (err) {
        console.error("Error fetching cart:", err);
        this.error = err.message;
        return false;
      } finally {
        this.loading = false;
      }
    },

    //  Add to cart (no userId needed - from JWT)
    async addToCart(productId, quantity = 1) {
      this.error = null;

      try {
        const response = await fetch("/api/carts/add", {
          method: "POST",
          credentials: "include", // Send cookies with request
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ productId, quantity }),
        });

        if (response.status === 401) {
          throw new Error("Please login first");
        }

        if (!response.ok) {
          throw new Error("Failed to add to cart");
        }

        // Refetch so new rows carry the full product details (name, price,
        // image) instead of rendering a blank placeholder row.
        await this.getCart();
        return true;
      } catch (err) {
        console.error("Error adding to cart:", err);
        this.error = err.message;
        throw err; // Re-throw so component can handle it
      }
    },
    async updateCartItem(productId, quantity) {
      this.error = null;

      try {
        const response = await fetch('/api/carts/update', {
          method : 'PATCH',
          credentials: 'include',
          headers: {
            'content-type': 'application/json',
          },
          body: JSON.stringify({ productId, quantity})
        });

        const result = await response.json();

        if(!response.ok){
          // Handle stock validation errors from backend
          throw new Error(result.msg || 'Failed to update cart item');
        }

        // Update cart state directly
        const item = this.cart.find(i => i.productId === productId);
        if (item) {
          item.quantity = quantity;
        }

        return true;
      }catch (err) {
        console.error('Error updating cart item:', err);
        this.error = err.message;
        throw err;
      }
    },
    async removeFromCart(productId) {
      this.error = null;
      try {
        const response = await fetch('/api/carts/remove', {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'content-type': 'application/json',
          },
          body: JSON.stringify({productId})
        })
        this.cart = this.cart.filter(item => item.productId !== productId);
        return true;
      } catch (error) {
        console.error('Error removing from cart:', error);
        this.error = error.message;
        throw error;
      }
    },

    async clearCart() {
      this.error = null;
      try {
        const response = await fetch('/api/carts/clear', {
          method: 'DELETE',
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to clear cart');
        }

        this.cart = [];
        return true;
      } catch (error) {
        console.error('Error clearing cart:', error);
        this.error = error.message;
        throw error;
      }
    }
  },
});
