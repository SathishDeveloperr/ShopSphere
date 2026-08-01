import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ShoppingCartCheckoutRoundedIcon from '@mui/icons-material/ShoppingCartCheckoutRounded'
import { motion } from 'framer-motion'

import {
  useApplyCouponMutation,
  useClearCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useRemoveCouponMutation,
  useUpdateCartItemMutation,
} from '../../features/api/shopApi'
import { useNotify } from '../../hooks/useNotify'
import { ListSkeleton } from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { formatCurrency, handleImageError } from '../../utils/format'

const FREE_SHIPPING_THRESHOLD = 999
const DEMO_COUPONS = ['WELCOME10', 'SAVE500', 'MEGA25']

export default function Cart() {
  const navigate = useNavigate()
  const notify = useNotify()

  const { data: cart, isLoading, isError, error, refetch } = useGetCartQuery()
  const [updateItem, { isLoading: updating }] = useUpdateCartItemMutation()
  const [removeItem] = useRemoveCartItemMutation()
  const [clearCart, { isLoading: clearing }] = useClearCartMutation()
  const [applyCoupon, { isLoading: applying }] = useApplyCouponMutation()
  const [removeCoupon, { isLoading: removingCoupon }] = useRemoveCouponMutation()

  const [couponInput, setCouponInput] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const items = cart?.items || []

  const changeQuantity = async (productId, quantity) => {
    if (quantity < 1) return
    try {
      await updateItem({ productId, quantity }).unwrap()
    } catch (err) {
      notify.error(err)
    }
  }

  const remove = async (productId) => {
    try {
      await removeItem(productId).unwrap()
      notify.success('Item removed from your cart')
    } catch (err) {
      notify.error(err)
    }
  }

  const handleClear = async () => {
    try {
      await clearCart().unwrap()
      notify.success('Cart cleared')
      setConfirmClear(false)
    } catch (err) {
      notify.error(err)
    }
  }

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      notify.warning('Enter a coupon code first')
      return
    }
    try {
      await applyCoupon(code).unwrap()
      notify.success(`Coupon ${code} applied`)
      setCouponInput('')
    } catch (err) {
      notify.error(err)
    }
  }

  const handleRemoveCoupon = async () => {
    try {
      await removeCoupon().unwrap()
      notify.success('Coupon removed')
    } catch (err) {
      notify.error(err)
    }
  }

  const subTotal = Number(cart?.subTotal || 0)
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subTotal)
  const shippingProgress = Math.min(100, (subTotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.6rem', md: '2rem' } }}>
            Shopping cart
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {isLoading
              ? 'Loading your cart…'
              : items.length > 0
                ? `${cart?.totalItems || items.length} item${(cart?.totalItems || items.length) > 1 ? 's' : ''} ready for checkout`
                : 'Your cart is waiting to be filled.'}
          </Typography>
        </Box>

        <Button
          component={RouterLink}
          to="/shop"
          color="inherit"
          startIcon={<ArrowBackRoundedIcon />}
          sx={{ flexShrink: 0 }}
        >
          Continue shopping
        </Button>
      </Stack>

      {isLoading ? (
        <ListSkeleton rows={4} height={120} />
      ) : isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error?.data?.message || 'We could not load your cart. Please try again.'}
        </Alert>
      ) : items.length === 0 ? (
        <Card sx={{ p: { xs: 1, md: 2 } }}>
          <EmptyState
            icon={<ShoppingBagRoundedIcon />}
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Explore the catalogue and find something you love."
            actionLabel="Browse products"
            onAction={() => navigate('/shop')}
          />
        </Card>
      ) : (
        <Grid container spacing={3}>
          {/* ------------------------------- items -------------------------------- */}
          <Grid item xs={12} md={8}>
            <Stack spacing={2}>
              {remainingForFreeShipping > 0 ? (
                <Card sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1 }}>
                    <LocalShippingRoundedIcon color="primary" fontSize="small" />
                    <Typography variant="body2" fontWeight={600}>
                      Add {formatCurrency(remainingForFreeShipping)} more for free delivery
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={shippingProgress}
                    sx={{ height: 8, borderRadius: 5 }}
                  />
                </Card>
              ) : (
                <Alert severity="success" icon={<LocalShippingRoundedIcon fontSize="inherit" />}>
                  Nice! Your order qualifies for free delivery.
                </Alert>
              )}

              {items.map((item, index) => (
                <Card
                  key={item.productId}
                  component={motion.div}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.3) }}
                  sx={{ p: { xs: 1.5, sm: 2 } }}
                >
                  <Stack direction="row" spacing={{ xs: 1.5, sm: 2 }}>
                    <Box
                      component={RouterLink}
                      to={`/product/${item.slug}`}
                      sx={{ flexShrink: 0, display: 'block' }}
                    >
                      <Box
                        component="img"
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        onError={(event) => handleImageError(event, item.slug || item.name)}
                        sx={{
                          width: { xs: 84, sm: 108 },
                          height: { xs: 84, sm: 108 },
                          borderRadius: 2,
                          objectFit: 'cover',
                          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                        }}
                      />
                    </Box>

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Stack direction="row" alignItems="flex-start" spacing={1}>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          {item.brand && (
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              {item.brand}
                            </Typography>
                          )}
                          <Typography
                            component={RouterLink}
                            to={`/product/${item.slug}`}
                            variant="subtitle1"
                            sx={{
                              display: 'block',
                              fontWeight: 700,
                              lineHeight: 1.35,
                              '&:hover': { color: 'primary.main' },
                            }}
                          >
                            {item.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {formatCurrency(item.unitPrice)} each
                          </Typography>
                        </Box>

                        <Tooltip title="Remove item">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => remove(item.productId)}
                            aria-label={`Remove ${item.name}`}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>

                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                        sx={{ mt: 1.5 }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={0.5}
                          sx={(theme) => ({
                            borderRadius: 5,
                            border: `1px solid ${theme.palette.divider}`,
                            px: 0.5,
                          })}
                        >
                          <IconButton
                            size="small"
                            disabled={updating || item.quantity <= 1}
                            onClick={() => changeQuantity(item.productId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <RemoveRoundedIcon fontSize="inherit" />
                          </IconButton>
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{ minWidth: 26, textAlign: 'center' }}
                          >
                            {item.quantity}
                          </Typography>
                          <IconButton
                            size="small"
                            disabled={updating || item.quantity >= item.availableStock}
                            onClick={() => changeQuantity(item.productId, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <AddRoundedIcon fontSize="inherit" />
                          </IconButton>
                        </Stack>

                        <Typography variant="subtitle1" fontWeight={800}>
                          {formatCurrency(item.lineTotal)}
                        </Typography>
                      </Stack>

                      {item.quantity >= item.availableStock && (
                        <Typography variant="caption" color="warning.main" sx={{ mt: 0.75, display: 'block' }}>
                          Only {item.availableStock} left in stock
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </Card>
              ))}

              <Box>
                <Button
                  color="error"
                  startIcon={<DeleteOutlineRoundedIcon />}
                  onClick={() => setConfirmClear(true)}
                >
                  Clear cart
                </Button>
              </Box>
            </Stack>
          </Grid>

          {/* ------------------------------ summary ------------------------------- */}
          <Grid item xs={12} md={4}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
              <Stack spacing={2}>
                <Card sx={{ p: 2.5 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                    <LocalOfferRoundedIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle1" fontWeight={700}>
                      Have a coupon?
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1}>
                    <TextField
                      size="small"
                      fullWidth
                      label="Coupon code"
                      value={couponInput}
                      onChange={(event) => setCouponInput(event.target.value.toUpperCase())}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          handleApplyCoupon()
                        }
                      }}
                    />
                    <Button variant="contained" onClick={handleApplyCoupon} disabled={applying}>
                      {applying ? '…' : 'Apply'}
                    </Button>
                  </Stack>

                  {cart?.couponCode && (
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.5 }}>
                      <Chip
                        label={cart.couponCode}
                        color="success"
                        size="small"
                        variant="outlined"
                        onDelete={removingCoupon ? undefined : handleRemoveCoupon}
                        sx={{ fontWeight: 700 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        applied
                      </Typography>
                    </Stack>
                  )}

                  {cart?.couponMessage && (
                    <Typography
                      variant="caption"
                      sx={{ display: 'block', mt: 1 }}
                      color={cart?.discount > 0 ? 'success.main' : 'text.secondary'}
                    >
                      {cart.couponMessage}
                    </Typography>
                  )}

                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                    Demo coupons: {DEMO_COUPONS.join(' · ')}
                  </Typography>
                </Card>

                <Card sx={{ p: 2.5 }}>
                  <Typography variant="h6" fontWeight={800} sx={{ mb: 1.5 }}>
                    Order summary
                  </Typography>

                  <Stack spacing={1}>
                    <SummaryRow label="Subtotal" value={formatCurrency(cart?.subTotal)} />
                    {cart?.discount > 0 && (
                      <SummaryRow
                        label="Discount"
                        value={`− ${formatCurrency(cart.discount)}`}
                        color="success.main"
                      />
                    )}
                    <SummaryRow
                      label="Shipping"
                      value={cart?.shippingFee > 0 ? formatCurrency(cart.shippingFee) : 'Free'}
                      color={cart?.shippingFee > 0 ? undefined : 'success.main'}
                    />
                    <SummaryRow label="Tax" value={formatCurrency(cart?.tax)} />
                    <Divider sx={{ my: 0.5 }} />
                    <SummaryRow label="Total" value={formatCurrency(cart?.total)} bold />
                  </Stack>

                  <Button
                    fullWidth
                    size="large"
                    variant="contained"
                    startIcon={<ShoppingCartCheckoutRoundedIcon />}
                    onClick={() => navigate('/checkout')}
                    sx={{ mt: 2.5 }}
                  >
                    Proceed to checkout
                  </Button>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}
                  >
                    Taxes and shipping calculated at checkout.
                  </Typography>
                </Card>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      )}

      <ConfirmDialog
        open={confirmClear}
        title="Clear your cart?"
        description="This removes every item from your cart. You can always add them again later."
        confirmLabel="Clear cart"
        loading={clearing}
        onConfirm={handleClear}
        onClose={() => setConfirmClear(false)}
      />
    </Container>
  )
}

function SummaryRow({ label, value, bold, color }) {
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
