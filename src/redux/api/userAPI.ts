
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import axios from "axios";
import {
  AllUsersResponse,
  CustomError,
  DeleteUserRequest,
  MessageResponse,
  UserResponse,
} from "../../types/api-types";
import { User } from "../../types/types";

export const userAPI = createApi({
  reducerPath: "userAPI",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/user/`,
  }),
  tagTypes: ["users"],
  endpoints: (builder) => ({
    login: builder.mutation<MessageResponse, User>({
      query: (user) => ({
        url: "new",
        method: "POST",
        body: user,
      }),
      invalidatesTags: ["users"],
    }),

    existingUser: builder.mutation<MessageResponse, { _id: string }>({
      query: (user) => ({
        url: "exist",
        method: "POST",
        body: user,
      }),
      invalidatesTags: ["users"],
    }),

    deleteUser: builder.mutation<MessageResponse, DeleteUserRequest>({
      query: ({ userId, adminUserId }) => ({
        url: `delete/${userId}?id=${adminUserId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["users"],
    }),

    allUsers: builder.query<AllUsersResponse, string>({
      query: (id) => `all?id=${id}`,
      providesTags: ["users"],
    }),
    
    sendOneCustomerEmail: builder.mutation<
      MessageResponse,
      { email: string; subject: string; message: string; userName: string, id: string }
    >({
      query: (body) => ({
        url: `../contact/send/one?id=${body.id}`,
        method: "POST",
        body,
      }),
    }),
    
    sendBulkEmail: builder.mutation<
      MessageResponse,
      { emails: string[]; subject: string; message: string,id: string }
    >({
      query: (body) => ({
        url: `../contact/send/bulk?id=${body.id}`,
        method: "POST",
        body,
      }),
    }),
  }),
});

export const getUser = async (id: string) => {
  try {
    const { data }: { data: UserResponse } = await axios.get(
      `${import.meta.env.VITE_SERVER}/api/v1/user/${id}`
    );

    return data;
  } catch (error) {
    throw error;
  }
};

export const {
  useLoginMutation,
  useExistingUserMutation,
  useAllUsersQuery,
  useDeleteUserMutation,
  useSendOneCustomerEmailMutation,
  useSendBulkEmailMutation,
} = userAPI;
