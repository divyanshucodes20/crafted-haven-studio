
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import axios from "axios";
import {
  AllUsersResponse,
  CustomError,
  DeleteUserRequest,
  MessageResponse,
  UserResponse,
} from "../../types/api-types";
import { User, UserLoginReq, ShippingAddress, ShippingAddressInput } from "../../types/types";
import { auth } from "../../../firebase";

type AddressesResponse = { success: boolean; addresses: ShippingAddress[] };
type AddressMutationResponse = { success: boolean; message: string; addresses: ShippingAddress[] };


export const userAPI = createApi({
  reducerPath: "userAPI",
  baseQuery: fetchBaseQuery({
  baseUrl: `${import.meta.env.VITE_SERVER}/api/v1/user/`,
  prepareHeaders: async (headers) => {
    const token = await auth.currentUser?.getIdToken();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
}),
  tagTypes: ["users", "addresses"],
  endpoints: (builder) => ({
    login: builder.mutation<MessageResponse, UserLoginReq>({
      query: (user) => ({
        url: "new",
        method: "POST",
        body: user,
      }),
      invalidatesTags: ["users"],
    }),

    existingUser: builder.mutation<MessageResponse, void>({
      query: () => ({
        url: "exist",
        method: "POST",
      }),
      invalidatesTags: ["users"],
    }),

    deleteUser: builder.mutation<MessageResponse, DeleteUserRequest>({
      query: ({ userId}) => ({
        url: `delete/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["users"]
    }),

    allUsers: builder.query<AllUsersResponse, void>({
      query: () => `all`,
      providesTags: ["users"],
    }),
    
    sendOneCustomerEmail: builder.mutation<
      MessageResponse,
      { email: string; subject: string; message: string; userName: string}
    >({
      query: (body) => ({
        url: `../contact/send/one`,
        method: "POST",
        body,
      }),
    }),
    
    sendBulkEmail: builder.mutation<
      MessageResponse,
      { emails: string[]; subject: string; message: string}
    >({
      query: (body) => ({
        url: `../contact/send/bulk`,
        method: "POST",
        body,
      }),
    }),

    getMyAddresses: builder.query<AddressesResponse, void>({
      query: () => `me/addresses`,
      providesTags: ["addresses"],
    }),
    addAddress: builder.mutation<AddressMutationResponse, ShippingAddressInput>({
      query: (body) => ({
        url: `me/addresses`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["addresses"],
    }),
    editAddress: builder.mutation<AddressMutationResponse, { addressId: string; body: Partial<ShippingAddressInput> }>({
      query: ({ addressId, body }) => ({
        url: `me/addresses/${addressId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["addresses"],
    }),
    deleteAddress: builder.mutation<AddressMutationResponse, { addressId: string }>({
      query: ({ addressId }) => ({
        url: `me/addresses/${addressId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["addresses"],
    }),
    setDefaultAddress: builder.mutation<AddressMutationResponse, { addressId: string }>({
      query: ({ addressId }) => ({
        url: `me/addresses/${addressId}/default`,
        method: "PATCH",
      }),
      invalidatesTags: ["addresses"],
    }),
  }),
});


export const getCurrentUser = async () => {
  const token = await auth.currentUser?.getIdToken();

  const { data } = await axios.get(
    `${import.meta.env.VITE_SERVER}/api/v1/user/me`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return data;
};

export const {
  useLoginMutation,
  useExistingUserMutation,
  useAllUsersQuery,
  useDeleteUserMutation,
  useSendOneCustomerEmailMutation,
  useSendBulkEmailMutation,
  useGetMyAddressesQuery,
  useAddAddressMutation,
  useEditAddressMutation,
  useDeleteAddressMutation,
  useSetDefaultAddressMutation,
} = userAPI;

