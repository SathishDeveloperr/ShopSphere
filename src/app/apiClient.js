import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { Mutex } from './mutex'
import { credentialsUpdated, loggedOut } from '../features/auth/authSlice'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5080').replace(/\/$/, '')
export const API_V1 = `${API_BASE_URL}/api/v1`

const mutex = new Mutex()

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${API_BASE_URL}/api/`,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.accessToken
    if (token) headers.set('authorization', `Bearer ${token}`)
    return headers
  },
})

/**
 * Unwraps the API's { success, message, data } envelope and transparently refreshes
 * the access token once when the API answers 401.
 */
const baseQueryWithReauth = async (args, api, extraOptions) => {
  await mutex.waitForUnlock()

  let result = await rawBaseQuery(args, api, extraOptions)

  if (result.error?.status === 401) {
    const refreshToken = api.getState().auth?.refreshToken

    if (refreshToken && !mutex.isLocked()) {
      const release = await mutex.acquire()
      try {
        const refreshResult = await rawBaseQuery(
          {
            url: 'v1/auth/refresh-token',
            method: 'POST',
            body: { accessToken: api.getState().auth?.accessToken, refreshToken },
          },
          api,
          extraOptions,
        )

        const payload = refreshResult.data?.data
        if (payload?.accessToken) {
          api.dispatch(credentialsUpdated(payload))
          result = await rawBaseQuery(args, api, extraOptions)
        } else {
          api.dispatch(loggedOut())
        }
      } finally {
        release()
      }
    } else if (refreshToken) {
      await mutex.waitForUnlock()
      result = await rawBaseQuery(args, api, extraOptions)
    }
  }

  return result
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Cart', 'Wishlist', 'Orders', 'Products', 'Categories', 'Reviews', 'Users', 'Profile', 'Dashboard'],
  keepUnusedDataFor: 60,
  endpoints: () => ({}),
})

/** Pulls a readable message out of any RTK Query error shape. */
export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback
  const data = error.data
  if (typeof data === 'string') return data
  if (data?.errors?.length) return data.errors[0]
  if (data?.message) return data.message
  if (error.status === 'FETCH_ERROR') return 'Cannot reach the server. Is the API running?'
  if (error.error) return error.error
  return fallback
}
