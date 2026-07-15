
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CartReducerInitialState } from "../../types/reducer-types";
import { CartItem, ShippingInfo } from "../../types/types";

const initialState: CartReducerInitialState = {
  loading: false,
  cartItems: [],
  subtotal: 0,
  shippingCharges: 0,
  discount: 0,
  total: 0,
  coupon: undefined,
  shippingInfo: {
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "" as unknown as number,
  },
};

export const cartReducer = createSlice({
  name: "cartReducer",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      state.loading = true;

      const index = state.cartItems.findIndex(
        (i) =>
          i.productId === action.payload.productId &&
          i.size === action.payload.size
      );

      if (index !== -1) state.cartItems[index] = action.payload;
      else state.cartItems.push(action.payload);
      state.loading = false;
    },

    removeCartItem: (
      state,
      action: PayloadAction<{ productId: string; size: string }>
    ) => {
      state.loading = true;
      state.cartItems = state.cartItems.filter(
        (i) =>
          !(
            i.productId === action.payload.productId &&
            i.size === action.payload.size
          )
      );
      state.loading = false;
    },


    calculatePrice: (state) => {
      if(state.cartItems.length === 0) {
        state.subtotal = 0;
        state.shippingCharges = 0;
        state.total = 0;
        return;
      }
      const subtotal = state.cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      state.subtotal = subtotal;
      // Don't set default shipping charges here
      state.total = state.subtotal + state.shippingCharges - state.discount;
      if(state.total < 0) state.total = 0;
    },

    discountApplied: (state, action: PayloadAction<number>) => {
      state.discount = action.payload;
    },

    saveCoupon: (state, action: PayloadAction<string>) => {
      state.coupon = action.payload;
    },
    saveShippingInfo: (state, action: PayloadAction<ShippingInfo>) => {
      state.shippingInfo = action.payload;
    },
    resetCart: () => initialState,
    updateShippingCharges: (state, action: PayloadAction<number>) => {
      state.shippingCharges = action.payload;
      state.total = state.subtotal + state.shippingCharges - state.discount;
      if(state.total < 0) state.total = 0;
    },
  },
});

export const {
  addToCart,
  removeCartItem,
  calculatePrice,
  discountApplied,
  saveShippingInfo,
  resetCart,
  saveCoupon,
  updateShippingCharges,
} = cartReducer.actions;
