import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Card,
  Chip,
  Container,
  Divider,
  Grid,
  IconButton,
  LinearProgress,
  Link,
  Rating,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded'
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import RateReviewRoundedIcon from '@mui/icons-material/RateReviewRounded'
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded'
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import { motion } from 'framer-motion'

import ProductCard from '../../components/product/ProductCard'
import EmptyState from '../../components/common/EmptyState'
import SectionHeading from '../../components/common/SectionHeading'
import { ListSkeleton, PageLoader } from '../../components/common/Loader'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import { formatCurrency, formatDate, handleImageError, initials } from '../../utils/format'
import {
  useCreateReviewMutation,
  useGetProductBySlugQuery,
  useGetReviewSummaryQuery,
  useGetReviewsQuery,
} from '../../features/api/catalogApi'
import {
  useAddToCartMutation,
  useGetWishlistQuery,
  useToggleWishlistMutation,
} from '../../features/api/shopApi'

const PERKS = [
  { icon: <LocalShippingRoundedIcon />, title: 'Free delivery', text: 'Dispatched within 24 hours' },
  { icon: <ReplayRoundedIcon />, title: '7-day returns', text: 'Easy, no-questions refunds' },
  { icon: <ShieldRoundedIcon />, title: '1-year warranty', text: 'Brand-backed coverage' },
]

