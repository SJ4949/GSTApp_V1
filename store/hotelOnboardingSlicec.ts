import { apiSlice } from "./apiSlice";

export const hotelOnboardingSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        createHotelListing: builder.mutation<any, any>({
            query: (data: any) => ({
                url: 'businesses/hotel-listings',
                method: 'POST',
                body: data,
            }),
        }),
        fetchHotelListings: builder.query<any, void>({
            query: () => ({
                url: 'businesses/hotel-listings',
                method: 'GET',
            }),
        }),
        fetchHotelListingById: builder.query<any, string>({
            query: (id: string) => ({
                url: `businesses/hotel-listings/${id}`,
                method: 'GET',
            }),
        }),
        createHotelOnboardingDraft: builder.mutation<any, any>({
            query: (data: any) => ({
                url: 'businesses/hotel-onboarding/drafts',
                method: 'POST',
                body: data,
            }),
        }),
        updateHotelOnboardingDraft: builder.mutation<any, any>({
            query: ({ id, data }: any) => ({
                url: `businesses/hotel-onboarding/drafts/${id}`,
                method: 'PUT',
                body: data,
            }),
        }),
        createHotelOnboarding: builder.mutation<any, { data: any, id: string }>({
            query: ({ data, id }: { data: any, id: string }) => ({
                url: `businesses/hotel-onboarding/drafts/${id}/submit`,
                method: 'POST',
                body: data,
            }),
        }),

    }),
});

export const {
    useCreateHotelListingMutation,
    useFetchHotelListingsQuery,
    useFetchHotelListingByIdQuery,
    useCreateHotelOnboardingDraftMutation,
    useUpdateHotelOnboardingDraftMutation,
    useCreateHotelOnboardingMutation
} = hotelOnboardingSlice;