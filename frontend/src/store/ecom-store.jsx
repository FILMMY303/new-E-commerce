import axios from "axios";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { listCategory } from "../api/Category";
import { listProduct, searchFilters } from "../api/product";
import { API } from "../api/baseUrl";

const ecomStore = (set, get) => ({
  user: null,
  token: null,
  categories: [],
  products: [],
  carts: [],
  appliedCoupon: null,
  logout: () => {
    set({
      user: null,
      token: null,
      categories: [],
      products: [],
      carts: [],
      appliedCoupon: null,
    });
  },
  setAppliedCoupon: (couponSummary) => set({ appliedCoupon: couponSummary }),
  clearAppliedCoupon: () => set({ appliedCoupon: null }),
  actionAddtoCart: (product, count = 1) => {
    const carts = get().carts;
    const existingProduct = carts.find((item) => item.id === product.id);

    if (existingProduct) {
      const updatedCarts = carts.map((item) => {
        if (item.id !== product.id) {
          return item;
        }

        const maxQuantity = product.quantity ?? item.quantity ?? Infinity;
        return {
          ...item,
          count: Math.min(item.count + count, maxQuantity),
        };
      });

      set({ carts: updatedCarts, appliedCoupon: null });
      return;
    }

    const maxQuantity = product.quantity ?? Infinity;
    set({
      carts: [...carts, { ...product, count: Math.min(count, maxQuantity) }],
      appliedCoupon: null,
    });
  },
  actionUpdateQuantity: (productId, newQuantity) => {
    // console.log('Update Clickkkkk', productId, newQuantity)
    set((state) => ({
      carts: state.carts.map((item) =>
        item.id === productId
          ? { ...item, count: Math.max(1, newQuantity) }
          : item
      ),
      appliedCoupon: null,
    }));
  },
  actionRemoveProduct: (productId) => {
    // console.log('remove jaaaaa', productId)
    set((state) => ({
      carts: state.carts.filter((item) => item.id !== productId),
      appliedCoupon: null,
    }));
  },
  getTotalPrice: () => {
    return get().carts.reduce((total, item) => {
      return total + item.price * item.count;
    }, 0);
  },
  actionLogin: async (form) => {
    const res = await axios.post(`${API}/login`, form);
    set({
      user: res.data.payload,
      token: res.data.token,
    });
    return res;
  },
  getCategory: async () => {
    try {
      const res = await listCategory();
      set({ categories: res.data });
    } catch (err) {
      console.log(err);
    }
  },
  getProduct: async (count) => {
    try {
      const res = await listProduct(count);
      set({ products: res.data });
    } catch (err) {
      console.log(err);
    }
  },
  actionSearchFilters: async (arg) => {
    try {
      const res = await searchFilters(arg);
      set({ products: res.data });
    } catch (err) {
      console.log(err);
    }
  },
  clearCart: () => set({ carts: [], appliedCoupon: null }),
});

const usePersist = {
  name: "ecom-store",
  storage: createJSONStorage(() => localStorage),
};

const useEcomStore = create(persist(ecomStore, usePersist));

export default useEcomStore;
