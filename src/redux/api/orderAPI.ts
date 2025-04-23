
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  AllOrdersResponse,
  MessageResponse,
  NewOrderRequest,
  OrderDetailsResponse,
  ShippingCostRequest,
  ShippingCostResponse,
  UpdateOrderRequest,
} from "../../types/api-types";

export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/order/`,
  }),
  tagTypes: ["orders"],
  endpoints: (builder) => ({
    newOrder: builder.mutation<MessageResponse, NewOrderRequest>({
      query: ({formData}) => ({
        url: "new",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["orders"],
    }),
    updateOrder: builder.mutation<MessageResponse, UpdateOrderRequest>({
      query: ({ userId, orderId }) => ({
        url: `${orderId}?id=${userId}`,
        method: "PUT",
      }),
      invalidatesTags: ["orders"],
    }),
    deleteOrder: builder.mutation<MessageResponse, UpdateOrderRequest>({
      query: ({ userId, orderId }) => ({
        url: `${orderId}?id=${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["orders"],
    }),
    myOrders: builder.query<AllOrdersResponse, string>({
      query: (id) => `my?user=${id}`,
      providesTags: ["orders"],
    }),
    allOrders: builder.query<AllOrdersResponse, string>({
      query: (id) => `all?id=${id}`,
      providesTags: ["orders"],
    }),
    orderDetails: builder.query<OrderDetailsResponse, string>({
      query: (id) => id,
      providesTags: ["orders"],
    }),
    confirmPayment: builder.mutation<MessageResponse, UpdateOrderRequest>({
      query: ({userId,orderId}) => ({
        url: `confirm/${orderId}?id=${userId}`,
        method: "PUT",
      }),
      invalidatesTags: ["orders"],
    }),
    getNonPaymentOrders: builder.query<AllOrdersResponse, string>({
      query: (id) => `pending?id=${id}`,
      providesTags: ["orders"],
    }),
    getMyPendingOrders: builder.query<AllOrdersResponse, string>({
      query: (id) => `my/pending?user=${id}`,
      providesTags: ["orders"],
    }),
    getMyCompletedOrders: builder.query<AllOrdersResponse, string>({
      query: (id) => `my/completed?user=${id}`,
      providesTags: ["orders"],
    }),
    getAdminCompletedOrders: builder.query<AllOrdersResponse, string>({
      query: (id) => `completed?id=${id}`,
      providesTags: ["orders"],
    }),
    getShippingCost: builder.query<ShippingCostResponse, ShippingCostRequest>({
      query: ( shippingInfo ) => ({
        url: 'shipping-cost',
        method: "POST",
        body: shippingInfo,
      }),
      providesTags: ["orders"],
  }),
    }),
});

export const {
  useNewOrderMutation,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useMyOrdersQuery,
  useAllOrdersQuery,
  useOrderDetailsQuery,
  useConfirmPaymentMutation,
  useGetNonPaymentOrdersQuery,
  useGetMyPendingOrdersQuery,
  useGetMyCompletedOrdersQuery,
  useGetAdminCompletedOrdersQuery,
  useGetShippingCostQuery,
} = orderApi;
