import { api } from '../../app/apiClient'

const unwrap = (response) => response?.data

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (body) => ({ url: 'v1/auth/register', method: 'POST', body }),
      transformResponse: unwrap,
    }),
    verifyOtp: builder.mutation({
      query: (body) => ({ url: 'v1/auth/verify-otp', method: 'POST', body }),
      transformResponse: unwrap,
    }),
    resendOtp: builder.mutation({
      query: (body) => ({ url: 'v1/auth/resend-otp', method: 'POST', body }),
      transformResponse: unwrap,
    }),
    login: builder.mutation({
      query: (body) => ({ url: 'v1/auth/login', method: 'POST', body }),
      transformResponse: unwrap,
    }),
    logout: builder.mutation({
      query: (body) => ({ url: 'v1/auth/logout', method: 'POST', body }),
    }),
    forgotPassword: builder.mutation({
      query: (body) => ({ url: 'v1/auth/forgot-password', method: 'POST', body }),
      transformResponse: unwrap,
    }),
    resetPassword: builder.mutation({
      query: (body) => ({ url: 'v1/auth/reset-password', method: 'POST', body }),
    }),
    changePassword: builder.mutation({
      query: (body) => ({ url: 'v1/auth/change-password', method: 'POST', body }),
    }),
    me: builder.query({
      query: () => 'v1/auth/me',
      transformResponse: unwrap,
      providesTags: ['Profile'],
    }),
  }),
})

export const {
  useRegisterMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useLoginMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useMeQuery,
} = authApi
