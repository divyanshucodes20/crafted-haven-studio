import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  MessageResponse,
  CouponResponse,
  AllCouponsResponse,
  NewCouponRequest,
  UpdateCouponRequest,
} from "../../types/api-types";

export const couponApi = createApi({
  reducerPath: "couponApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/payment/`,
  }),
  tagTypes: ["Coupons"],
  endpoints: (builder) => ({
    newCoupon: builder.mutation<MessageResponse, NewCouponRequest>({
      query: (body) => ({
        url: "coupon/new",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    getAllCoupons: builder.query<AllCouponsResponse, void>({
      query: () => "coupon/all",
      providesTags: ["Coupons"],
    }),

    getCoupon: builder.query<CouponResponse, string>({
      query: (id) => `coupon/${id}`,
      providesTags: ["Coupons"],
    }),

    updateCoupon: builder.mutation<MessageResponse, UpdateCouponRequest>({
      query: ({ id, body }) => ({
        url: `coupon/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    deleteCoupon: builder.mutation<MessageResponse, string>({
      query: (id) => ({
        url: `coupon/${id}`,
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
