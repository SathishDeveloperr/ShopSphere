import { useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Grid,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
} from '@mui/material'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import { motion } from 'framer-motion'

import { useCancelOrderMutation, useGetOrderQuery } from '../../features/api/shopApi'
import { useNotify } from '../../hooks/useNotify'
import { PageLoader } from '../../components/common/Loader'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import {
  formatCurrency,
  formatDate,
  handleImageError,
  ORDER_STATUS_COLOR,
  PAYMENT_STATUS_COLOR,
} from '../../utils/format'

const TRACKING_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Delivered']
const CANCELLABLE = ['Pending', 'Confirmed', 'Processing']

const formatAddress = (address) => {
  if (!address) return ''
  if (typeof address === 'string') return address
  return [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ')
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()

  const { data: order, isLoading, isError, error } = useGetOrderQuery(id, { skip: !id })
  const [cancelOrder, { isLoading: cancelling }] = useCancelOrderMutation()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleCancel = async () => {
    try {
      await cancelOrder(order.id).unwrap()
      notify.success('Order cancelled')
      setConfirmOpen(false)
    } catch (err) {
      notify.error(err)
    }
  }

  if (isLoading) return <PageLoader label="Loading order…" />

  if (isError || !order) {
    return (
      <Container maxWidth="sm" sx={{ py: { xs: 6, md: 10 } }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => navigate('/orders')}>
              My orders
            </Button>
          }
        >
          {error?.data?.message || 'We could not find that order.'}
        </Alert>
      </Container>
    )
  }

  const items = order.items || []
  const timeline = order.timeline || []
  const address = order.shippingAddress
  const isCancelled = order.status === 'Cancelled'
  const isReturned = order.status === 'Returned'
  const trackingIndex = TRACKING_STEPS.indexOf(order.status)
  const activeStep = order.status === 'Delivered' ? TRACKING_STEPS.length : Math.max(trackingIndex, 0)
  const cancellable = CANCELLABLE.includes(order.status)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Button
        color="inherit"
        startIcon={<ArrowBackRoundedIcon />}
        component={RouterLink}
        to="/orders"
        sx={{ mb: 2 }}
      >
        Back to orders
      </Button>

      <Card sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          spacing={2}
        >
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <ReceiptLongRoundedIcon color="primary" />
              <Typography variant="h5" fontWeight={800}>
                {order.orderNumber || order.id}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Placed on {formatDate(order.createdAt, true)}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
            <Chip
              label={order.status}
              color={ORDER_STATUS_COLOR[order.status] || 'default'}
              sx={{ fontWeight: 700 }}
            />
            {order.paymentStatus && (
              <Chip
                label={`Payment: ${order.paymentStatus}`}
                variant="outlined"
                color={PAYMENT_STATUS_COLOR[order.paymentStatus] || 'default'}
                sx={{ fontWeight: 600 }}
              />
            )}
            {cancellable && (
              <Button
                color="error"
                variant="outlined"
                startIcon={<CancelRoundedIcon />}
                onClick={() => setConfirmOpen(true)}
              >
                Cancel order
              </Button>
            )}
          </Stack>
        </Stack>
      </Card>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            {/* --------------------------- progress tracker -------------------------- */}
            <Card sx={{ p: { xs: 2, md: 3 } }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                <LocalShippingRoundedIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={800}>
                  Order progress
                </Typography>
              </Stack>

              {isCancelled ? (
                <Alert severity="error" icon={<CancelRoundedIcon fontSize="inherit" />}>
                  This order was cancelled. Any payment made will be refunded to the original payment
                  method.
                </Alert>
              ) : isReturned ? (
                <Alert severity="warning">This order was returned.</Alert>
              ) : (
                <Box component={motion.div} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
                  <Stepper activeStep={activeStep} alternativeLabel>
                    {TRACKING_STEPS.map((step) => (
                      <Step key={step}>
                        <StepLabel>{step}</StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                  {order.status === 'Pending' && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                      Your order is awaiting confirmation. We will update this tracker as it moves along.
                    </Typography>
                  )}
                </Box>
              )}
            </Card>

            {/* ------------------------------- timeline ------------------------------ */}
            <Card sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 2 }}>
                Order timeline
              </Typography>

              {timeline.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No timeline events recorded yet.
                </Typography>
              ) : (
                <Stack spacing={0}>
                  {timeline.map((event, index) => (
                    <Stack key={`${event.status}-${event.at}-${index}`} direction="row" spacing={2}>
                      <Stack alignItems="center" sx={{ width: 24, flexShrink: 0 }}>
                        <Box
                          sx={(theme) => ({
                            width: 12,
                            height: 12,
                            mt: 0.75,
                            borderRadius: '50%',
                            bgcolor:
                              index === 0 ? theme.palette.primary.main : alpha(theme.palette.text.primary, 0.25),
                          })}
                        />
                        {index < timeline.length - 1 && (
                          <Box
                            sx={(theme) => ({
                              flexGrow: 1,
                              width: 2,
                              minHeight: 28,
                              bgcolor: alpha(theme.palette.text.primary, 0.12),
                            })}
                          />
                        )}
                      </Stack>

                      <Box sx={{ pb: index < timeline.length - 1 ? 2.5 : 0, minWidth: 0 }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                          <Typography variant="body2" fontWeight={700}>
                            {event.status}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDate(event.at, true)}
                          </Typography>
                        </Stack>
                        {event.note && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {event.note}
                          </Typography>
                        )}
                      </Box>
                    </Stack>
                  ))}
                </Stack>
              )}
            </Card>

            {/* -------------------------------- items -------------------------------- */}
            <Card sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 2 }}>
                Items in this order
              </Typography>

              {items.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No items on this order.
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          Price
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          Qty
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          Total
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((item, index) => (
                        <TableRow key={item.productId || index} hover>
                          <TableCell>
                            <Stack direction="row" spacing={1.5} alignItems="center">
                              <Box
                                component="img"
                                src={item.imageUrl}
                                alt={item.productName}
                                onError={(event) => handleImageError(event, item.sku || item.productName)}
                                sx={{
                                  width: 48,
                                  height: 48,
                                  borderRadius: 1.5,
                                  objectFit: 'cover',
                                  flexShrink: 0,
                                }}
                              />
                              <Box sx={{ minWidth: 0 }}>
                                <Typography variant="body2" fontWeight={700}>
                                  {item.productName}
                                </Typography>
                                {item.sku && (
                                  <Typography variant="caption" color="text.secondary">
                                    SKU: {item.sku}
                                  </Typography>
                                )}
                              </Box>
                            </Stack>
                          </TableCell>
                          <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                          <TableCell align="center">{item.quantity}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {formatCurrency(item.lineTotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Card>
          </Stack>
        </Grid>

        {/* --------------------------------- aside --------------------------------- */}
        <Grid item xs={12} md={4}>
          <Stack spacing={3} sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
            <Card sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <PlaceRoundedIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={800}>
                  Shipping address
                </Typography>
              </Stack>

              {address ? (
                <Stack spacing={0.5}>
                  {address.fullName && (
                    <Typography variant="body2" fontWeight={700}>
                      {address.fullName}
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    {formatAddress(address)}
                  </Typography>
                  {address.phoneNumber && (
                    <Typography variant="caption" color="text.secondary">
                      Phone: {address.phoneNumber}
                    </Typography>
                  )}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No shipping address recorded.
                </Typography>
              )}
            </Card>

            <Card sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <PaymentsRoundedIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={800}>
                  Payment
                </Typography>
              </Stack>

              <Stack spacing={0.75}>
                <Row label="Method" value={order.paymentMethod || '—'} />
                <Row label="Status" value={order.paymentStatus || '—'} />
                <Row label="Reference" value={order.paymentReference || '—'} />
              </Stack>

              {order.notes && (
                <>
                  <Divider sx={{ my: 1.5 }} />
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    Order notes
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {order.notes}
                  </Typography>
                </>
              )}
            </Card>

            <Card sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1.5 }}>
                Price summary
              </Typography>

              <Stack spacing={1}>
                <Row label="Subtotal" value={formatCurrency(order.subTotal)} />
                {order.discount > 0 && (
                  <Row
                    label={order.couponCode ? `Discount (${order.couponCode})` : 'Discount'}
                    value={`− ${formatCurrency(order.discount)}`}
                    color="success.main"
                  />
                )}
                <Row
                  label="Shipping"
                  value={order.shippingFee > 0 ? formatCurrency(order.shippingFee) : 'Free'}
                  color={order.shippingFee > 0 ? undefined : 'success.main'}
                />
                <Row label="Tax" value={formatCurrency(order.tax)} />
                <Divider sx={{ my: 0.5 }} />
                <Row label="Total" value={formatCurrency(order.total)} bold />
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this order?"
        description="The order will be cancelled and any reserved stock released. This cannot be undone."
        confirmLabel="Cancel order"
        loading={cancelling}
        onConfirm={handleCancel}
        onClose={() => setConfirmOpen(false)}
      />
    </Container>
  )
}

function Row({ label, value, bold, color }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
      <Typography
        variant={bold ? 'subtitle1' : 'body2'}
        color={bold ? 'text.primary' : 'text.secondary'}
        fontWeight={bold ? 800 : 500}
      >
        {label}
      </Typography>
      <Typography
        variant={bold ? 'subtitle1' : 'body2'}
        fontWeight={bold ? 800 : 600}
        color={color}
        sx={{ textAlign: 'right', wordBreak: 'break-word' }}
      >
        {value}
      </Typography>
    </Stack>
  )
}
