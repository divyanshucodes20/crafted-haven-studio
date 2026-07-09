import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  MessageResponse,
  NewUserReviewRequest,
  UserReviewResponse,
  AllUserReviewsResponse,
  GetReviewRequest,
} from "../../types/api-types";
import { auth } from "../../../firebase";

export const userReviewApi = createApi({
  reducerPath: "userReviewApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/userReview/`,
 prepareHeaders: async (headers) => {
       const token = await auth.currentUser?.getIdToken();
   
       if (token) {
         headers.set("Authorization", `Bearer ${token}`);
       }
   
       return headers;
     },
   }),
  tagTypes: ["userReviews"],
  endpoints: (builder) => ({
    writeReview: builder.mutation<MessageResponse, FormData>({
      query: (formData) => ({
        url: "new",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["userReviews"],
    }),

    getUploadedReviews: builder.query<AllUserReviewsResponse, void>({
      query: () => `uploaded`,
      providesTags: ["userReviews"],
    }),

    getNonUploadedReviews: builder.query<AllUserReviewsResponse, void>({
      query: () => `non-uploaded`,
      providesTags: ["userReviews"],
    }),

    getReview: builder.query<UserReviewResponse, GetReviewRequest>({
      query: ({reviewId}) => `${reviewId}`,
      providesTags: ["userReviews"],
    }),

    updateReview: builder.mutation<MessageResponse, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `${id}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["userReviews"],
    }),

    deleteReview: builder.mutation<MessageResponse, GetReviewRequest>({
      query: ({reviewId}) => ({
        url: `${reviewId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["userReviews"],
    }),

    switchUploadedStatus: builder.mutation<MessageResponse, GetReviewRequest>({
      query: ({reviewId}) => ({
        url: `switch/${reviewId}`,
        method: "PUT",
      }),
      invalidatesTags: ["userReviews"],
    }),
  }),
});

export const {
  useWriteReviewMutation,
  useGetUploadedReviewsQuery,
  useGetNonUploadedReviewsQuery,
  useGetReviewQuery,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useSwitchUploadedStatusMutation,
} = userReviewApi;
