import { memo } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Rating,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded'
import { motion } from 'framer-motion'

import { formatCurrency, handleImageError, truncate } from '../../utils/format'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import { useAddToCartMutation, useToggleWishlistMutation } from '../../features/api/shopApi'

function ProductCard({ product, wishlistIds = [], index = 0 }) {
  const navigate = useNavigate()
  const notify = useNotify()
  const { isAuthenticated } = useAuth()

  const [addToCart, { isLoading: adding }] = useAddToCartMutation()
  const [toggleWishlist, { isLoading: toggling }] = useToggleWishlistMutation()

  const isWishlisted = wishlistIds.includes(product.id)
  const outOfStock = !product.inStock || product.stock <= 0
  const discount = Math.round(product.discountPercentage || 0)

  const requireLogin = () => {
    notify.info('Please sign in to continue.')
    navigate('/login', { state: { from: `/product/${product.slug}` } })
  }

  const handleAdd = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isAuthenticated) return requireLogin()

    try {
      await addToCart({ productId: product.id, quantity: 1 }).unwrap()
      notify.success(`${truncate(product.name, 32)} added to your cart`)
    } catch (error) {
      notify.error(error)
    }
  }

  const handleWishlist = async (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isAuthenticated) return requireLogin()

    try {
      await toggleWishlist(product.id).unwrap()
      notify.success(isWishlisted ? 'Removed from wishlist' : 'Saved to your wishlist')
    } catch (error) {
      notify.error(error)
    }
  }

  return (
    <Card
      component={motion.div}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
        transition: 'transform .25s ease, box-shadow .25s ease',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: (theme) =>
            theme.palette.mode === 'light'
              ? '0 18px 40px rgba(15,23,42,.12)'
              : '0 18px 40px rgba(0,0,0,.55)',
        },
        '&:hover .product-media img': { transform: 'scale(1.07)' },
      }}
    >
      <Box
        component={RouterLink}
        to={`/product/${product.slug}`}
        className="product-media"
        sx={{
          position: 'relative',
          display: 'block',
          overflow: 'hidden',
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
          aspectRatio: '1 / 1',
        }}
      >
        <Box
          component="img"
          src={product.primaryImage}
          alt={product.name}
          loading="lazy"
          onError={(event) => handleImageError(event, product.slug || product.name)}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform .45s cubic-bezier(.2,.8,.2,1)',
            opacity: outOfStock ? 0.55 : 1,
          }}
        />

        <Stack spacing={0.75} sx={{ position: 'absolute', top: 10, left: 10 }}>
          {discount > 0 && (
            <Chip label={`-${discount}%`} size="small" color="error" sx={{ fontWeight: 700 }} />
          )}
          {product.isFeatured && (
            <Chip label="Featured" size="small" color="secondary" sx={{ fontWeight: 700 }} />
          )}
        </Stack>

        {outOfStock && (
          <Chip
            label="Out of stock"
            size="small"
            sx={{
              position: 'absolute',
              bottom: 10,
              left: 10,
              bgcolor: 'rgba(15,23,42,.85)',
              color: '#fff',
              fontWeight: 700,
            }}
          />
        )}

        <Tooltip title={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
          <IconButton
            size="small"
            onClick={handleWishlist}
            disabled={toggling}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'background.paper',
              boxShadow: '0 4px 12px rgba(15,23,42,.14)',
              '&:hover': { bgcolor: 'background.paper' },
            }}
          >
            {isWishlisted ? (
              <FavoriteRoundedIcon fontSize="small" color="error" />
            ) : (
              <FavoriteBorderRoundedIcon fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      <Stack spacing={0.6} sx={{ p: 2, pt: 1.75, flexGrow: 1 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          {product.brand || product.categoryName}
        </Typography>

        <Typography
          component={RouterLink}
          to={`/product/${product.slug}`}
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: 40,
            '&:hover': { color: 'primary.main' },
          }}
        >
          {product.name}
        </Typography>

        <Stack direction="row" spacing={0.75} alignItems="center">
          <Rating value={Number(product.ratingAverage) || 0} precision={0.1} size="small" readOnly />
          <Typography variant="caption" color="text.secondary">
            ({product.ratingCount || 0})
          </Typography>
        </Stack>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" spacing={1} alignItems="baseline">
          <Typography variant="h6" fontWeight={800}>
            {formatCurrency(product.price)}
          </Typography>
          {product.compareAtPrice > product.price && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ textDecoration: 'line-through' }}
            >
              {formatCurrency(product.compareAtPrice)}
            </Typography>
          )}
        </Stack>

        <Button
          fullWidth
          variant={outOfStock ? 'outlined' : 'contained'}
          size="small"
          disabled={outOfStock || adding}
          startIcon={<ShoppingCartRoundedIcon />}
          onClick={handleAdd}
          sx={{ mt: 1 }}
        >
          {outOfStock ? 'Notify me' : adding ? 'Adding…' : 'Add to cart'}
        </Button>
      </Stack>
    </Card>
  )
}

export default memo(ProductCard)
