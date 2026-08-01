import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
  alpha,
} from '@mui/material'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import ShoppingBagRoundedIcon from '@mui/icons-material/ShoppingBagRounded'

import { setCartDrawer } from '../../features/ui/uiSlice'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import {
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from '../../features/api/shopApi'
import { formatCurrency, handleImageError, truncate } from '../../utils/format'
import EmptyState from '../common/EmptyState'
import { ListSkeleton } from '../common/Loader'

export default function CartDrawer() {
  const open = useSelector((state) => state.ui.cartDrawerOpen)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const notify = useNotify()
  const { isAuthenticated } = useAuth()

  const { data: cart, isLoading } = useGetCartQuery(undefined, { skip: !isAuthenticated || !open })
  const [updateItem, { isLoading: updating }] = useUpdateCartItemMutation()
  const [removeItem] = useRemoveCartItemMutation()

  const close = () => dispatch(setCartDrawer(false))

  const changeQuantity = async (productId, quantity) => {
    try {
      await updateItem({ productId, quantity }).unwrap()
    } catch (error) {
      notify.error(error)
    }
  }

  const remove = async (productId) => {
    try {
      await removeItem(productId).unwrap()
      notify.success('Item removed')
    } catch (error) {
      notify.error(error)
    }
  }

  const items = cart?.items || []

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={close}
      PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, display: 'flex', flexDirection: 'column' } }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
        <Typography variant="h6" fontWeight={700}>
          Your cart {items.length > 0 && `(${cart?.totalItems})`}
        </Typography>
        <IconButton onClick={close}>
          <CloseRoundedIcon />
        </IconButton>
      </Stack>
      <Divider />

      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
        {isLoading ? (
          <ListSkeleton rows={4} height={88} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ShoppingBagRoundedIcon />}
            title="Your cart is empty"
            description="Browse the catalogue and add something you love."
            actionLabel="Start shopping"
            onAction={() => {
              close()
              navigate('/shop')
            }}
          />
        ) : (
          <Stack spacing={1.5}>
            {items.map((item) => (
              <Stack
                key={item.productId}
                direction="row"
                spacing={1.5}
                sx={(theme) => ({
                  p: 1.25,
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  bgcolor: alpha(theme.palette.primary.main, 0.02),
                })}
              >
                <Box
                  component="img"
                  src={item.imageUrl}
                  alt={item.name}
                  onError={(event) => handleImageError(event, item.slug)}
                  sx={{ width: 68, height: 68, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }}
                />

                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>
                    {truncate(item.name, 34)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatCurrency(item.unitPrice)} each
                  </Typography>

                  <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 0.75 }}>
                    <IconButton
                      size="small"
                      disabled={updating}
                      onClick={() => changeQuantity(item.productId, item.quantity - 1)}
                    >
                      <RemoveRoundedIcon fontSize="inherit" />
                    </IconButton>
                    <Typography variant="body2" fontWeight={700} sx={{ minWidth: 22, textAlign: 'center' }}>
                      {item.quantity}
                    </Typography>
                    <IconButton
                      size="small"
                      disabled={updating || item.quantity >= item.availableStock}
                      onClick={() => changeQuantity(item.productId, item.quantity + 1)}
                    >
                      <AddRoundedIcon fontSize="inherit" />
                    </IconButton>

                    <Box sx={{ flexGrow: 1 }} />

                    <Typography variant="body2" fontWeight={800}>
                      {formatCurrency(item.lineTotal)}
                    </Typography>
                    <IconButton size="small" color="error" onClick={() => remove(item.productId)}>
                      <DeleteOutlineRoundedIcon fontSize="inherit" />
                    </IconButton>
                  </Stack>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </Box>

      {items.length > 0 && (
        <Box sx={{ p: 2, borderTop: (t) => `1px solid ${t.palette.divider}` }}>
          <Stack spacing={0.75} sx={{ mb: 1.5 }}>
            <Row label="Subtotal" value={formatCurrency(cart.subTotal)} />
            {cart.discount > 0 && (
              <Row label="Discount" value={`− ${formatCurrency(cart.discount)}`} color="success.main" />
            )}
            <Row label="Shipping" value={cart.shippingFee > 0 ? formatCurrency(cart.shippingFee) : 'Free'} />
            <Row label="Tax" value={formatCurrency(cart.tax)} />
            <Divider sx={{ my: 0.5 }} />
            <Row label="Total" value={formatCurrency(cart.total)} bold />
          </Stack>

          <Stack spacing={1}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={() => {
                close()
                navigate('/checkout')
              }}
            >
              Checkout
            </Button>
            <Button
              fullWidth
              color="inherit"
              onClick={() => {
                close()
                navigate('/cart')
              }}
            >
              View full cart
            </Button>
          </Stack>
        </Box>
      )}
    </Drawer>
  )
}

function Row({ label, value, bold, color }) {
  return (
    <Stack direction="row" justifyContent="space-between">
      <Typography variant={bold ? 'subtitle1' : 'body2'} color={bold ? 'text.primary' : 'text.secondary'} fontWeight={bold ? 800 : 500}>
        {label}
      </Typography>
      <Typography variant={bold ? 'subtitle1' : 'body2'} fontWeight={bold ? 800 : 600} color={color}>
        {value}
      </Typography>
    </Stack>
  )
}
