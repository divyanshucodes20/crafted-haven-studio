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
import { auth } from "../../../firebase";

export const orderApi = createApi({
  reducerPath: "orderApi",
  baseQuery: fetchBaseQuery({
  baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/order/`,
  prepareHeaders: async (headers) => {
    const token = await auth.currentUser?.getIdToken();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
}),
  tagTypes: ["orders"],
  endpoints: (builder) => ({
    newOrder: builder.mutation<{ success: boolean, message: string, orderId: string }, NewOrderRequest>({
      query: ({formData}) => ({
        url: "new",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["orders"],
    }),
    updateOrder: builder.mutation<MessageResponse, UpdateOrderRequest>({
      query: ({ orderId, trackingId, deliveryPartner }) => ({
        url: `${orderId}`,
        method: "PUT",
        body: { trackingId, deliveryPartner },
      }),
      invalidatesTags: ["orders"],
    }),
    deleteOrder: builder.mutation<MessageResponse, UpdateOrderRequest>({
      query: ({ orderId, cancellationReason }) => ({
        url: `${orderId}`,
        method: "DELETE",
        body: { cancellationReason },
      }),
      invalidatesTags: ["orders"],
    }),
    myOrders: builder.query<AllOrdersResponse, void>({
      query: () => `my`,
      providesTags: ["orders"],
    }),
    allOrders: builder.query<AllOrdersResponse, void>({
      query: () => `all`,
      providesTags: ["orders"],
    }),
    orderDetails: builder.query<OrderDetailsResponse, string>({
      query: (id) => id,
      providesTags: ["orders"],
    }),
    confirmPayment: builder.mutation<MessageResponse, UpdateOrderRequest>({
      query: ({orderId}) => ({
        url: `confirm/${orderId}`,
        method: "PUT",
      }),
      invalidatesTags: ["orders"],
    }),
    getNonPaymentOrders: builder.query<AllOrdersResponse, void>({
      query: () => `pending`,
      providesTags: ["orders"],
    }),
    getMyPendingOrders: builder.query<AllOrdersResponse, void>({
      query: () => `my/pending`,
      providesTags: ["orders"],
    }),
    getMyCompletedOrders: builder.query<AllOrdersResponse, void>({
      query: () => `my/completed`,
      providesTags: ["orders"],
    }),
    getAdminCompletedOrders: builder.query<AllOrdersResponse, void>({
      query: () => `completed`,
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
