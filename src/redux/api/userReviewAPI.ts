import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  MessageResponse,
  NewUserReviewRequest,
  UserReviewResponse,
  AllUserReviewsResponse,
  GetReviewRequest,
} from "../../types/api-types";

export const userReviewApi = createApi({
  reducerPath: "userReviewApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/userReview/`,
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

    getUploadedReviews: builder.query<AllUserReviewsResponse, string>({
      query: (id) => `uploaded?id=${id}`,
      providesTags: ["userReviews"],
    }),

    getNonUploadedReviews: builder.query<AllUserReviewsResponse, string>({
      query: (id) => `non-uploaded?id=${id}`,
      providesTags: ["userReviews"],
    }),

    getReview: builder.query<UserReviewResponse, GetReviewRequest>({
      query: ({userId,reviewId}) => `${reviewId}?id=${userId}`,
      providesTags: ["userReviews"],
    }),

    updateReview: builder.mutation<MessageResponse, { id: string; formData: FormData;userId:string }>({
      query: ({ id, formData,userId }) => ({
        url: `${id}?id=${userId}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["userReviews"],
    }),

    deleteReview: builder.mutation<MessageResponse, GetReviewRequest>({
      query: ({userId,reviewId}) => ({
        url: `${reviewId}?id=${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["userReviews"],
    }),

    switchUploadedStatus: builder.mutation<MessageResponse, GetReviewRequest>({
      query: ({userId,reviewId}) => ({
        url: `switch/${reviewId}?id=${userId}`,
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
