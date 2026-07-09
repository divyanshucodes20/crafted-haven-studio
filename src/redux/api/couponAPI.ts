import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  MessageResponse,
  CouponResponse,
  AllCouponsResponse,
  NewCouponRequest,
  UpdateCouponRequest,
  getCouponRequest,
} from "../../types/api-types";
import { auth } from "../../../firebase";

export const couponApi = createApi({
  reducerPath: "couponApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/payment/`,
   prepareHeaders: async (headers) => {
    const token = await auth.currentUser?.getIdToken();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
}),
  tagTypes: ["Coupons"],
  endpoints: (builder) => ({
    newCoupon: builder.mutation<MessageResponse, NewCouponRequest>({
      query: ({body}) => ({
        url: `coupon/new`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    getAllCoupons: builder.query<AllCouponsResponse, void>({
      query: () => `coupon/all`,
      providesTags: ["Coupons"],
    }),

    getCoupon: builder.query<CouponResponse, getCouponRequest>({
      query: ({couponId}) => `coupon/${couponId}`,
      providesTags: ["Coupons"],
    }),

    updateCoupon: builder.mutation<MessageResponse, UpdateCouponRequest>({
      query: ({ id, body}) => ({
        url: `coupon/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    deleteCoupon: builder.mutation<MessageResponse,getCouponRequest>({
      query: ({couponId}) => ({
        url: `coupon/${couponId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Coupons"],
    }),
  }),
});

export const {
  useNewCouponMutation,
  useGetAllCouponsQuery,
  useGetCouponQuery,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
} = couponApi;
