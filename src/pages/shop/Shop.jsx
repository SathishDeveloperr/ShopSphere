import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  Divider,
  Drawer,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Radio,
  RadioGroup,
  Rating,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography,
  alpha,
  useMediaQuery,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'

import ProductCard from '../../components/product/ProductCard'
import EmptyState from '../../components/common/EmptyState'
import { ProductGridSkeleton } from '../../components/common/Loader'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, SORT_OPTIONS } from '../../utils/format'
import { useGetProductFacetsQuery, useGetProductsQuery } from '../../features/api/catalogApi'
import { useGetWishlistQuery } from '../../features/api/shopApi'

const PAGE_SIZE = 12
const DEFAULT_MIN = 0
const DEFAULT_MAX = 100000

const RATING_OPTIONS = [
  { value: '0', label: 'All ratings' },
  { value: '4', label: '4 stars & up' },
  { value: '3', label: '3 stars & up' },
]

export default function Shop() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'))
  const { isAuthenticated } = useAuth()

  const [searchParams, setSearchParams] = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const search = searchParams.get('search') || ''
  const categorySlug = searchParams.get('categorySlug') || ''
  const brandParam = searchParams.get('brand') || ''
  const minPriceParam = searchParams.get('minPrice')
  const maxPriceParam = searchParams.get('maxPrice')
  const minRating = searchParams.get('minRating') || '0'
  const inStockOnly = searchParams.get('inStockOnly') === 'true'
  const sortBy = searchParams.get('sortBy') || 'newest'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const selectedBrands = useMemo(
    () => brandParam.split(',').map((b) => b.trim()).filter(Boolean),
    [brandParam],
  )

  const { data: facets, isLoading: facetsLoading } = useGetProductFacetsQuery()
  const { data: wishlist } = useGetWishlistQuery(undefined, { skip: !isAuthenticated })
  const wishlistIds = (wishlist || []).map((p) => p.id)

  const facetBrands = useMemo(() => (facets?.brands || []).filter(Boolean), [facets])
  const facetCategories = useMemo(() => facets?.categories || [], [facets])

  const bounds = useMemo(() => {
    const lo = Number.isFinite(Number(facets?.minPrice)) ? Math.floor(Number(facets.minPrice)) : DEFAULT_MIN
    const hi = Number.isFinite(Number(facets?.maxPrice)) ? Math.ceil(Number(facets.maxPrice)) : DEFAULT_MAX
    return hi > lo ? [lo, hi] : [DEFAULT_MIN, DEFAULT_MAX]
  }, [facets])

  /* ------------------------------------------------------- param mutation */
  const updateParams = useCallback(
    (patch) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          Object.entries(patch).forEach(([key, value]) => {
            if (value === undefined || value === null || value === '' || value === false) {
              next.delete(key)
            } else {
              next.set(key, String(value))
            }
          })
          if (!Object.prototype.hasOwnProperty.call(patch, 'page')) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const clearAll = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true })
  }, [setSearchParams])

  /* --------------------------------------------------------- search input */
  const [searchText, setSearchText] = useState(search)

  useEffect(() => {
    setSearchText(search)
  }, [search])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText.trim() !== search) updateParams({ search: searchText.trim() })
    }, 450)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText])

  /* ---------------------------------------------------------- price range */
  const priceValue = useMemo(() => {
    const lo = minPriceParam !== null && minPriceParam !== '' ? Number(minPriceParam) : bounds[0]
    const hi = maxPriceParam !== null && maxPriceParam !== '' ? Number(maxPriceParam) : bounds[1]
    return [
      Number.isFinite(lo) ? Math.max(bounds[0], lo) : bounds[0],
      Number.isFinite(hi) ? Math.min(bounds[1], hi) : bounds[1],
    ]
  }, [minPriceParam, maxPriceParam, bounds])

  const [priceDraft, setPriceDraft] = useState(priceValue)

  useEffect(() => {
    setPriceDraft(priceValue)
  }, [priceValue[0], priceValue[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  const commitPrice = (_event, value) => {
    if (!Array.isArray(value)) return
    updateParams({
      minPrice: value[0] > bounds[0] ? value[0] : '',
      maxPrice: value[1] < bounds[1] ? value[1] : '',
    })
  }

  /* ------------------------------------------------------------ the query */
  const queryArgs = useMemo(() => {
    const args = { page, pageSize: PAGE_SIZE, sortBy }
    if (search) args.search = search
    if (categorySlug) args.categorySlug = categorySlug
    if (selectedBrands.length) args.brand = selectedBrands.join(',')
    if (minPriceParam) args.minPrice = Number(minPriceParam)
    if (maxPriceParam) args.maxPrice = Number(maxPriceParam)
    if (minRating && minRating !== '0') args.minRating = Number(minRating)
    if (inStockOnly) args.inStockOnly = true
    return args
  }, [
    page,
    sortBy,
    search,
    categorySlug,
    selectedBrands,
    minPriceParam,
    maxPriceParam,
    minRating,
    inStockOnly,
  ])

  const { data, isLoading, isFetching, isError, refetch } = useGetProductsQuery(queryArgs)

  const products = data?.items || []
  const totalCount = data?.totalCount || 0
  const totalPages = data?.totalPages || 0
  const currentPage = data?.page || page

  /* ------------------------------------------------------------ toggles */
  const toggleBrand = (brand) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand]
    updateParams({ brand: next.join(',') })
  }

  const activeCategory = facetCategories.find(
    (c) => (c.slug || c.categorySlug) === categorySlug,
  )

  const activeChips = useMemo(() => {
    const chips = []
    if (search) chips.push({ key: 'search', label: `“${search}”`, onDelete: () => updateParams({ search: '' }) })
    if (categorySlug)
      chips.push({
        key: 'category',
        label: activeCategory?.name || categorySlug,
        onDelete: () => updateParams({ categorySlug: '' }),
      })
    selectedBrands.forEach((brand) =>
      chips.push({ key: `brand-${brand}`, label: brand, onDelete: () => toggleBrand(brand) }),
    )
    if (minPriceParam || maxPriceParam)
      chips.push({
        key: 'price',
        label: `${formatCurrency(priceValue[0])} – ${formatCurrency(priceValue[1])}`,
        onDelete: () => updateParams({ minPrice: '', maxPrice: '' }),
      })
    if (minRating !== '0')
      chips.push({
        key: 'rating',
        label: `${minRating}★ & up`,
        onDelete: () => updateParams({ minRating: '' }),
      })
    if (inStockOnly)
      chips.push({
        key: 'stock',
        label: 'In stock only',
        onDelete: () => updateParams({ inStockOnly: '' }),
      })
    return chips
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    search,
    categorySlug,
    selectedBrands,
    minPriceParam,
    maxPriceParam,
    minRating,
    inStockOnly,
    activeCategory,
    priceValue,
  ])

  /* ------------------------------------------------------------- sidebar */
  const filterPanel = (
    <Stack spacing={3} sx={{ p: { xs: 2.5, md: 0 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1" fontWeight={800}>
          Filters
        </Typography>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <Button
            size="small"
            startIcon={<ReplayRoundedIcon />}
            onClick={() => {
              clearAll()
              setDrawerOpen(false)
            }}
            disabled={activeChips.length === 0}
          >
            Clear all
          </Button>
          {!isDesktop && (
            <IconButton size="small" onClick={() => setDrawerOpen(false)} aria-label="Close filters">
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </Stack>

      <Divider />

      {/* categories */}
      <Box>
        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
          Category
        </Typography>
        {facetsLoading ? (
          <Typography variant="caption" color="text.secondary">
            Loading categories…
          </Typography>
        ) : facetCategories.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            No categories available.
          </Typography>
        ) : (
          <RadioGroup
            value={categorySlug}
            onChange={(event) => updateParams({ categorySlug: event.target.value })}
          >
            <FormControlLabel
              value=""
              control={<Radio size="small" />}
              label={<Typography variant="body2">All categories</Typography>}
            />
            {facetCategories.map((category) => {
              const slug = category.slug || category.categorySlug || ''
              const count = category.productCount ?? category.count
              return (
                <FormControlLabel
                  key={category.id || slug || category.name}
                  value={slug}
                  control={<Radio size="small" />}
                  label={
                    <Typography variant="body2">
                      {category.name}
                      {count !== undefined && count !== null && (
                        <Typography component="span" variant="caption" color="text.secondary">
                          {` (${count})`}
                        </Typography>
                      )}
                    </Typography>
                  }
                />
              )
            })}
          </RadioGroup>
        )}
      </Box>

      <Divider />

      {/* brands */}
      <Box>
        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
          Brand
        </Typography>
        {facetBrands.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            {facetsLoading ? 'Loading brands…' : 'No brands available.'}
          </Typography>
        ) : (
          <FormGroup sx={{ maxHeight: 220, overflowY: 'auto', pr: 1 }}>
            {facetBrands.map((brand) => (
              <FormControlLabel
                key={brand}
                control={
                  <Checkbox
                    size="small"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                  />
                }
                label={<Typography variant="body2">{brand}</Typography>}
              />
            ))}
          </FormGroup>
        )}
      </Box>

      <Divider />

      {/* price */}
      <Box>
        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
          Price range
        </Typography>
        <Box sx={{ px: 1 }}>
          <Slider
            value={priceDraft}
            min={bounds[0]}
            max={bounds[1]}
            step={Math.max(1, Math.round((bounds[1] - bounds[0]) / 100))}
            onChange={(_event, value) => setPriceDraft(value)}
            onChangeCommitted={commitPrice}
            valueLabelDisplay="auto"
            valueLabelFormat={(value) => formatCurrency(value)}
            disableSwap
            getAriaLabel={() => 'Price range'}
          />
        </Box>
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="caption" color="text.secondary">
            {formatCurrency(priceDraft[0])}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatCurrency(priceDraft[1])}
          </Typography>
        </Stack>
      </Box>

      <Divider />

      {/* rating */}
      <Box>
        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
          Customer rating
        </Typography>
        <RadioGroup
          value={minRating}
          onChange={(event) => updateParams({ minRating: event.target.value === '0' ? '' : event.target.value })}
        >
          {RATING_OPTIONS.map((option) => (
            <FormControlLabel
              key={option.value}
              value={option.value}
              control={<Radio size="small" />}
              label={
                option.value === '0' ? (
                  <Typography variant="body2">{option.label}</Typography>
                ) : (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Rating value={Number(option.value)} max={5} readOnly size="small" />
                    <Typography variant="body2">& up</Typography>
                  </Stack>
                )
              }
            />
          ))}
        </RadioGroup>
      </Box>

      <Divider />

      {/* stock */}
      <FormControlLabel
        control={
          <Switch
            size="small"
            checked={inStockOnly}
            onChange={(event) => updateParams({ inStockOnly: event.target.checked ? 'true' : '' })}
          />
        }
        label={<Typography variant="body2">In stock only</Typography>}
      />
    </Stack>
  )

  /* --------------------------------------------------------------- render */
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack spacing={0.5} sx={{ mb: 3 }}>
        <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '.14em' }}>
          Catalogue
        </Typography>
        <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.6rem', md: '2.1rem' } }}>
          {activeCategory?.name || 'All products'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Filter, sort and find exactly what you came for.
        </Typography>
      </Stack>

      <Grid container spacing={3}>
        {/* sidebar */}
        {isDesktop && (
          <Grid item md={3}>
            <Card sx={{ p: 2.5, position: 'sticky', top: 88 }}>{filterPanel}</Card>
          </Grid>
        )}

        <Grid item xs={12} md={9}>
          {/* top bar */}
          <Card sx={{ p: 2, mb: 2.5 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              <TextField
                fullWidth
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search products…"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: searchText ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setSearchText('')} aria-label="Clear search">
                        <CloseRoundedIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
              />

              {!isDesktop && (
                <Button
                  variant="outlined"
                  startIcon={<FilterListRoundedIcon />}
                  onClick={() => setDrawerOpen(true)}
                  sx={{ flexShrink: 0 }}
                >
                  Filters
                  {activeChips.length > 0 ? ` (${activeChips.length})` : ''}
                </Button>
              )}

              <TextField
                select
                label="Sort by"
                value={sortBy}
                onChange={(event) => updateParams({ sortBy: event.target.value })}
                sx={{ minWidth: 190, flexShrink: 0 }}
              >
                {SORT_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mt: activeChips.length ? 1.75 : 1.25 }}
            >
              <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
                {isLoading || isFetching
                  ? 'Loading results…'
                  : `${totalCount} product${totalCount === 1 ? '' : 's'} found`}
              </Typography>

              {activeChips.map((chip) => (
                <Chip
                  key={chip.key}
                  label={chip.label}
                  size="small"
                  onDelete={chip.onDelete}
                  sx={{
                    bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
                    color: 'primary.main',
                  }}
                />
              ))}

              {activeChips.length > 1 && (
                <Button size="small" onClick={clearAll} sx={{ ml: 'auto' }}>
                  Clear all
                </Button>
              )}
            </Stack>
          </Card>

          {/* results */}
          {isLoading ? (
            <ProductGridSkeleton count={PAGE_SIZE} />
          ) : isError ? (
            <EmptyState
              icon={<SearchOffRoundedIcon />}
              title="We couldn't load the catalogue"
              description="Something went wrong while fetching products. Please try again."
              actionLabel="Retry"
              onAction={refetch}
            />
          ) : products.length === 0 ? (
            <EmptyState
              icon={<SearchOffRoundedIcon />}
              title="No products match your filters"
              description="Try widening the price range, removing a brand, or clearing your filters."
              actionLabel="Clear all filters"
              onAction={clearAll}
            />
          ) : (
            <Box
              component={motion.div}
              initial={{ opacity: 0 }}
              animate={{ opacity: isFetching ? 0.55 : 1 }}
              transition={{ duration: 0.25 }}
            >
              <Grid container spacing={2.5}>
                {products.map((product, index) => (
                  <Grid item xs={6} sm={6} md={4} lg={3} key={product.id}>
                    <ProductCard product={product} wishlistIds={wishlistIds} index={index} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {totalPages > 1 && (
            <Stack alignItems="center" sx={{ mt: 5 }}>
              <Pagination
                count={totalPages}
                page={Math.min(currentPage, totalPages)}
                onChange={(_event, value) => {
                  updateParams({ page: value > 1 ? value : '' })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                color="primary"
                shape="rounded"
                siblingCount={0}
                boundaryCount={1}
              />
            </Stack>
          )}
        </Grid>
      </Grid>

      {/* mobile filter drawer */}
      <Drawer
        anchor="left"
        open={!isDesktop && drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '86vw', sm: 360 } } }}
      >
        {filterPanel}
        <Box sx={{ p: 2.5, pt: 0 }}>
          <Button fullWidth variant="contained" onClick={() => setDrawerOpen(false)}>
            Show {totalCount} result{totalCount === 1 ? '' : 's'}
          </Button>
        </Box>
      </Drawer>
    </Container>
  )
}