function ReviewForm({ productId }) {
  const notify = useNotify()
  const [createReview, { isLoading }] = useCreateReviewMutation()
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!rating) {
      notify.warning('Please pick a star rating.')
      return
    }
    if (!comment.trim()) {
      notify.warning('Please write a short comment.')
      return
    }

    try {
      await createReview({
        productId,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      }).unwrap()
      notify.success('Thanks! Your review has been posted.')
      setTitle('')
      setComment('')
      setRating(5)
    } catch (error) {
      notify.error(error)
    }
  }

  return (
    <Card sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" fontWeight={800} gutterBottom>
        Write a review
      </Typography>

      <Stack component="form" onSubmit={handleSubmit} spacing={2} sx={{ mt: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            Your rating
          </Typography>
          <Rating
            value={rating}
            onChange={(_event, value) => setRating(value || 0)}
            size="medium"
          />
        </Stack>

        <TextField
          label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Sum it up in a few words"
          fullWidth
        />

        <TextField
          label="Your review"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="What did you like or dislike?"
          multiline
          minRows={4}
          fullWidth
        />

        <Box>
          <Button type="submit" variant="contained" disabled={isLoading}>
            {isLoading ? 'Posting…' : 'Post review'}
          </Button>
        </Box>
      </Stack>
    </Card>
  )
}

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const { isAuthenticated } = useAuth()

  const {
    data: product,
    isLoading,
    isError,
  } = useGetProductBySlugQuery(slug, { skip: !slug })

  const productId = product?.id

  const { data: wishlist } = useGetWishlistQuery(undefined, { skip: !isAuthenticated })
  const wishlistIds = (wishlist || []).map((p) => p.id)

  const { data: reviews, isLoading: reviewsLoading } = useGetReviewsQuery(productId, {
    skip: !productId,
  })
  const { data: summary } = useGetReviewSummaryQuery(productId, { skip: !productId })

  const [addToCart, { isLoading: adding }] = useAddToCartMutation()
  const [toggleWishlist, { isLoading: toggling }] = useToggleWishlistMutation()

  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [tab, setTab] = useState(0)

  useEffect(() => {
    setActiveImage(0)
    setQuantity(1)
    setTab(0)
  }, [slug])

  const gallery = useMemo(() => {
    const images = (product?.images || []).filter(Boolean)
    if (images.length) return images
    return product?.primaryImage ? [product.primaryImage] : []
  }, [product])

  const stock = Number(product?.stock ?? 0)
  const outOfStock = !product?.inStock || stock <= 0
  const maxQty = Math.max(1, Math.min(stock || 1, 10))
  const discount = Math.round(product?.discountPercentage || 0)
  const specs = useMemo(() => Object.entries(product?.specifications || {}), [product])
  const reviewList = reviews || []
  const relatedProducts = product?.relatedProducts || []

  const breakdown = summary?.breakdown || {}
  const totalReviews = Number(summary?.total ?? reviewList.length ?? 0)
  const averageRating = Number(summary?.average ?? product?.ratingAverage ?? 0)

  const requireLogin = () => {
    notify.info('Please sign in to continue.')
    navigate('/login', { state: { from: `/product/${slug}` } })
  }

  const handleAddToCart = async ({ thenCheckout = false } = {}) => {
    if (!isAuthenticated) return requireLogin()
    if (!productId) return

    try {
      await addToCart({ productId, quantity }).unwrap()
      if (thenCheckout) {
        navigate('/checkout')
      } else {
        notify.success('Added to your cart')
      }
    } catch (error) {
      notify.error(error)
    }
  }

  const handleWishlist = async () => {
    if (!isAuthenticated) return requireLogin()
    if (!productId) return

    const wasWishlisted = wishlistIds.includes(productId)
    try {
      await toggleWishlist(productId).unwrap()
      notify.success(wasWishlisted ? 'Removed from wishlist' : 'Saved to your wishlist')
    } catch (error) {
      notify.error(error)
    }
  }

  if (isLoading) return <PageLoader label="Loading product…" />

  if (isError || !product) {
    return (
      <Container maxWidth="xl" sx={{ py: 6 }}>
        <EmptyState
          icon={<SearchOffRoundedIcon />}
          title="Product not found"
          description="This product may have been removed or the link is incorrect."
          actionLabel="Back to shop"
          onAction={() => navigate('/shop')}
        />
      </Container>
    )
  }

  const isWishlisted = wishlistIds.includes(productId)

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
      <Breadcrumbs
        separator={<NavigateNextRoundedIcon fontSize="small" />}
        sx={{ mb: 3 }}
        aria-label="breadcrumb"
      >
        <Link component={RouterLink} to="/" underline="hover" color="inherit" variant="body2">
          Home
        </Link>
        {product.categoryName && (
          <Link
            component={RouterLink}
            to={`/shop?categoryId=${encodeURIComponent(product.categoryId || '')}`}
            underline="hover"
            color="inherit"
            variant="body2"
          >
            {product.categoryName}
          </Link>
        )}
        <Typography variant="body2" color="text.primary" fontWeight={600}>
          {product.name}
        </Typography>
      </Breadcrumbs>

      <Grid container spacing={{ xs: 3, md: 5 }}>
        {/* ------------------------------------------------------- gallery */}
        <Grid item xs={12} md={6}>
          <Stack spacing={2}>
            <Card
              component={motion.div}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              sx={{
                position: 'relative',
                overflow: 'hidden',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04),
                '&:hover img': { transform: 'scale(1.35)' },
              }}
            >
              <Box sx={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden' }}>
                <Box
                  component="img"
                  key={gallery[activeImage] || 'placeholder'}
                  src={gallery[activeImage]}
                  alt={product.name}
                  onError={(event) => handleImageError(event, product.slug || product.name)}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform .6s cubic-bezier(.2,.8,.2,1)',
                  }}
                />

                <Stack spacing={0.75} sx={{ position: 'absolute', top: 14, left: 14 }}>
                  {discount > 0 && (
                    <Chip label={`-${discount}%`} color="error" sx={{ fontWeight: 700 }} />
                  )}
                  {product.isFeatured && (
                    <Chip label="Featured" color="secondary" sx={{ fontWeight: 700 }} />
                  )}
                </Stack>
              </Box>
            </Card>

            {gallery.length > 1 && (
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ overflowX: 'auto', pb: 0.5 }}
              >
                {gallery.map((image, index) => (
                  <Box
                    key={`${image}-${index}`}
                    component="button"
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                    sx={(theme) => ({
                      width: 78,
                      height: 78,
                      flexShrink: 0,
                      p: 0,
                      borderRadius: 2.5,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      background: 'none',
                      border: `2px solid ${
                        index === activeImage ? theme.palette.primary.main : theme.palette.divider
                      }`,
                      transition: 'border-color .2s ease, transform .2s ease',
                      '&:hover': { transform: 'translateY(-2px)' },
                    })}
                  >
                    <Box
                      component="img"
                      src={image}
                      alt=""
                      loading="lazy"
                      onError={(event) => handleImageError(event, `${product.slug}-${index}`)}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </Box>
                ))}
              </Stack>
            )}
          </Stack>
        </Grid>

        {/* --------------------------------------------------------- detail */}
        <Grid item xs={12} md={6}>
          <Stack
            spacing={2}
            component={motion.div}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
          >
            {product.brand && (
              <Typography
                variant="overline"
                sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '.14em' }}
              >
                {product.brand}
              </Typography>
            )}

            <Typography
              variant="h4"
              fontWeight={800}
              sx={{ fontSize: { xs: '1.5rem', md: '2.1rem' }, lineHeight: 1.2 }}
            >
              {product.name}
            </Typography>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              <Rating value={averageRating} precision={0.1} readOnly size="small" />
              <Typography variant="body2" color="text.secondary">
                {averageRating.toFixed(1)} · {product.ratingCount || totalReviews || 0} review
                {(product.ratingCount || totalReviews) === 1 ? '' : 's'}
              </Typography>
              {product.sku && (
                <Typography variant="caption" color="text.secondary">
                  SKU: {product.sku}
                </Typography>
              )}
            </Stack>

            <Stack direction="row" spacing={1.5} alignItems="baseline" flexWrap="wrap" useFlexGap>
              <Typography variant="h3" fontWeight={800} sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
                {formatCurrency(product.price)}
              </Typography>
              {product.compareAtPrice > product.price && (
                <Typography
                  variant="h6"
                  color="text.secondary"
                  sx={{ textDecoration: 'line-through', fontWeight: 500 }}
                >
                  {formatCurrency(product.compareAtPrice)}
                </Typography>
              )}
              {discount > 0 && (
                <Chip label={`Save ${discount}%`} color="success" size="small" sx={{ fontWeight: 700 }} />
              )}
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              {outOfStock ? (
                <Chip label="Out of stock" color="error" variant="outlined" size="small" />
              ) : (
                <Chip
                  icon={<CheckCircleRoundedIcon />}
                  label={`In stock (${stock} left)`}
                  color="success"
                  variant="outlined"
                  size="small"
                />
              )}
              {product.soldCount > 0 && (
                <Typography variant="caption" color="text.secondary">
                  {product.soldCount} sold
                </Typography>
              )}
            </Stack>

            {product.shortDescription && (
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {product.shortDescription}
              </Typography>
            )}

            <Divider />

            {/* quantity + actions */}
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="body2" fontWeight={600}>
                Quantity
              </Typography>
              <Stack
                direction="row"
                alignItems="center"
                sx={(theme) => ({
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 3,
                  overflow: 'hidden',
                })}
              >
                <IconButton
                  size="small"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || outOfStock}
                  aria-label="Decrease quantity"
                >
                  <RemoveRoundedIcon fontSize="small" />
                </IconButton>
                <Typography sx={{ minWidth: 40, textAlign: 'center', fontWeight: 700 }}>
                  {quantity}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  disabled={quantity >= maxQty || outOfStock}
                  aria-label="Increase quantity"
                >
                  <AddRoundedIcon fontSize="small" />
                </IconButton>
              </Stack>
              {!outOfStock && stock <= 5 && (
                <Typography variant="caption" color="warning.main" fontWeight={600}>
                  Only {stock} left — order soon
                </Typography>
              )}
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="stretch">
              <Button
                fullWidth
                size="large"
                variant="contained"
                startIcon={<ShoppingCartRoundedIcon />}
                disabled={outOfStock || adding}
                onClick={() => handleAddToCart()}
              >
                {adding ? 'Adding…' : 'Add to cart'}
              </Button>
              <Button
                fullWidth
                size="large"
                variant="outlined"
                startIcon={<BoltRoundedIcon />}
                disabled={outOfStock || adding}
                onClick={() => handleAddToCart({ thenCheckout: true })}
              >
                Buy now
              </Button>
              <Tooltip title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}>
                <Box>
                  <IconButton
                    onClick={handleWishlist}
                    disabled={toggling}
                    sx={(theme) => ({
                      height: '100%',
                      minWidth: 52,
                      borderRadius: 3,
                      border: `1px solid ${theme.palette.divider}`,
                    })}
                    aria-label="Toggle wishlist"
                  >
                    {isWishlisted ? (
                      <FavoriteRoundedIcon color="error" />
                    ) : (
                      <FavoriteBorderRoundedIcon />
                    )}
                  </IconButton>
                </Box>
              </Tooltip>
            </Stack>

            {/* perks */}
            <Grid container spacing={1.5} sx={{ pt: 1 }}>
              {PERKS.map((perk) => (
                <Grid item xs={12} sm={4} key={perk.title}>
                  <Stack
                    direction="row"
                    spacing={1.25}
                    alignItems="center"
                    sx={(theme) => ({
                      p: 1.25,
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.primary.main, 0.06),
                    })}
                  >
                    <Box sx={{ color: 'primary.main', display: 'flex' }}>{perk.icon}</Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" fontWeight={700} display="block" noWrap>
                        {perk.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {perk.text}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
              ))}
            </Grid>

            {product.tags && product.tags.length > 0 && (
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ pt: 1 }}>
                {product.tags.map((tag) => (
                  <Chip key={tag} label={tag} size="small" variant="outlined" />
                ))}
              </Stack>
            )}
          </Stack>
        </Grid>
      </Grid>

      {/* ------------------------------------------------------------- tabs */}
      <Card sx={{ mt: { xs: 5, md: 7 } }}>
        <Tabs
          value={tab}
          onChange={(_event, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ px: 1, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Description" />
          <Tab label="Specifications" />
          <Tab label={`Reviews (${totalReviews})`} />
        </Tabs>

        <Box sx={{ p: { xs: 2.5, md: 4 } }}>
          {tab === 0 && (
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ whiteSpace: 'pre-line', lineHeight: 1.8, maxWidth: 900 }}
            >
              {product.description || product.shortDescription || 'No description available for this product.'}
            </Typography>
          )}

          {tab === 1 &&
            (specs.length === 0 ? (
              <EmptyState
                dense
                title="No specifications listed"
                description="The seller hasn't provided technical details for this product yet."
              />
            ) : (
              <Table size="small" sx={{ maxWidth: 720 }}>
                <TableBody>
                  {specs.map(([key, value]) => (
                    <TableRow key={key}>
                      <TableCell
                        sx={{
                          fontWeight: 700,
                          width: '38%',
                          color: 'text.secondary',
                          border: 0,
                          borderBottom: 1,
                          borderColor: 'divider',
                        }}
                      >
                        {key}
                      </TableCell>
                      <TableCell sx={{ border: 0, borderBottom: 1, borderColor: 'divider' }}>
                        {typeof value === 'object' && value !== null
                          ? JSON.stringify(value)
                          : String(value)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ))}

          {tab === 2 && (
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Stack spacing={2}>
                  <Card
                    variant="outlined"
                    sx={(theme) => ({
                      p: 2.5,
                      textAlign: 'center',
                      background: `linear-gradient(135deg, ${alpha(
                        theme.palette.primary.main,
                        0.08,
                      )}, ${alpha(theme.palette.secondary.main, 0.08)})`,
                    })}
                  >
                    <Typography variant="h2" fontWeight={800} sx={{ fontSize: '3rem' }}>
                      {averageRating.toFixed(1)}
                    </Typography>
                    <Rating
                      value={averageRating}
                      precision={0.1}
                      readOnly
                      sx={{ my: 0.5 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Based on {totalReviews} review{totalReviews === 1 ? '' : 's'}
                    </Typography>
                  </Card>

                  <Stack spacing={0.75}>
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = Number(breakdown[star] ?? breakdown[String(star)] ?? 0)
                      const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0
                      return (
                        <Stack key={star} direction="row" spacing={1.25} alignItems="center">
                          <Typography variant="caption" sx={{ width: 28, flexShrink: 0 }}>
                            {star}★
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={percent}
                            sx={{ flexGrow: 1 }}
                            color="warning"
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ width: 28, textAlign: 'right', flexShrink: 0 }}
                          >
                            {count}
                          </Typography>
                        </Stack>
                      )
                    })}
                  </Stack>

                  {isAuthenticated ? (
                    <ReviewForm productId={productId} />
                  ) : (
                    <Card variant="outlined" sx={{ p: 2.5, textAlign: 'center' }}>
                      <RateReviewRoundedIcon color="primary" />
                      <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 1 }}>
                        Share your experience
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                        Sign in to write a review for this product.
                      </Typography>
                      <Button
                        variant="contained"
                        component={RouterLink}
                        to="/login"
                        state={{ from: `/product/${slug}` }}
                      >
                        Sign in
                      </Button>
                    </Card>
                  )}
                </Stack>
              </Grid>

              <Grid item xs={12} md={8}>
                {reviewsLoading ? (
                  <ListSkeleton rows={4} height={110} />
                ) : reviewList.length === 0 ? (
                  <EmptyState
                    dense
                    icon={<RateReviewRoundedIcon />}
                    title="No reviews yet"
                    description="Be the first to share what you think about this product."
                  />
                ) : (
                  <Stack spacing={2.5} divider={<Divider flexItem />}>
                    {reviewList.map((review) => (
                      <Stack key={review.id} direction="row" spacing={2}>
                        <Avatar
                          src={review.userAvatar || undefined}
                          alt={review.userName}
                          sx={{ width: 44, height: 44 }}
                        >
                          {initials(review.userName)}
                        </Avatar>
                        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            flexWrap="wrap"
                            useFlexGap
                          >
                            <Typography variant="subtitle2" fontWeight={700}>
                              {review.userName || 'Anonymous'}
                            </Typography>
                            {review.isVerifiedPurchase && (
                              <Chip
                                icon={<VerifiedRoundedIcon />}
                                label="Verified purchase"
                                size="small"
                                color="success"
                                variant="outlined"
                              />
                            )}
                            <Typography variant="caption" color="text.secondary">
                              {formatDate(review.createdAt)}
                            </Typography>
                          </Stack>

                          <Rating
                            value={Number(review.rating) || 0}
                            readOnly
                            size="small"
                            sx={{ mt: 0.5 }}
                          />

                          {review.title && (
                            <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 0.5 }}>
                              {review.title}
                            </Typography>
                          )}

                          {review.comment && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{ mt: 0.5, lineHeight: 1.7 }}
                            >
                              {review.comment}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Grid>
            </Grid>
          )}
        </Box>
      </Card>

      {/* --------------------------------------------------------- related */}
      {relatedProducts.length > 0 && (
        <Box sx={{ mt: { xs: 6, md: 9 } }}>
          <SectionHeading
            eyebrow="Keep exploring"
            title="You may also like"
            subtitle="Shoppers who viewed this product also considered these."
          />
          <Grid container spacing={2.5}>
            {relatedProducts.map((related, index) => (
              <Grid item xs={6} sm={6} md={4} lg={3} key={related.id}>
                <ProductCard product={related} wishlistIds={wishlistIds} index={index} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  )
}
