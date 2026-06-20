import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "./store";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://192.168.0.101:8080/api/v1",
    prepareHeaders: (headers, { getState, endpoint }) => {
      const skipAuthEndpoints = ["login", "register", "logout", "refreshToken"];
      if (!skipAuthEndpoints.includes(endpoint as string)) {
        const token = (getState() as RootState).auth.token;
        if (token) {
          headers.set("authorization", `Bearer ${token}`);
        }
      }
      return headers;
    },
  }),
  tagTypes: ["Profile", "Bookings", "Notifications", "Chats", "Listings", "Analytics"],
  endpoints: (builder) => ({
    // ── Auth ────────────────────────────────────────────────────────────────
    getProfile: builder.query<any, void>({
      query: () => "/profile",
      providesTags: ["Profile"],
    }),

    // ── Personal bookings ────────────────────────────────────────────────────
    getMyBookings: builder.query<any, void>({
      query: () => "/bookings",
      providesTags: ["Bookings"],
    }),
    createBooking: builder.mutation<any, any>({
      query: (body) => ({ url: "/bookings", method: "POST", body }),
      invalidatesTags: ["Bookings"],
    }),
    cancelMyBooking: builder.mutation<any, { id: string; reason?: string }>({
      query: ({ id, reason }) => ({
        url: `/bookings/${id}/cancel`,
        method: "PUT",
        body: { reason },
      }),
      invalidatesTags: ["Bookings"],
    }),

    // ── Notifications ────────────────────────────────────────────────────────
    getNotifications: builder.query<any, void>({
      query: () => "/notifications",
      providesTags: ["Notifications"],
    }),
    markNotificationRead: builder.mutation<any, string>({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PUT" }),
      invalidatesTags: ["Notifications"],
    }),
    markAllNotificationsRead: builder.mutation<any, void>({
      query: () => ({ url: "/notifications/read-all", method: "PUT" }),
      invalidatesTags: ["Notifications"],
    }),

    // ── Chats ────────────────────────────────────────────────────────────────
    getChatThreads: builder.query<any, void>({
      query: () => "/chats",
      providesTags: ["Chats"],
    }),
    getMessages: builder.query<any, string>({
      query: (bookingId) => `/chats/${bookingId}/messages`,
    }),
    sendMessage: builder.mutation<any, { bookingId: string; content: string; type?: string }>({
      query: ({ bookingId, content, type = "text" }) => ({
        url: `/chats/${bookingId}/messages`,
        method: "POST",
        body: { content, type },
      }),
      invalidatesTags: ["Chats"],
    }),

    // ── Public explore ───────────────────────────────────────────────────────
    getExploreListings: builder.query<any, { limit?: number; type?: string } | void>({
      query: (params) => {
        const p = (params as any) || {};
        const parts: string[] = [];
        if (p.limit) parts.push(`limit=${p.limit}`);
        if (p.type) parts.push(`type=${p.type}`);
        return `/explore/listings${parts.length ? "?" + parts.join("&") : ""}`;
      },
    }),
    getExploreListingById: builder.query<any, string>({
      query: (id) => `/explore/listings/${id}`,
    }),

    // ── Business — listings ──────────────────────────────────────────────────
    getBusinessListings: builder.query<any, void>({
      query: () => "/businesses/listings",
      providesTags: ["Listings"],
    }),
    createListing: builder.mutation<any, any>({
      query: (body) => ({ url: "/businesses/listings", method: "POST", body }),
      invalidatesTags: ["Listings"],
    }),
    updateListing: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/businesses/listings/${id}`, method: "PUT", body }),
      invalidatesTags: ["Listings"],
    }),
    deleteListing: builder.mutation<any, string>({
      query: (id) => ({ url: `/businesses/listings/${id}`, method: "DELETE" }),
      invalidatesTags: ["Listings"],
    }),

    // ── Business — bookings ──────────────────────────────────────────────────
    getBusinessBookings: builder.query<any, { status?: string } | void>({
      query: (params) => {
        const p = (params as any) || {};
        return `/businesses/bookings${p.status ? `?status=${p.status}` : ""}`;
      },
      providesTags: ["Bookings"],
    }),
    getBusinessBookingById: builder.query<any, string>({
      query: (id) => `/businesses/bookings/${id}`,
    }),
    updateBusinessBookingStatus: builder.mutation<any, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/businesses/bookings/${id}/status`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: ["Bookings"],
    }),

    // ── Business — analytics ─────────────────────────────────────────────────
    getBusinessAnalytics: builder.query<any, void>({
      query: () => "/businesses/analytics",
      providesTags: ["Analytics"],
    }),

    // ── Business — reviews ───────────────────────────────────────────────────
    getBusinessReviews: builder.query<any, void>({
      query: () => "/businesses/reviews",
    }),
    replyToReview: builder.mutation<any, { id: string; reply: string }>({
      query: ({ id, reply }) => ({
        url: `/reviews/${id}/reply`,
        method: "PUT",
        body: { reply },
      }),
    }),

    // ── Business — onboarding drafts ─────────────────────────────────────────
    getDrafts: builder.query<any, void>({
      query: () => "/businesses/onboarding/drafts",
    }),
    createDraft: builder.mutation<any, any>({
      query: (body) => ({ url: "/businesses/onboarding/drafts", method: "POST", body }),
    }),
    updateDraft: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/businesses/onboarding/drafts/${id}`,
        method: "PUT",
        body,
      }),
    }),
    submitDraft: builder.mutation<any, string>({
      query: (id) => ({ url: `/businesses/onboarding/drafts/${id}/submit`, method: "POST" }),
      invalidatesTags: ["Listings"],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useGetMyBookingsQuery,
  useCreateBookingMutation,
  useCancelMyBookingMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetChatThreadsQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  useGetExploreListingsQuery,
  useGetExploreListingByIdQuery,
  useGetBusinessListingsQuery,
  useCreateListingMutation,
  useUpdateListingMutation,
  useDeleteListingMutation,
  useGetBusinessBookingsQuery,
  useGetBusinessBookingByIdQuery,
  useUpdateBusinessBookingStatusMutation,
  useGetBusinessAnalyticsQuery,
  useGetBusinessReviewsQuery,
  useReplyToReviewMutation,
  useGetDraftsQuery,
  useCreateDraftMutation,
  useUpdateDraftMutation,
  useSubmitDraftMutation,
} = apiSlice;
