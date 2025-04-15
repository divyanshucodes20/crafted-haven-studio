import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  MessageResponse,
  CouponResponse,
  AllCouponsResponse,
  NewCouponRequest,
  UpdateCouponRequest,
  getCouponRequest,
} from "../../types/api-types";

export const couponApi = createApi({
  reducerPath: "couponApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/payment/`,
  }),
  tagTypes: ["Coupons"],
  endpoints: (builder) => ({
    newCoupon: builder.mutation<MessageResponse, NewCouponRequest>({
      query: ({body,id}) => ({
        url: `coupon/new?id=${id}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    getAllCoupons: builder.query<AllCouponsResponse, string>({
      query: (id) => `coupon/all?id=${id}`,
      providesTags: ["Coupons"],
    }),

    getCoupon: builder.query<CouponResponse, getCouponRequest>({
      query: ({couponId,id}) => `coupon/${couponId}?id${id}`,
      providesTags: ["Coupons"],
    }),

    updateCoupon: builder.mutation<MessageResponse, UpdateCouponRequest>({
      query: ({ id, body,userId }) => ({
        url: `coupon/${id}?id=${userId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Coupons"],
    }),

    deleteCoupon: builder.mutation<MessageResponse,getCouponRequest>({
      query: ({couponId,id}) => ({
        url: `coupon/${couponId}?id=${id}`,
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
