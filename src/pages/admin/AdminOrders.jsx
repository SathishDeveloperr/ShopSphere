import { useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Drawer,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'

import SectionHeading from '../../components/common/SectionHeading'
import EmptyState from '../../components/common/EmptyState'
import { useNotify } from '../../hooks/useNotify'
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from '../../features/api/shopApi'
import {
  ORDER_STATUSES,
  ORDER_STATUS_COLOR,
  PAYMENT_STATUS_COLOR,
  formatCurrency,
  formatDate,
  handleImageError,
  initials,
  truncate,
} from '../../utils/format'

const PAGE_SIZE = 10
const TABS = ['All', ...ORDER_STATUSES]

function SummaryRow({ label, value, strong }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography variant={strong ? 'subtitle2' : 'body2'} color={strong ? 'text.primary' : 'text.secondary'}>
        {label}
      </Typography>
      <Typography variant={strong ? 'subtitle1' : 'body2'} fontWeight={strong ? 800 : 600}>
        {value}
      </Typography>
    </Stack>
  )
}

export default function AdminOrders() {
  const notify = useNotify()

  const [page, setPage] = useState(1)
  const [tab, setTab] = useState('All')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [statusDraft, setStatusDraft] = useState('')
  const [note, setNote] = useState('')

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
      status: tab === 'All' ? undefined : tab,
      search: search || undefined,
    }),
    [page, tab, search],
  )

  const { data, isLoading, isFetching, isError } = useGetAllOrdersQuery(queryArgs)
  const [updateOrderStatus, { isLoading: updating }] = useUpdateOrderStatusMutation()

  const orders = Array.isArray(data?.items) ? data.items : []
  const totalCount = Number(data?.totalCount || 0)
  const showSkeleton = isLoading || (isFetching && orders.length === 0)

  // Keep the drawer in sync with refreshed list data.
  useEffect(() => {
    if (!selected) return
    const fresh = orders.find((order) => order.id === selected.id)
    if (fresh && fresh !== selected) setSelected(fresh)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders])

  const openOrder = (order) => {
    setSelected(order)
    setStatusDraft(order?.status || 'Pending')
    setNote('')
  }

  const closeOrder = () => {
    if (updating) return
    setSelected(null)
  }

  const handleUpdateStatus = async () => {
    if (!selected || !statusDraft) return
    try {
      await updateOrderStatus({ id: selected.id, status: statusDraft, note: note.trim() }).unwrap()
      notify.success(`Order ${selected.orderNumber || ''} moved to ${statusDraft}`)
      setNote('')
    } catch (error) {
      notify.error(error)
    }
  }

  const items = Array.isArray(selected?.items) ? selected.items : []
  const timeline = Array.isArray(selected?.timeline) ? selected.timeline : []
  const address = selected?.shippingAddress || null

  return (
    <Box>
      <SectionHeading
        eyebrow="Operations"
        title="Orders"
        subtitle="Track every order and keep customers updated as their parcels move."
      />

      <Card sx={{ mb: 2 }}>
        <Tabs
          value={tab}
          onChange={(event, value) => {
            setTab(value)
            setPage(1)
          }}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 1, borderBottom: (t) => `1px solid ${t.palette.divider}` }}
        >
          {TABS.map((value) => (
            <Tab key={value} value={value} label={value} sx={{ fontWeight: 600, minHeight: 48 }} />
          ))}
        </Tabs>

        <Box sx={{ p: { xs: 1.5, md: 2 } }}>
          <TextField
            fullWidth
            placeholder="Search by order number or customer email…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: { md: 420 } }}
          />
        </Box>
      </Card>

      <Card>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 880 }}>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Items</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell>Payment</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {showSkeleton &&
                Array.from({ length: PAGE_SIZE }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    {Array.from({ length: 7 }).map((__, cell) => (
                      <TableCell key={cell}>
                        <Skeleton height={22} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!showSkeleton &&
                orders.map((order) => (
                  <TableRow
                    key={order.id}
                    hover
                    onClick={() => openOrder(order)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {order.orderNumber || '—'}
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar sx={{ width: 28, height: 28, fontSize: 12 }}>
                          {initials(order.userName)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {order.userName || 'Guest'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {truncate(order.userEmail, 28)}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(order.createdAt)}</TableCell>

                    <TableCell align="center">
                      {Array.isArray(order.items) ? order.items.length : 0}
                    </TableCell>

                    <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      {formatCurrency(order.total)}
                    </TableCell>

                    <TableCell>
                      <Stack spacing={0.5} alignItems="flex-start">
                        <Typography variant="caption" color="text.secondary">
                          {order.paymentMethod || '—'}
                        </Typography>
                        <Chip
                          size="small"
                          label={order.paymentStatus || 'Pending'}
                          color={PAYMENT_STATUS_COLOR[order.paymentStatus] || 'default'}
                          variant="outlined"
                        />
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={order.status || 'Pending'}
                        color={ORDER_STATUS_COLOR[order.status] || 'default'}
                      />
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>

        {!showSkeleton && orders.length === 0 && (
          <EmptyState
            icon={<ReceiptLongRoundedIcon />}
            title={isError ? 'Could not load orders' : 'No orders found'}
            description={
              isError
                ? 'The orders service did not respond. Please try again in a moment.'
                : search || tab !== 'All'
                  ? 'No orders match this filter. Try another status or clear the search.'
                  : 'Orders placed by your customers will appear here.'
            }
            actionLabel={search || tab !== 'All' ? 'Clear filters' : undefined}
            onAction={
              search || tab !== 'All'
                ? () => {
                    setSearchInput('')
                    setTab('All')
                    setPage(1)
                  }
                : undefined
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

      {/* ------------------------------- drawer ------------------------------- */}
      <Drawer
        anchor="right"
        open={Boolean(selected)}
        onClose={closeOrder}
        PaperProps={{ sx: { width: { xs: '100%', sm: 520 }, maxWidth: '100%' } }}
      >
        {selected && (
          <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  {selected.orderNumber || 'Order'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Placed {formatDate(selected.createdAt, true)}
                </Typography>
              </Box>
              <IconButton onClick={closeOrder} disabled={updating}>
                <CloseRoundedIcon />
              </IconButton>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} useFlexGap flexWrap="wrap">
              <Chip
                size="small"
                label={selected.status || 'Pending'}
                color={ORDER_STATUS_COLOR[selected.status] || 'default'}
              />
              <Chip
                size="small"
                variant="outlined"
                label={`${selected.paymentMethod || 'Payment'} · ${selected.paymentStatus || 'Pending'}`}
                color={PAYMENT_STATUS_COLOR[selected.paymentStatus] || 'default'}
              />
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* customer */}
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar sx={{ width: 40, height: 40 }}>{initials(selected.userName)}</Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={700} noWrap>
                  {selected.userName || 'Guest'}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap>
                  {selected.userEmail || '—'}
                </Typography>
              </Box>
            </Stack>

            {/* items */}
            <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2.5, mb: 1 }}>
              Items ({items.length})
            </Typography>

            {items.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                This order has no line items.
              </Typography>
            ) : (
              <Stack spacing={1.25}>
                {items.map((item, index) => (
                  <Stack
                    key={`${item.productId || index}`}
                    direction="row"
                    spacing={1.25}
                    alignItems="center"
                  >
                    <Box
                      component="img"
                      src={item.imageUrl}
                      alt={item.productName || 'Item'}
                      loading="lazy"
                      onError={(event) => handleImageError(event, item.productName || index)}
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        objectFit: 'cover',
                        flexShrink: 0,
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                      }}
                    />
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {truncate(item.productName, 38)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatCurrency(item.unitPrice)} × {item.quantity || 0}
                        {item.sku ? ` · ${item.sku}` : ''}
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={700} sx={{ flexShrink: 0 }}>
                      {formatCurrency(item.lineTotal)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}

            {/* address */}
            <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2.5, mb: 1 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" component="span">
                <PlaceRoundedIcon fontSize="small" />
                <span>Shipping address</span>
              </Stack>
            </Typography>

            {address ? (
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
                }}
              >
                <Typography variant="body2" fontWeight={700}>
                  {address.fullName || selected.userName || '—'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {[address.line1, address.line2].filter(Boolean).join(', ')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {[address.city, address.state, address.postalCode].filter(Boolean).join(', ')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {address.country || ''}
                </Typography>
                {address.phoneNumber && (
                  <Typography variant="body2" color="text.secondary">
                    {address.phoneNumber}
                  </Typography>
                )}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No shipping address on file.
              </Typography>
            )}

            {/* totals */}
            <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2.5, mb: 1 }}>
              Totals
            </Typography>
            <Stack spacing={0.75}>
              <SummaryRow label="Subtotal" value={formatCurrency(selected.subTotal)} />
              {Number(selected.discount || 0) > 0 && (
                <SummaryRow
                  label={selected.couponCode ? `Discount (${selected.couponCode})` : 'Discount'}
                  value={`- ${formatCurrency(selected.discount)}`}
                />
              )}
              <SummaryRow label="Shipping" value={formatCurrency(selected.shippingFee)} />
              <SummaryRow label="Tax" value={formatCurrency(selected.tax)} />
              <Divider sx={{ my: 0.5 }} />
              <SummaryRow strong label="Total" value={formatCurrency(selected.total)} />
            </Stack>

            {/* timeline */}
            <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 2.5, mb: 1 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" component="span">
                <HistoryRoundedIcon fontSize="small" />
                <span>Timeline</span>
              </Stack>
            </Typography>

            {timeline.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No status history recorded yet.
              </Typography>
            ) : (
              <Stack spacing={0}>
                {timeline.map((entry, index) => (
                  <Stack key={index} direction="row" spacing={1.5}>
                    <Stack alignItems="center" sx={{ width: 18, flexShrink: 0 }}>
                      <Box
                        sx={{
                          width: 10,
                          height: 10,
                          mt: '5px',
                          borderRadius: '50%',
                          bgcolor: 'primary.main',
                        }}
                      />
                      {index < timeline.length - 1 && (
                        <Box sx={{ flexGrow: 1, width: '2px', bgcolor: 'divider', my: 0.5 }} />
                      )}
                    </Stack>
                    <Box sx={{ pb: 1.5, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700}>
                        {entry.status || '—'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {formatDate(entry.at, true)}
                      </Typography>
                      {entry.note && (
                        <Typography variant="body2" color="text.secondary">
                          {entry.note}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                ))}
              </Stack>
            )}

            {/* status update */}
            <Divider sx={{ my: 2.5 }} />

            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" component="span">
                <LocalShippingRoundedIcon fontSize="small" />
                <span>Update status</span>
              </Stack>
            </Typography>

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="New status"
                  value={statusDraft}
                  onChange={(event) => setStatusDraft(event.target.value)}
                >
                  {ORDER_STATUSES.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Note (optional)"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Visible in the timeline"
                />
              </Grid>
              <Grid item xs={12}>
                <Tooltip
                  title={
                    statusDraft === selected.status ? 'Pick a different status to update' : ''
                  }
                >
                  <Box component="span" sx={{ display: 'block' }}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handleUpdateStatus}
                      disabled={updating || !statusDraft || statusDraft === selected.status}
                    >
                      {updating ? 'Updating…' : 'Update status'}
                    </Button>
                  </Box>
                </Tooltip>
              </Grid>
            </Grid>

            {selected.notes && (
              <Box sx={{ mt: 2.5 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Customer note
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selected.notes}
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Drawer>
    </Box>
  )
}
