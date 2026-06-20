import { apiSlice } from './apiSlice';

interface ILogin{
  deviceId:string,
  type:string,
  email:string,
  password:string,
}

interface IRegister{
  deviceId:string,
  type:string,
  name:string,
  email:string,
  password:string,
  phone:string
}

export const authApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<any, ILogin>({
      query: (credentials: ILogin) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<any, IRegister>({
      query: (userData: IRegister) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    logout: builder.mutation<void, {refreshToken: string}>({
      query: ({refreshToken}) => ({
        url: '/auth/logout',
        method: 'POST',
        body:{refreshToken}
      }),
    }),
    getCurrentUser: builder.query<any, void>({
      query: () => '/auth/me',
    }),
    refreshToken: builder.mutation<any, {refreshToken:string}>({
      query: ({refreshToken}) => ({
        url: '/auth/refresh',
        method: 'POST',
        body:{refreshToken}
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
  useRefreshTokenMutation,
} = authApiSlice;
