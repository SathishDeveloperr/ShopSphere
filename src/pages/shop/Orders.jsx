import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert,
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  InputAdornment,
  Pagination,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  alpha,
} from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'
import { motion } from 'framer-motion'

import { useCancelOrderMutation, useGetMyOrdersQuery } from '../../features/api/shopApi'
import { useNotify } from '../../hooks/useNotify'
import { ListSkeleton } from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import {
  formatCurrency,
  formatDate,
  handleImageError,
  ORDER_STATUSES,
  ORDER_STATUS_COLOR,
  PAYMENT_STATUS_COLOR,
} from '../../utils/format'

const PAGE_SIZE = 8
const CANCELLABLE = ['Pending', 'Confirmed', 'Processing']
const TABS = ['All', ...ORDER_STATUSES]

export default function Orders() {
  const navigate = useNavigate()
  const notify = useNotify()

  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('All')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)

  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation()

  // Debounce the search box so typing does not fire a request per keystroke.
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
      status: status === 'All' ? undefined : status,
      search: search || undefined,
    }),
    [page, status, search],
  )

  const { data, isLoading, isFetching, isError, error, refetch } = useGetMyOrdersQuery(queryArgs)

  const orders = data?.items || []
  const totalPages = data?.totalPages || 0

  const handleCancel = async () => {
    if (!cancelTarget) return
    try {
      await cancelOrder(cancelTarget.id).unwrap()
      notify.success(`Order ${cancelTarget.orderNumber || ''} cancelled`.trim())
      setCancelTarget(null)
    } catch (err) {
      notify.error(err)
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.6rem', md: '2rem' } }}>
          My orders
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Track, review and manage everything you have bought on ShopSphere.
        </Typography>
      </Box>

      <Card sx={{ p: { xs: 1.5, md: 2 }, mb: 3 }}>
        <Stack spacing={1.5}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by order number or product…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <Tabs
            value={status}
            onChange={(event, value) => {
              setStatus(value)
              setPage(1)
            }}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
          >
            {TABS.map((tab) => (
              <Tab key={tab} value={tab} label={tab} sx={{ fontWeight: 700, minHeight: 44 }} />
            ))}
          </Tabs>
        </Stack>
      </Card>

      {isLoading ? (
        <ListSkeleton rows={4} height={180} />
      ) : isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error?.data?.message || 'We could not load your orders. Please try again.'}
        </Alert>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ReceiptLongRoundedIcon />}
            title={search || status !== 'All' ? 'No matching orders' : 'No orders yet'}
            description={
              search || status !== 'All'
                ? 'Try a different search term or clear the status filter.'
                : 'When you place your first order it will appear here with live tracking.'
            }
            actionLabel={search || status !== 'All' ? 'Clear filters' : 'Start shopping'}
            onAction={() => {
              if (search || status !== 'All') {
                setSearchInput('')
                setStatus('All')
                setPage(1)
              } else {
                navigate('/shop')
              }
            }}
          />
        </Card>
      ) : (
        <Stack spacing={2} sx={{ opacity: isFetching ? 0.65 : 1, transition: 'opacity .2s ease' }}>
          {orders.map((order, index) => {
            const items = order.items || []
            const thumbnails = items.slice(0, 4)
            const extra = Math.max(0, items.length - thumbnails.length)
            const cancellable = CANCELLABLE.includes(order.status)

            return (
              <Card
                key={order.id}
                component={motion.div}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
                sx={{ p: { xs: 2, md: 2.5 } }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  spacing={1.5}
                >
                  <Box>
                    <Typography variant="subtitle1" fontWeight={800}>
                      {order.orderNumber || order.id}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Placed on {formatDate(order.createdAt)}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip
                      label={order.status}
                      size="small"
                      color={ORDER_STATUS_COLOR[order.status] || 'default'}
                      sx={{ fontWeight: 700 }}
                    />
                    {order.paymentStatus && (
                      <Chip
                        label={`Payment: ${order.paymentStatus}`}
                        size="small"
                        variant="outlined"
                        color={PAYMENT_STATUS_COLOR[order.paymentStatus] || 'default'}
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </Stack>
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Stack
                  direction={{ xs: 'column', md: 'row' }}
                  justifyContent="space-between"
                  alignItems={{ xs: 'flex-start', md: 'center' }}
                  spacing={2}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                    <AvatarGroup
                      max={5}
                      sx={{
                        '& .MuiAvatar-root': {
                          width: 52,
                          height: 52,
                          borderRadius: 1.5,
                          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                        },
                      }}
                    >
                      {thumbnails.map((item, itemIndex) => (
                        <Avatar
                          key={`${order.id}-${item.productId || itemIndex}`}
                          variant="rounded"
                          alt={item.productName}
                          src={item.imageUrl}
                          imgProps={{
                            onError: (event) => handleImageError(event, item.sku || item.productName),
                          }}
                        />
                      ))}
                    </AvatarGroup>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {items.length} item{items.length === 1 ? '' : 's'}
                        {extra > 0 ? ` · +${extra} more` : ''}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {items[0]?.productName || 'No items'}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1.5}
                    alignItems={{ xs: 'stretch', sm: 'center' }}
                    sx={{ width: { xs: '100%', md: 'auto' } }}
                  >
                    <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                      <Typography variant="caption" color="text.secondary">
                        Order total
                      </Typography>
                      <Typography variant="h6" fontWeight={800}>
                        {formatCurrency(order.total)}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1}>
                      <Button
                        component={RouterLink}
                        to={`/orders/${order.id}`}
                        variant="contained"
                        size="small"
                        startIcon={<VisibilityRoundedIcon />}
                      >
                        View details
                      </Button>
                      {cancellable && (
                        <Button
                          color="error"
                          size="small"
                          variant="outlined"
                          startIcon={<CancelRoundedIcon />}
                          onClick={() => setCancelTarget(order)}
                        >
                          Cancel
                        </Button>
                      )}
                    </Stack>
                  </Stack>
                </Stack>
              </Card>
            )
          })}

          {totalPages > 1 && (
            <Stack alignItems="center" sx={{ pt: 1 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(event, value) => setPage(value)}
                color="primary"
                shape="rounded"
              />
            </Stack>
          )}
        </Stack>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        description={`Order ${cancelTarget?.orderNumber || ''} will be cancelled and any reserved stock released. This cannot be undone.`}
        confirmLabel="Cancel order"
        loading={cancelling}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
      />
    </Container>
  )
}
