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
  Typography,
  alpha,
} from '@mui/material'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import { motion } from 'framer-motion'

import { useGetOrderQuery } from '../../features/api/shopApi'
import { PageLoader } from '../../components/common/Loader'
import { formatCurrency, formatDate, handleImageError, ORDER_STATUS_COLOR } from '../../utils/format'

const estimatedDelivery = (createdAt) => {
  if (!createdAt) return '—'
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return '—'
  date.setDate(date.getDate() + 5)
  return formatDate(date.toISOString())
}

const formatAddress = (address) => {
  if (!address) return ''
  if (typeof address === 'string') return address
  return [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ')
}

export default function OrderSuccess() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: order, isLoading, isError, error } = useGetOrderQuery(id, { skip: !id })

  if (isLoading) return <PageLoader label="Fetching your order…" />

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
  const address = order.shippingAddress

  return (
    <Container maxWidth="md" sx={{ py: { xs: 5, md: 8 } }}>
      <Stack alignItems="center" spacing={2} sx={{ textAlign: 'center', mb: 5 }}>
        <Box
          component={motion.div}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
          sx={(theme) => ({
            width: 108,
            height: 108,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            color: theme.palette.success.main,
            background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.18)}, ${alpha(
              theme.palette.success.main,
              0.06,
            )})`,
            boxShadow: `0 0 0 10px ${alpha(theme.palette.success.main, 0.08)}`,
          })}
        >
          <Box
            component={motion.div}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 12, delay: 0.35 }}
            sx={{ display: 'flex' }}
          >
            <CheckRoundedIcon sx={{ fontSize: 58 }} />
          </Box>
        </Box>

        <Typography
          component={motion.h1}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          variant="h4"
          fontWeight={800}
          sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, m: 0 }}
        >
          Thank you for your order!
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 520 }}>
          We have emailed a confirmation and will notify you as soon as your parcel ships.
        </Typography>

        <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center">
          <Chip
            icon={<ReceiptLongRoundedIcon />}
            label={order.orderNumber || order.id}
            color="primary"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />
          {order.status && (
            <Chip
              label={order.status}
              color={ORDER_STATUS_COLOR[order.status] || 'default'}
              sx={{ fontWeight: 700 }}
            />
          )}
        </Stack>
      </Stack>

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={4}>
          <InfoTile label="Order number" value={order.orderNumber || order.id} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <InfoTile label="Order total" value={formatCurrency(order.total)} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <InfoTile
            label="Estimated delivery"
            value={estimatedDelivery(order.createdAt)}
            icon={<LocalShippingRoundedIcon fontSize="small" />}
          />
        </Grid>

        <Grid item xs={12} md={7}>
          <Card sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1.5 }}>
              What you ordered
            </Typography>

            {items.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No items on this order.
              </Typography>
            ) : (
              <Stack spacing={1.5}>
                {items.map((item) => (
                  <Stack key={item.productId} direction="row" spacing={1.5} alignItems="center">
                    <Box
                      component="img"
                      src={item.imageUrl}
                      alt={item.productName}
                      onError={(event) => handleImageError(event, item.sku || item.productName)}
                      sx={{ width: 58, height: 58, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {item.productName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.quantity} × {formatCurrency(item.unitPrice)}
                      </Typography>
                    </Box>
                    <Typography variant="body2" fontWeight={700}>
                      {formatCurrency(item.lineTotal)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}

            <Divider sx={{ my: 2 }} />

            <Stack spacing={0.75}>
              <Row label="Subtotal" value={formatCurrency(order.subTotal)} />
              {order.discount > 0 && (
                <Row label="Discount" value={`− ${formatCurrency(order.discount)}`} color="success.main" />
              )}
              <Row
                label="Shipping"
                value={order.shippingFee > 0 ? formatCurrency(order.shippingFee) : 'Free'}
              />
              <Row label="Tax" value={formatCurrency(order.tax)} />
              <Divider sx={{ my: 0.5 }} />
              <Row label="Total paid" value={formatCurrency(order.total)} bold />
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ p: 2.5, height: '100%' }}>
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

            <Divider sx={{ my: 2 }} />

            <Stack spacing={0.75}>
              <Row label="Placed on" value={formatDate(order.createdAt, true)} />
              <Row label="Payment" value={order.paymentMethod || '—'} />
              <Row label="Payment status" value={order.paymentStatus || '—'} />
            </Stack>
          </Card>
        </Grid>
      </Grid>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="center"
        sx={{ mt: 4 }}
      >
        <Button component={RouterLink} to={`/orders/${order.id}`} variant="contained" size="large">
          Track order
        </Button>
        <Button component={RouterLink} to="/shop" variant="outlined" size="large">
          Continue shopping
        </Button>
      </Stack>
    </Container>
  )
}

function InfoTile({ label, value, icon }) {
  return (
    <Card sx={{ p: 2, height: '100%' }}>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, color: 'text.secondary' }}>
        {icon}
        <Typography variant="caption" fontWeight={700} sx={{ letterSpacing: '.06em' }}>
          {label.toUpperCase()}
        </Typography>
      </Stack>
      <Typography variant="h6" fontWeight={800} sx={{ wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Card>
  )
}

function Row({ label, value, bold, color }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography
        variant={bold ? 'subtitle1' : 'body2'}
        color={bold ? 'text.primary' : 'text.secondary'}
        fontWeight={bold ? 800 : 500}
      >
        {label}
      </Typography>
      <Typography variant={bold ? 'subtitle1' : 'body2'} fontWeight={bold ? 800 : 600} color={color}>
        {value}
      </Typography>
    </Stack>
  )
}
