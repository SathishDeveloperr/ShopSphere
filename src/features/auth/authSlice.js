import { createSlice } from '@reduxjs/toolkit'

const STORAGE_KEY = 'shopsphere.auth'

const readStoredAuth = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.accessToken) return null
    return parsed
  } catch {
    return null
  }
}

const persist = (state) => {
  try {
    if (state.accessToken) {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
          user: state.user,
          expiresAt: state.expiresAt,
        }),
      )
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    /* storage unavailable - ignore */
  }
}

const stored = readStoredAuth()

const initialState = {
  accessToken: stored?.accessToken || null,
  refreshToken: stored?.refreshToken || null,
  expiresAt: stored?.expiresAt || null,
  user: stored?.user || null,
  /** Holds the in-progress registration / reset so the OTP screen can survive a refresh. */
  pendingVerification: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    credentialsUpdated: (state, action) => {
      const { accessToken, refreshToken, expiresAt, user } = action.payload || {}
      state.accessToken = accessToken || null
      state.refreshToken = refreshToken || null
      state.expiresAt = expiresAt || null
      if (user) state.user = user
      state.pendingVerification = null
      persist(state)
    },
    userUpdated: (state, action) => {
      state.user = action.payload
      persist(state)
    },
    verificationRequested: (state, action) => {
      state.pendingVerification = action.payload
    },
    verificationCleared: (state) => {
      state.pendingVerification = null
    },
    loggedOut: (state) => {
      state.accessToken = null
      state.refreshToken = null
      state.expiresAt = null
      state.user = null
      state.pendingVerification = null
      persist(state)
    },
  },
})

export const { credentialsUpdated, userUpdated, verificationRequested, verificationCleared, loggedOut } =
  authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => Boolean(state.auth.accessToken)
export const selectIsAdmin = (state) => state.auth.user?.role === 'Admin'
export const selectPendingVerification = (state) => state.auth.pendingVerification
