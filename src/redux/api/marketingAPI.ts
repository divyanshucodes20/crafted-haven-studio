import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { auth } from "../../../firebase";
import { HeadlineResponse, MessageResponse, Offer, OfferInput } from "@/types/api-types";

export const marketingApi = createApi({
  reducerPath: "marketingApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/marketing/`,
    prepareHeaders: async (headers) => {
      const token = await auth.currentUser?.getIdToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Offers", "Headline"],
  endpoints: (builder) => ({
    getOffers: builder.query<{ success?: boolean; offers: Offer[] }, void>({
      query: () => "offers",
      providesTags: ["Offers"],
    }),
    createOffer: builder.mutation<MessageResponse, OfferInput>({
      query: (body) => ({ url: "offers", method: "POST", body }),
      invalidatesTags: ["Offers"],
    }),
    updateOffer: builder.mutation<MessageResponse, { id: string; body: OfferInput }>({
      query: ({ id, body }) => ({ url: `offers/${id}`, method: "PUT", body }),
      invalidatesTags: ["Offers"],
    }),
    deleteOffer: builder.mutation<MessageResponse, string>({
      query: (id) => ({ url: `offers/${id}`, method: "DELETE" }),
      invalidatesTags: ["Offers"],
    }),
    getHeadline: builder.query<HeadlineResponse, void>({
      query: () => "headline",
      providesTags: ["Headline"],
    }),
    saveHeadline: builder.mutation<MessageResponse, Pick<NonNullable<HeadlineResponse["headline"]>, "text" | "color">>({
      query: (body) => ({ url: "headline", method: "POST", body: { key: "homepage", ...body } }),
      invalidatesTags: ["Headline"],
    }),
    updateHeadline: builder.mutation<MessageResponse, Pick<NonNullable<HeadlineResponse["headline"]>, "text" | "color">>({
      query: (body) => ({ url: "headline", method: "PUT", body: { key: "homepage", ...body } }),
      invalidatesTags: ["Headline"],
    }),
    deleteHeadline: builder.mutation<MessageResponse, void>({
      query: () => ({ url: "headline", method: "DELETE" }),
      invalidatesTags: ["Headline"],
    }),
  }),
});

export const {
  useGetOffersQuery,
  useCreateOfferMutation,
  useUpdateOfferMutation,
  useDeleteOfferMutation,
  useGetHeadlineQuery,
  useSaveHeadlineMutation,
  useUpdateHeadlineMutation,
  useDeleteHeadlineMutation,
} = marketingApi;
