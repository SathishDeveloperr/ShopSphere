import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  cartDrawerOpen: false,
  mobileNavOpen: false,
  searchQuery: '',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setCartDrawer: (state, action) => {
      state.cartDrawerOpen = action.payload
    },
    toggleCartDrawer: (state) => {
      state.cartDrawerOpen = !state.cartDrawerOpen
    },
    setMobileNav: (state, action) => {
      state.mobileNavOpen = action.payload
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload
    },
  },
})

export const { setCartDrawer, toggleCartDrawer, setMobileNav, setSearchQuery } = uiSlice.actions
export default uiSlice.reducer
