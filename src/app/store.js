import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'

import { api } from './apiClient'
import authReducer from '../features/auth/authSlice'
import uiReducer from '../features/ui/uiSlice'

// Endpoint definitions must be imported so they register themselves on the api slice.
import '../features/api/authApi'
import '../features/api/catalogApi'
import '../features/api/shopApi'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(api.middleware),
  devTools: import.meta.env.MODE !== 'production',
})

setupListeners(store.dispatch)
