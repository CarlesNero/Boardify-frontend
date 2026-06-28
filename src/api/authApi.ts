// src/api/authApi.ts
import env from "@/config/env/env";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_URL = env.apiUrl;

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    // ✅ Usar getState sin tipado para evitar dependencia circular
    const state = getState() as { auth: { token: string | null } };
    const token = state.auth.token;

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery,
  tagTypes: ["User", "Auth"],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      transformResponse: (response: any) => {
        if (response.access_token) {
          localStorage.setItem("access_token", response.access_token);
        }
        return response;
      },
      invalidatesTags: ["Auth"],
    }),
    register: builder.mutation({
      query: (userData) => ({
        url: "/auth/register",
        method: "POST",
        body: userData,
      }),
      transformResponse: (response: any) => {
        if (response.access_token) {
          localStorage.setItem("access_token", response.access_token);
        }
        return response;
      },
      invalidatesTags: ["Auth"],
    }),
    getProfile: builder.query({
      query: () => "/auth/me",
      providesTags: ["User"],
    }),
    logout: builder.mutation({
      queryFn: () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        return { data: { success: true } };
      },
      invalidatesTags: ["Auth", "User"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useLogoutMutation,
} = authApi;
