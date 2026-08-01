import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  InputAdornment,
  MenuItem,
  Rating,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'
import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'

import SectionHeading from '../../components/common/SectionHeading'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { useNotify } from '../../hooks/useNotify'
import {
  useDeleteProductMutation,
  useGetCategoriesQuery,
  useGetProductsQuery,
} from '../../features/api/catalogApi'
import {
  SORT_OPTIONS,
  formatCurrency,
  handleImageError,
  truncate,
} from '../../utils/format'

const PAGE_SIZE = 10

const stockChip = (stock) => {
  const value = Number(stock || 0)
  if (value <= 5) return { color: 'error', label: value <= 0 ? 'Out of stock' : `${value} left` }
  if (value <= 20) return { color: 'warning', label: `${value} left` }
  return { color: 'success', label: `${value} in stock` }
}

export default function AdminProducts() {
  const notify = useNotify()
  const navigate = useNavigate()

  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [target, setTarget] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const queryArgs = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      search: search || undefined,
      categoryId: categoryId || undefined,
      sortBy,
    }),
    [page, search, categoryId, sortBy],
  )

  const { data, isLoading, isFetching, isError } = useGetProductsQuery(queryArgs)
  const { data: categories } = useGetCategoriesQuery(true)
  const [deleteProduct, { isLoading: deleting }] = useDeleteProductMutation()

  const items = Array.isArray(data?.items) ? data.items : []
  const totalCount = Number(data?.totalCount || 0)
  const categoryList = Array.isArray(categories) ? categories : []
  const showSkeleton = isLoading || (isFetching && items.length === 0)

  const handleDelete = async () => {
    if (!target) return
    try {
      await deleteProduct(target.id).unwrap()
      notify.success(`“${truncate(target.name, 40)}” was deleted`)
      setTarget(null)
      if (items.length === 1 && page > 1) setPage((prev) => prev - 1)
    } catch (error) {
      notify.error(error)
    }
  }

  const resetFilters = () => {
    setSearchInput('')
    setCategoryId('')
    setSortBy('newest')
    setPage(1)
  }

  return (
    <Box>
      <SectionHeading
        eyebrow="Catalogue"
        title="Products"
        subtitle="Create, edit and retire the products your customers can buy."
      />

      <Card sx={{ p: { xs: 1.5, md: 2 }, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
          <TextField
            fullWidth
            placeholder="Search by name, brand or SKU…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: { md: 360 } }}
          />

          <TextField
            select
            label="Category"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value)
              setPage(1)
            }}
            sx={{ minWidth: { md: 190 } }}
          >
            <MenuItem value="">All categories</MenuItem>
            {categoryList.map((category) => (
              <MenuItem key={category.id} value={category.id}>
                {category.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Sort by"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value)
              setPage(1)
            }}
            sx={{ minWidth: { md: 190 } }}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <Box sx={{ flexGrow: 1 }} />

          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            component={RouterLink}
            to="/admin/products/new"
            sx={{ flexShrink: 0 }}
          >
            Add product
          </Button>
        </Stack>
      </Card>

      <Card>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Price</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Featured</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {showSkeleton &&
                Array.from({ length: PAGE_SIZE }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Skeleton variant="rounded" width={44} height={44} />
                        <Box sx={{ flexGrow: 1 }}>
                          <Skeleton width="70%" height={18} />
                          <Skeleton width="40%" height={14} />
                        </Box>
                      </Stack>
                    </TableCell>
                    {Array.from({ length: 7 }).map((__, cell) => (
                      <TableCell key={cell}>
                        <Skeleton height={18} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!showSkeleton &&
                items.map((product) => {
                  const chip = stockChip(product.stock)
                  return (
                    <TableRow key={product.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            component="img"
                            src={product.primaryImage}
                            alt={product.name}
                            loading="lazy"
                            onError={(event) => handleImageError(event, product.slug || product.name)}
                            sx={{
                              width: 44,
                              height: 44,
                              borderRadius: 2,
                              objectFit: 'cover',
                              flexShrink: 0,
                              bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                            }}
                          />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={700} noWrap sx={{ maxWidth: 260 }}>
                              {product.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {product.brand || 'No brand'}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {product.categoryName || '—'}
                        </Typography>
                      </TableCell>

                      <TableCell align="right">
                        <Stack spacing={0} alignItems="flex-end">
                          <Typography variant="body2" fontWeight={700}>
                            {formatCurrency(product.price)}
                          </Typography>
                          {Number(product.compareAtPrice || 0) > Number(product.price || 0) && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ textDecoration: 'line-through' }}
                            >
                              {formatCurrency(product.compareAtPrice)}
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Chip size="small" color={chip.color} label={chip.label} variant="outlined" />
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Rating
                            value={Number(product.ratingAverage) || 0}
                            precision={0.1}
                            size="small"
                            readOnly
                          />
                          <Typography variant="caption" color="text.secondary">
                            ({product.ratingCount || 0})
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Chip
                          size="small"
                          label={product.isActive ? 'Active' : 'Inactive'}
                          color={product.isActive ? 'success' : 'default'}
                        />
                      </TableCell>

                      <TableCell align="center">
                        <Tooltip title={product.isFeatured ? 'Featured product' : 'Not featured'}>
                          <Box component="span" sx={{ display: 'inline-flex' }}>
                            {product.isFeatured ? (
                              <StarRoundedIcon fontSize="small" sx={{ color: 'warning.main' }} />
                            ) : (
                              <StarBorderRoundedIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                            )}
                          </Box>
                        </Tooltip>
                      </TableCell>

                      <TableCell align="right">
                        <Stack direction="row" spacing={0.25} justifyContent="flex-end">
                          {product.slug && (
                            <Tooltip title="View on storefront">
                              <IconButton
                                size="small"
                                component={RouterLink}
                                to={`/product/${product.slug}`}
                              >
                                <OpenInNewRoundedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/admin/products/${product.id}/edit`)}
                            >
                              <EditRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton size="small" color="error" onClick={() => setTarget(product)}>
                              <DeleteOutlineRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )
                })}
            </TableBody>
          </Table>
        </TableContainer>

        {!showSkeleton && items.length === 0 && (
          <EmptyState
            icon={<Inventory2RoundedIcon />}
            title={isError ? 'Could not load products' : 'No products found'}
            description={
              isError
                ? 'The catalogue service did not respond. Please try again in a moment.'
                : search || categoryId
                  ? 'Nothing matches these filters. Try clearing the search or category.'
                  : 'Your catalogue is empty — add your first product to get started.'
            }
            actionLabel={search || categoryId ? 'Clear filters' : 'Add product'}
            onAction={
              search || categoryId ? resetFilters : () => navigate('/admin/products/new')
            }
          />
        )}

        {totalCount > 0 && (
          <TablePagination
            component="div"
            count={totalCount}
            page={Math.max(0, page - 1)}
            onPageChange={(event, newPage) => setPage(newPage + 1)}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            labelRowsPerPage="Per page"
          />
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete product?"
        description={
          target
            ? `“${truncate(target.name, 60)}” will be removed from the catalogue. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setTarget(null)}
      />
    </Box>
  )
}
