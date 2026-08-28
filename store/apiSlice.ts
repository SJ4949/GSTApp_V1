import AsyncStorage from "@react-native-async-storage/async-storage";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { RootState } from "./store";
import { API_BASE_URL } from "@/lib/apiConfig";

// Raw base query — attaches the current access token to every request.
const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// Wraps rawBaseQuery: on a 401, silently refreshes the access token and
// retries the original request once.  If the refresh itself fails, the
// user is logged out.  Uses raw action-type strings to avoid a circular
// import chain (apiSlice → authSlice → store → apiSlice).
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    const state = api.getState() as RootState;
    const currentToken = (state.auth as any).token as string | null;

    if (currentToken?.startsWith("demo-")) {
      return result;
    }

    const storedRefreshToken = (state.auth as any).refreshToken as string | null;

    if (storedRefreshToken) {
      const refreshResult = await rawBaseQuery(
        { url: "/auth/refresh", method: "POST", body: { refreshToken: storedRefreshToken } },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const d = (refreshResult.data as any)?.data ?? refreshResult.data;
        const newToken: string = d?.accessToken ?? d?.token;
        const newRefreshToken: string = d?.refreshToken ?? storedRefreshToken;

        // Update Redux store — avoid importing authSlice to prevent circular dep.
        api.dispatch({
          type: "auth/setCredentials",
          payload: {
            user: state.auth.user,
            token: newToken,
            refreshToken: newRefreshToken,
            userType: state.auth.userType,
          },
        });

        // Persist the new tokens so the next app start has valid credentials.
        await AsyncStorage.setItem(
          "gst_auth_user",
          JSON.stringify({ user: state.auth.user, token: newToken, userType: state.auth.userType, refreshToken: newRefreshToken })
        );

        // Retry the original request with the fresh access token.
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        // Refresh token is also expired or invalid — force logout.
        api.dispatch({ type: "auth/logOut" });
        await AsyncStorage.removeItem("gst_auth_user");
      }
    } else {
      // No refresh token stored — force logout.
      api.dispatch({ type: "auth/logOut" });
      await AsyncStorage.removeItem("gst_auth_user");
    }
  }

  return result;
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Profile", "Bookings", "Notifications", "Chats", "Direct", "Listings", "Analytics", "Reviews",
    "Drafts", "AIChat", "Groups", "Availability", "KYC",
    "Wishlist", "Diary", "UserPhotos", "Itineraries", "Referrals", "Premium", "Subscription",
    "BizPhotos", "Documents", "Templates", "Payouts",
  ],
  keepUnusedDataFor: 300,           // keep cache 5 min after last subscriber unmounts
  refetchOnMountOrArgChange: 60,    // re-fetch if cached data is older than 60 s when screen mounts
  refetchOnFocus: true,             // re-fetch when app returns to foreground (requires setupListeners)
  refetchOnReconnect: true,         // re-fetch when network reconnects
  endpoints: (builder) => ({
    // ── Auth ────────────────────────────────────────────────────────────────
    getProfile: builder.query<any, void>({
      query: () => "/profile",
      providesTags: ["Profile"],
    }),
    updateProfile: builder.mutation<any, any>({
      query: (body) => ({ url: "/profile", method: "PUT", body }),
      invalidatesTags: ["Profile"],
    }),

    // ── Personal bookings ────────────────────────────────────────────────────
    getMyBookings: builder.query<any, void>({
      query: () => "/bookings",
      providesTags: ["Bookings"],
    }),
    getMyBookingById: builder.query<any, string>({
      query: (id) => `/bookings/${id}`,
      providesTags: (result, error, id) => [{ type: "Bookings", id }],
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
      providesTags: (result, error, bookingId) => [{ type: "Chats", id: bookingId }],
    }),
    sendMessage: builder.mutation<any, { bookingId: string; content: string; type?: string }>({
      query: ({ bookingId, content, type = "text" }) => ({
        url: `/chats/${bookingId}/messages`,
        method: "POST",
        body: { content, type },
      }),
      invalidatesTags: (result, error, { bookingId }) => [
        "Chats",                           // invalidates getChatThreads (thread list)
        { type: "Chats", id: bookingId },  // invalidates getMessages for this booking
      ],
    }),

    // ── Direct (traveller-to-traveller) messages ─────────────────────────────
    getDirectThreads: builder.query<any, void>({
      query: () => "/direct",
      providesTags: ["Direct"],
    }),
    getDirectMessages: builder.query<any, string>({
      query: (userId) => `/direct/${userId}/messages`,
      providesTags: (result, error, userId) => [{ type: "Direct", id: userId }],
    }),
    sendDirectMessage: builder.mutation<any, { userId: string; content: string; type?: string }>({
      query: ({ userId, content, type = "text" }) => ({
        url: `/direct/${userId}/messages`,
        method: "POST",
        body: { content, type },
      }),
      invalidatesTags: (result, error, { userId }) => [
        "Direct",
        { type: "Direct", id: userId },
      ],
    }),

    // ── Public explore ───────────────────────────────────────────────────────
    getExploreListings: builder.query<any, { limit?: number; page?: number; type?: string; city?: string; q?: string } | void>({
      query: (params) => {
        const p = (params as any) || {};
        const parts: string[] = [];
        // Backend paginates via `pageSize` (max 100); `limit` is ignored.
        if (p.limit) parts.push(`pageSize=${p.limit}`);
        if (p.page) parts.push(`page=${p.page}`);
        if (p.type) parts.push(`type=${p.type}`);
        if (p.city) parts.push(`city=${encodeURIComponent(p.city)}`);
        if (p.q) parts.push(`q=${encodeURIComponent(p.q)}`);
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
      invalidatesTags: ["Bookings", "Analytics"],
    }),

    // ── Business — analytics ─────────────────────────────────────────────────
    getBusinessAnalytics: builder.query<any, void>({
      query: () => "/businesses/analytics",
      providesTags: ["Analytics"],
    }),

    // ── Business — reviews ───────────────────────────────────────────────────
    getBusinessReviews: builder.query<any, void>({
      query: () => "/businesses/reviews",
      providesTags: ["Reviews"],
    }),
    replyToReview: builder.mutation<any, { id: string; reply: string }>({
      query: ({ id, reply }) => ({
        url: `/reviews/${id}/reply`,
        method: "PUT",
        body: { reply },
      }),
      invalidatesTags: ["Reviews"],
    }),

    // ── Business — listing images ────────────────────────────────────────────
    setListingImages: builder.mutation<any, { id: string; images: string[] }>({
      query: ({ id, images }) => ({
        url: `/businesses/listings/${id}/images`,
        method: "PUT",
        body: { images },
      }),
      invalidatesTags: ["Listings"],
    }),
    appendListingImage: builder.mutation<any, { id: string; url: string }>({
      query: ({ id, url }) => ({
        url: `/businesses/listings/${id}/images`,
        method: "POST",
        body: { url },
      }),
      invalidatesTags: ["Listings"],
    }),
    removeListingImage: builder.mutation<any, { id: string; index: number }>({
      query: ({ id, index }) => ({
        url: `/businesses/listings/${id}/images/${index}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Listings"],
    }),

    // ── Mango AI chat ────────────────────────────────────────────────────────
    getAIChatHistory: builder.query<any, void>({
      query: () => "/ai/chat",
      providesTags: ["AIChat"],
    }),
    sendToMango: builder.mutation<any, { message: string }>({
      query: (body) => ({ url: "/ai/chat", method: "POST", body }),
      // Invalidate history so navigating back re-reads the persisted turns
      // (both turns are saved server-side); the screen replaces with server truth.
      invalidatesTags: ["AIChat"],
    }),

    // ── Business — onboarding drafts ─────────────────────────────────────────
    getDrafts: builder.query<any, void>({
      query: () => "/businesses/onboarding/drafts",
      providesTags: ["Drafts"],
    }),
    createDraft: builder.mutation<any, any>({
      query: (body) => ({ url: "/businesses/onboarding/drafts", method: "POST", body }),
      invalidatesTags: ["Drafts"],
    }),
    updateDraft: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/businesses/onboarding/drafts/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Drafts"],
    }),
    submitDraft: builder.mutation<any, string>({
      query: (id) => ({ url: `/businesses/onboarding/drafts/${id}/submit`, method: "POST" }),
      invalidatesTags: ["Listings", "Drafts"],
    }),

    // ── Travel Groups ────────────────────────────────────────────────────
    getGroups: builder.query<any, { mine?: boolean; destination?: string; visibility?: string } | void>({
      query: (params) => {
        const p = (params as any) || {};
        const parts: string[] = [];
        if (p.mine) parts.push("mine=true");
        if (p.destination) parts.push(`destination=${encodeURIComponent(p.destination)}`);
        if (p.visibility) parts.push(`visibility=${p.visibility}`);
        return `/groups${parts.length ? "?" + parts.join("&") : ""}`;
      },
      providesTags: ["Groups"],
    }),
    createGroup: builder.mutation<any, any>({
      query: (body) => ({ url: "/groups", method: "POST", body }),
      invalidatesTags: ["Groups"],
    }),
    getGroupById: builder.query<any, string>({
      query: (id) => `/groups/${id}`,
      providesTags: (result, error, id) => [{ type: "Groups", id }],
    }),
    joinGroup: builder.mutation<any, string>({
      query: (id) => ({ url: `/groups/${id}/join`, method: "POST" }),
      invalidatesTags: (result, error, id) => ["Groups", { type: "Groups", id }],
    }),
    joinGroupByCode: builder.mutation<any, string>({
      query: (code) => ({ url: "/groups/join-by-code", method: "POST", body: { code } }),
      invalidatesTags: ["Groups"],
    }),
    leaveGroup: builder.mutation<any, string>({
      query: (id) => ({ url: `/groups/${id}/members/me`, method: "DELETE" }),
      invalidatesTags: ["Groups"],
    }),
    deleteGroup: builder.mutation<any, string>({
      query: (id) => ({ url: `/groups/${id}`, method: "DELETE" }),
      invalidatesTags: ["Groups"],
    }),
    getGroupMessages: builder.query<any, string>({
      query: (groupId) => `/groups/${groupId}/messages`,
      providesTags: (result, error, groupId) => [{ type: "Groups", id: `msg-${groupId}` }],
    }),
    sendGroupMessage: builder.mutation<any, { groupId: string; content: string; type?: string }>({
      query: ({ groupId, content, type = "text" }) => ({
        url: `/groups/${groupId}/messages`,
        method: "POST",
        body: { content, type },
      }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `msg-${groupId}` }],
    }),
    getGroupExpenses: builder.query<any, string>({
      query: (groupId) => `/groups/${groupId}/expenses`,
      providesTags: (result, error, groupId) => [{ type: "Groups", id: `exp-${groupId}` }],
    }),
    addGroupExpense: builder.mutation<any, { groupId: string; title: string; amount: number; category?: string; splitWith?: string[] }>({
      query: ({ groupId, ...body }) => ({
        url: `/groups/${groupId}/expenses`,
        method: "POST",
        body,
      }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `exp-${groupId}` }],
    }),
    deleteGroupExpense: builder.mutation<any, { groupId: string; expenseId: string }>({
      query: ({ groupId, expenseId }) => ({
        url: `/groups/${groupId}/expenses/${expenseId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `exp-${groupId}` }],
    }),
    updateGroup: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/groups/${id}`, method: "PUT", body }),
      invalidatesTags: (result, error, { id }) => ["Groups", { type: "Groups", id }],
    }),
    // ── Group member management ──────────────────────────────────────────────
    approveMember: builder.mutation<any, { groupId: string; userId: string }>({
      query: ({ groupId, userId }) => ({ url: `/groups/${groupId}/members/${userId}/approve`, method: "POST" }),
      invalidatesTags: (result, error, { groupId }) => ["Groups", { type: "Groups", id: groupId }],
    }),
    rejectMember: builder.mutation<any, { groupId: string; userId: string }>({
      query: ({ groupId, userId }) => ({ url: `/groups/${groupId}/members/${userId}/reject`, method: "POST" }),
      invalidatesTags: (result, error, { groupId }) => ["Groups", { type: "Groups", id: groupId }],
    }),
    removeGroupMember: builder.mutation<any, { groupId: string; userId: string }>({
      query: ({ groupId, userId }) => ({ url: `/groups/${groupId}/members/${userId}`, method: "DELETE" }),
      invalidatesTags: (result, error, { groupId }) => ["Groups", { type: "Groups", id: groupId }],
    }),
    updateMemberRole: builder.mutation<any, { groupId: string; userId: string; role: string }>({
      query: ({ groupId, userId, role }) => ({ url: `/groups/${groupId}/members/${userId}/role`, method: "PUT", body: { role } }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: groupId }],
    }),
    // ── Group photos ─────────────────────────────────────────────────────────
    getGroupPhotos: builder.query<any, string>({
      query: (groupId) => `/groups/${groupId}/photos`,
      providesTags: (result, error, groupId) => [{ type: "Groups", id: `ph-${groupId}` }],
    }),
    addGroupPhoto: builder.mutation<any, { groupId: string; url?: string; emoji?: string; caption?: string }>({
      query: ({ groupId, ...body }) => ({ url: `/groups/${groupId}/photos`, method: "POST", body }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `ph-${groupId}` }],
    }),
    deleteGroupPhoto: builder.mutation<any, { groupId: string; photoId: string }>({
      query: ({ groupId, photoId }) => ({ url: `/groups/${groupId}/photos/${photoId}`, method: "DELETE" }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `ph-${groupId}` }],
    }),
    likeGroupPhoto: builder.mutation<any, { groupId: string; photoId: string }>({
      query: ({ groupId, photoId }) => ({ url: `/groups/${groupId}/photos/${photoId}/like`, method: "POST" }),
      invalidatesTags: (result, error, { groupId }) => [{ type: "Groups", id: `ph-${groupId}` }],
    }),

    // ── Availability Calendar ────────────────────────────────────────────
    getAvailability: builder.query<any, { listingId: string; month?: string }>({
      query: ({ listingId, month }) =>
        `/businesses/listings/${listingId}/availability${month ? `?month=${month}` : ""}`,
      providesTags: (result, error, { listingId }) => [{ type: "Availability", id: listingId }],
    }),
    getPublicAvailability: builder.query<any, { listingId: string; month?: string }>({
      query: ({ listingId, month }) =>
        `/explore/listings/${listingId}/availability${month ? `?month=${month}` : ""}`,
    }),
    bulkSetAvailability: builder.mutation<any, { listingId: string; slots: Array<{ date: string; status: string; priceOverride?: number; note?: string }> }>({
      query: ({ listingId, slots }) => ({
        url: `/businesses/listings/${listingId}/availability`,
        method: "PUT",
        body: { slots },
      }),
      invalidatesTags: (result, error, { listingId }) => [{ type: "Availability", id: listingId }],
    }),
    deleteAvailabilitySlot: builder.mutation<any, { listingId: string; date: string }>({
      query: ({ listingId, date }) => ({
        url: `/businesses/listings/${listingId}/availability/${date}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { listingId }) => [{ type: "Availability", id: listingId }],
    }),

    // ── KYC Documents ────────────────────────────────────────────────────
    getMyKYC: builder.query<any, void>({
      query: () => "/businesses/kyc",
      providesTags: ["KYC"],
    }),
    submitKYC: builder.mutation<any, { docType: string; fileUrl: string }>({
      query: (body) => ({ url: "/businesses/kyc", method: "POST", body }),
      invalidatesTags: ["KYC"],
    }),

    // ── Social Login ──────────────────────────────────────────────────────
    googleSignIn: builder.mutation<any, { idToken: string; type: string; deviceId?: string }>({
      query: (body) => ({ url: "/auth/google", method: "POST", body }),
    }),
    appleSignIn: builder.mutation<any, { identityToken: string; type: string; deviceId?: string; name?: string }>({
      query: (body) => ({ url: "/auth/apple", method: "POST", body }),
    }),

    // ── Personal — pay for booking ────────────────────────────────────────
    payForBooking: builder.mutation<any, { id: string; amount: number; paymentMethod?: string; transactionId?: string }>({
      query: ({ id, ...body }) => ({ url: `/bookings/${id}/payment`, method: "POST", body }),
      invalidatesTags: ["Bookings"],
    }),

    // ── Public reviews ────────────────────────────────────────────────────
    getReviews: builder.query<any, { listingId: string }>({
      query: ({ listingId }) => `/reviews?listingId=${listingId}`,
      providesTags: ["Reviews"],
    }),
    createReview: builder.mutation<any, { listingId: string; bookingId: string; rating: number; comment?: string }>({
      query: (body) => ({ url: "/reviews", method: "POST", body }),
      invalidatesTags: ["Reviews"],
    }),

    // ── Personal — wishlist ───────────────────────────────────────────────
    getWishlist: builder.query<any, { kind?: string } | void>({
      query: (params) => `/wishlist${(params as any)?.kind ? `?kind=${(params as any).kind}` : ""}`,
      providesTags: ["Wishlist"],
    }),
    addWishlistItem: builder.mutation<any, any>({
      query: (body) => ({ url: "/wishlist", method: "POST", body }),
      invalidatesTags: ["Wishlist"],
    }),
    removeWishlistItem: builder.mutation<any, string>({
      query: (id) => ({ url: `/wishlist/${id}`, method: "DELETE" }),
      invalidatesTags: ["Wishlist"],
    }),

    // ── Personal — travel diary ───────────────────────────────────────────
    getDiaryEntries: builder.query<any, void>({
      query: () => "/diary",
      providesTags: ["Diary"],
    }),
    getDiaryFeed: builder.query<any, void>({
      query: () => "/diary/feed",
      providesTags: ["Diary"],
    }),
    getDiaryEntryById: builder.query<any, string>({
      query: (id) => `/diary/${id}`,
      providesTags: (result, error, id) => [{ type: "Diary", id }],
    }),
    createDiaryEntry: builder.mutation<any, any>({
      query: (body) => ({ url: "/diary", method: "POST", body }),
      invalidatesTags: ["Diary"],
    }),
    updateDiaryEntry: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/diary/${id}`, method: "PUT", body }),
      invalidatesTags: (result, error, { id }) => ["Diary", { type: "Diary", id }],
    }),
    likeDiaryEntry: builder.mutation<any, string>({
      query: (id) => ({ url: `/diary/${id}/like`, method: "POST" }),
      invalidatesTags: (result, error, id) => [{ type: "Diary", id }, "Diary"],
    }),
    deleteDiaryEntry: builder.mutation<any, string>({
      query: (id) => ({ url: `/diary/${id}`, method: "DELETE" }),
      invalidatesTags: ["Diary"],
    }),

    // ── Personal — photo gallery & trips ──────────────────────────────────
    getUserPhotos: builder.query<any, void>({
      query: () => "/photos",
      providesTags: ["UserPhotos"],
    }),
    addUserPhoto: builder.mutation<any, any>({
      query: (body) => ({ url: "/photos", method: "POST", body }),
      invalidatesTags: ["UserPhotos"],
    }),
    updateUserPhoto: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/photos/${id}`, method: "PUT", body }),
      invalidatesTags: ["UserPhotos"],
    }),
    deleteUserPhoto: builder.mutation<any, string>({
      query: (id) => ({ url: `/photos/${id}`, method: "DELETE" }),
      invalidatesTags: ["UserPhotos"],
    }),
    createPhotoTrip: builder.mutation<any, any>({
      query: (body) => ({ url: "/photos/trips", method: "POST", body }),
      invalidatesTags: ["UserPhotos"],
    }),

    // ── Personal — saved itineraries ──────────────────────────────────────
    getItineraries: builder.query<any, { status?: string } | void>({
      query: (params) => `/itineraries${(params as any)?.status ? `?status=${(params as any).status}` : ""}`,
      providesTags: ["Itineraries"],
    }),
    getItineraryById: builder.query<any, string>({
      query: (id) => `/itineraries/${id}`,
      providesTags: (result, error, id) => [{ type: "Itineraries", id }],
    }),
    createItinerary: builder.mutation<any, any>({
      query: (body) => ({ url: "/itineraries", method: "POST", body }),
      invalidatesTags: ["Itineraries"],
    }),
    updateItinerary: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/itineraries/${id}`, method: "PUT", body }),
      invalidatesTags: (result, error, { id }) => ["Itineraries", { type: "Itineraries", id }],
    }),
    deleteItinerary: builder.mutation<any, string>({
      query: (id) => ({ url: `/itineraries/${id}`, method: "DELETE" }),
      invalidatesTags: ["Itineraries"],
    }),

    // ── Safety, referrals, premium, subscription ──────────────────────────
    createSafetyReport: builder.mutation<any, { targetType: string; targetName?: string; reason: string; details?: string }>({
      query: (body) => ({ url: "/safety/reports", method: "POST", body }),
    }),
    getReferrals: builder.query<any, void>({
      query: () => "/referrals",
      providesTags: ["Referrals"],
    }),
    addReferral: builder.mutation<any, { name?: string }>({
      query: (body) => ({ url: "/referrals", method: "POST", body }),
      invalidatesTags: ["Referrals"],
    }),
    getPremium: builder.query<any, void>({
      query: () => "/premium",
      providesTags: ["Premium"],
    }),
    purchasePremiumPack: builder.mutation<any, { packId: string }>({
      query: (body) => ({ url: "/premium/purchase", method: "POST", body }),
      invalidatesTags: ["Premium"],
    }),
    getSubscription: builder.query<any, void>({
      query: () => "/subscription",
      providesTags: ["Subscription"],
    }),
    updateSubscription: builder.mutation<any, { plan: string; price?: string }>({
      query: (body) => ({ url: "/subscription", method: "PUT", body }),
      invalidatesTags: ["Subscription"],
    }),

    // ── Business — dashboard photos ───────────────────────────────────────
    getBusinessPhotos: builder.query<any, { category?: string } | void>({
      query: (params) => `/businesses/photos${(params as any)?.category ? `?category=${(params as any).category}` : ""}`,
      providesTags: ["BizPhotos"],
    }),
    addBusinessPhoto: builder.mutation<any, any>({
      query: (body) => ({ url: "/businesses/photos", method: "POST", body }),
      invalidatesTags: ["BizPhotos"],
    }),
    deleteBusinessPhoto: builder.mutation<any, string>({
      query: (id) => ({ url: `/businesses/photos/${id}`, method: "DELETE" }),
      invalidatesTags: ["BizPhotos"],
    }),

    // ── Business — verification documents ─────────────────────────────────
    getBusinessDocuments: builder.query<any, void>({
      query: () => "/businesses/documents",
      providesTags: ["Documents"],
    }),
    uploadBusinessDocument: builder.mutation<any, any>({
      query: (body) => ({ url: "/businesses/documents", method: "POST", body }),
      invalidatesTags: ["Documents"],
    }),

    // ── Business — quick-reply templates ──────────────────────────────────
    getTemplates: builder.query<any, void>({
      query: () => "/businesses/templates",
      providesTags: ["Templates"],
    }),
    createTemplate: builder.mutation<any, { title: string; body: string }>({
      query: (body) => ({ url: "/businesses/templates", method: "POST", body }),
      invalidatesTags: ["Templates"],
    }),
    updateTemplate: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({ url: `/businesses/templates/${id}`, method: "PUT", body }),
      invalidatesTags: ["Templates"],
    }),
    deleteTemplate: builder.mutation<any, string>({
      query: (id) => ({ url: `/businesses/templates/${id}`, method: "DELETE" }),
      invalidatesTags: ["Templates"],
    }),

    // ── Business — payouts ────────────────────────────────────────────────
    getPayouts: builder.query<any, void>({
      query: () => "/businesses/payouts",
      providesTags: ["Payouts"],
    }),
    requestPayout: builder.mutation<any, { amount?: number } | void>({
      query: (body) => ({ url: "/businesses/payouts", method: "POST", body: body ?? {} }),
      invalidatesTags: ["Payouts", "Analytics"],
    }),
  }),
});

export const {
  useGetAIChatHistoryQuery,
  useSendToMangoMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetMyBookingsQuery,
  useCreateBookingMutation,
  useCancelMyBookingMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetChatThreadsQuery,
  useGetMessagesQuery,
  useSendMessageMutation,
  // Direct (p2p) messages
  useGetDirectThreadsQuery,
  useGetDirectMessagesQuery,
  useSendDirectMessageMutation,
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
  useSetListingImagesMutation,
  useAppendListingImageMutation,
  useRemoveListingImageMutation,
  // Groups
  useGetGroupsQuery,
  useCreateGroupMutation,
  useGetGroupByIdQuery,
  useJoinGroupMutation,
  useJoinGroupByCodeMutation,
  useLeaveGroupMutation,
  useDeleteGroupMutation,
  useGetGroupMessagesQuery,
  useSendGroupMessageMutation,
  useGetGroupExpensesQuery,
  useAddGroupExpenseMutation,
  useDeleteGroupExpenseMutation,
  useUpdateGroupMutation,
  useApproveMemberMutation,
  useRejectMemberMutation,
  useRemoveGroupMemberMutation,
  useUpdateMemberRoleMutation,
  useGetGroupPhotosQuery,
  useAddGroupPhotoMutation,
  useDeleteGroupPhotoMutation,
  useLikeGroupPhotoMutation,
  // Availability
  useGetAvailabilityQuery,
  useGetPublicAvailabilityQuery,
  useBulkSetAvailabilityMutation,
  useDeleteAvailabilitySlotMutation,
  // KYC
  useGetMyKYCQuery,
  useSubmitKYCMutation,
  // Social Login
  useGoogleSignInMutation,
  useAppleSignInMutation,
  // Extra personal
  usePayForBookingMutation,
  useGetReviewsQuery,
  useCreateReviewMutation,
  // Wishlist / diary / photos / itineraries
  useGetWishlistQuery,
  useAddWishlistItemMutation,
  useRemoveWishlistItemMutation,
  useGetDiaryEntriesQuery,
  useGetDiaryFeedQuery,
  useGetDiaryEntryByIdQuery,
  useLikeDiaryEntryMutation,
  useCreateDiaryEntryMutation,
  useUpdateDiaryEntryMutation,
  useDeleteDiaryEntryMutation,
  useGetUserPhotosQuery,
  useAddUserPhotoMutation,
  useUpdateUserPhotoMutation,
  useDeleteUserPhotoMutation,
  useCreatePhotoTripMutation,
  useGetItinerariesQuery,
  useGetItineraryByIdQuery,
  useCreateItineraryMutation,
  useUpdateItineraryMutation,
  useDeleteItineraryMutation,
  // Safety / referrals / premium / subscription
  useCreateSafetyReportMutation,
  useGetReferralsQuery,
  useAddReferralMutation,
  useGetPremiumQuery,
  usePurchasePremiumPackMutation,
  useGetSubscriptionQuery,
  useUpdateSubscriptionMutation,
  // Business dashboard extras
  useGetBusinessPhotosQuery,
  useAddBusinessPhotoMutation,
  useDeleteBusinessPhotoMutation,
  useGetBusinessDocumentsQuery,
  useUploadBusinessDocumentMutation,
  useGetTemplatesQuery,
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useDeleteTemplateMutation,
  useGetPayoutsQuery,
  useRequestPayoutMutation,
} = apiSlice;
