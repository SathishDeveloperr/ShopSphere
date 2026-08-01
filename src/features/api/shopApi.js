import { api } from '../../app/apiClient'

const unwrap = (response) => response?.data

const buildQuery = (params = {}) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.append(key, value)
  })
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

export const shopApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // --------------------------------- cart ---------------------------------
    getCart: builder.query({
      query: () => 'v1/cart',
      transformResponse: unwrap,
      providesTags: ['Cart'],
    }),
    addToCart: builder.mutation({
      query: (body) => ({ url: 'v1/cart/items', method: 'POST', body }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: builder.mutation({
      query: (body) => ({ url: 'v1/cart/items', method: 'PUT', body }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart'],
    }),
    removeCartItem: builder.mutation({
      query: (productId) => ({ url: `v1/cart/items/${productId}`, method: 'DELETE' }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart'],
    }),
    clearCart: builder.mutation({
      query: () => ({ url: 'v1/cart', method: 'DELETE' }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart'],
    }),
    applyCoupon: builder.mutation({
      query: (code) => ({ url: 'v1/cart/coupon', method: 'POST', body: { code } }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart'],
    }),
    removeCoupon: builder.mutation({
      query: () => ({ url: 'v1/cart/coupon', method: 'DELETE' }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart'],
    }),

    // ------------------------------- wishlist -------------------------------
    getWishlist: builder.query({
      query: () => 'v1/wishlist',
      transformResponse: unwrap,
      providesTags: ['Wishlist'],
    }),
    toggleWishlist: builder.mutation({
      query: (productId) => ({ url: `v1/wishlist/${productId}`, method: 'POST' }),
      transformResponse: unwrap,
      invalidatesTags: ['Wishlist'],
    }),
    removeFromWishlist: builder.mutation({
      query: (productId) => ({ url: `v1/wishlist/${productId}`, method: 'DELETE' }),
      transformResponse: unwrap,
      invalidatesTags: ['Wishlist'],
    }),

    // -------------------------------- orders --------------------------------
    placeOrder: builder.mutation({
      query: (body) => ({ url: 'v1/orders', method: 'POST', body }),
      transformResponse: unwrap,
      invalidatesTags: ['Cart', 'Orders', 'Products', 'Dashboard'],
    }),
    getMyOrders: builder.query({
      query: (params) => `v1/orders/my${buildQuery(params)}`,
      transformResponse: unwrap,
      providesTags: ['Orders'],
    }),
    getAllOrders: builder.query({
      query: (params) => `v1/orders${buildQuery(params)}`,
      transformResponse: unwrap,
      providesTags: ['Orders'],
    }),
    getOrder: builder.query({
      query: (id) => `v1/orders/${id}`,
      transformResponse: unwrap,
      providesTags: (result, error, id) => [{ type: 'Orders', id }],
    }),
    cancelOrder: builder.mutation({
      query: (id) => ({ url: `v1/orders/${id}/cancel`, method: 'POST' }),
      transformResponse: unwrap,
      invalidatesTags: ['Orders', 'Dashboard'],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, status, note }) => ({
        url: `v1/orders/${id}/status`,
        method: 'PUT',
        body: { status, note },
      }),
      transformResponse: unwrap,
      invalidatesTags: ['Orders', 'Dashboard'],
    }),

    // -------------------------------- profile -------------------------------
    getProfile: builder.query({
      query: () => 'v1/users/profile',
      transformResponse: unwrap,
      providesTags: ['Profile'],
    }),
    updateProfile: builder.mutation({
      query: (body) => ({ url: 'v1/users/profile', method: 'PUT', body }),
      transformResponse: unwrap,
      invalidatesTags: ['Profile'],
    }),
    getAddresses: builder.query({
      query: () => 'v1/users/addresses',
      transformResponse: unwrap,
      providesTags: ['Profile'],
    }),
    addAddress: builder.mutation({
      query: (body) => ({ url: 'v1/users/addresses', method: 'POST', body }),
      transformResponse: unwrap,
      invalidatesTags: ['Profile'],
    }),
    updateAddress: builder.mutation({
      query: ({ id, ...body }) => ({ url: `v1/users/addresses/${id}`, method: 'PUT', body }),
      transformResponse: unwrap,
      invalidatesTags: ['Profile'],
    }),
    deleteAddress: builder.mutation({
      query: (id) => ({ url: `v1/users/addresses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Profile'],
    }),

    // ------------------------------ admin users -----------------------------
    getUsers: builder.query({
      query: (params) => `v1/users${buildQuery(params)}`,
      transformResponse: unwrap,
      providesTags: ['Users'],
    }),
    setUserStatus: builder.mutation({
      query: ({ id, isActive }) => ({ url: `v1/users/${id}/status`, method: 'PUT', body: { isActive } }),
      invalidatesTags: ['Users'],
    }),
    setUserRole: builder.mutation({
      query: ({ id, role }) => ({ url: `v1/users/${id}/role`, method: 'PUT', body: { role } }),
      invalidatesTags: ['Users'],
    }),

    // ------------------------------- dashboard ------------------------------
    getDashboardStats: builder.query({
      query: () => 'v1/dashboard/stats',
      transformResponse: unwrap,
      providesTags: ['Dashboard'],
    }),
  }),
})

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useApplyCouponMutation,
  useRemoveCouponMutation,
  useGetWishlistQuery,
  useToggleWishlistMutation,
  useRemoveFromWishlistMutation,
  usePlaceOrderMutation,
  useGetMyOrdersQuery,
  useGetAllOrdersQuery,
  useGetOrderQuery,
  useCancelOrderMutation,
  useUpdateOrderStatusMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useGetAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
  useGetUsersQuery,
  useSetUserStatusMutation,
  useSetUserRoleMutation,
  useGetDashboardStatsQuery,
} = shopApi
