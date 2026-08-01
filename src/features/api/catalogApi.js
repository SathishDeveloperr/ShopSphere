import { api } from '../../app/apiClient'

const unwrap = (response) => response?.data

const buildQuery = (params = {}) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return
    search.append(key, value)
  })
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

export const catalogApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // ------------------------------ categories ------------------------------
    getCategories: builder.query({
      query: (includeInactive = false) => `v1/categories${buildQuery({ includeInactive })}`,
      transformResponse: unwrap,
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation({
      query: (body) => ({ url: 'v1/categories', method: 'POST', body }),
      invalidatesTags: ['Categories', 'Products'],
    }),
    updateCategory: builder.mutation({
      query: ({ id, ...body }) => ({ url: `v1/categories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Categories', 'Products'],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `v1/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Categories', 'Products'],
    }),

    // ------------------------------- products -------------------------------
    getProducts: builder.query({
      query: (params) => `v1/products${buildQuery(params)}`,
      transformResponse: unwrap,
      providesTags: ['Products'],
    }),
    getProductFacets: builder.query({
      query: () => 'v1/products/facets',
      transformResponse: unwrap,
      providesTags: ['Products'],
    }),
    getFeaturedProducts: builder.query({
      query: (take = 8) => `v1/products/featured?take=${take}`,
      transformResponse: unwrap,
      providesTags: ['Products'],
    }),
    getBestSellers: builder.query({
      query: (take = 8) => `v1/products/best-sellers?take=${take}`,
      transformResponse: unwrap,
      providesTags: ['Products'],
    }),
    getProductBySlug: builder.query({
      query: (slug) => `v1/products/slug/${slug}`,
      transformResponse: unwrap,
      providesTags: (result, error, slug) => [{ type: 'Products', id: slug }],
    }),
    getProductById: builder.query({
      query: (id) => `v1/products/${id}`,
      transformResponse: unwrap,
      providesTags: (result, error, id) => [{ type: 'Products', id }],
    }),
    createProduct: builder.mutation({
      query: (body) => ({ url: 'v1/products', method: 'POST', body }),
      invalidatesTags: ['Products', 'Categories', 'Dashboard'],
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...body }) => ({ url: `v1/products/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Products', 'Categories', 'Dashboard'],
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `v1/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Products', 'Categories', 'Dashboard'],
    }),

    // -------------------------------- reviews -------------------------------
    getReviews: builder.query({
      query: (productId) => `v1/reviews/product/${productId}`,
      transformResponse: unwrap,
      providesTags: (result, error, productId) => [{ type: 'Reviews', id: productId }],
    }),
    getReviewSummary: builder.query({
      query: (productId) => `v1/reviews/product/${productId}/summary`,
      transformResponse: unwrap,
      providesTags: (result, error, productId) => [{ type: 'Reviews', id: `${productId}-summary` }],
    }),
    createReview: builder.mutation({
      query: (body) => ({ url: 'v1/reviews', method: 'POST', body }),
      invalidatesTags: (result, error, body) => [
        { type: 'Reviews', id: body.productId },
        { type: 'Reviews', id: `${body.productId}-summary` },
        'Products',
      ],
    }),
    deleteReview: builder.mutation({
      query: (id) => ({ url: `v1/reviews/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Reviews', 'Products'],
    }),
  }),
})

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetProductsQuery,
  useGetProductFacetsQuery,
  useGetFeaturedProductsQuery,
  useGetBestSellersQuery,
  useGetProductBySlugQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetReviewsQuery,
  useGetReviewSummaryQuery,
  useCreateReviewMutation,
  useDeleteReviewMutation,
} = catalogApi
