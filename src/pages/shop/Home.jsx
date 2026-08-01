import { useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  Chip,
  Container,
  Grid,
  Skeleton,
  Stack,
  TextField,
  Typography,
  alpha,
} from '@mui/material'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import MarkEmailReadRoundedIcon from '@mui/icons-material/MarkEmailReadRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import WhatshotRoundedIcon from '@mui/icons-material/WhatshotRounded'
import { motion } from 'framer-motion'

import SectionHeading from '../../components/common/SectionHeading'
import ProductCard from '../../components/product/ProductCard'
import EmptyState from '../../components/common/EmptyState'
import { ProductGridSkeleton } from '../../components/common/Loader'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import { handleImageError } from '../../utils/format'
import {
  useGetBestSellersQuery,
  useGetCategoriesQuery,
  useGetFeaturedProductsQuery,
} from '../../features/api/catalogApi'
import { useGetWishlistQuery } from '../../features/api/shopApi'

const TRUST_TILES = [
  {
    icon: <LocalShippingRoundedIcon />,
    title: 'Free delivery',
    text: 'On every order above ₹499',
  },
  {
    icon: <AutorenewRoundedIcon />,
    title: '7-day returns',
    text: 'No-questions-asked refunds',
  },
  {
    icon: <VerifiedUserRoundedIcon />,
    title: 'Secure payments',
    text: 'UPI, cards & net banking',
  },
  {
    icon: <SupportAgentRoundedIcon />,
    title: 'Always-on support',
    text: 'Real humans, 24×7',
  },
]

const HERO_COLLAGE = [
  { seed: 'shopsphere-hero-sneaker', top: '6%', left: '4%', size: 148, delay: 0 },
  { seed: 'shopsphere-hero-watch', top: '44%', left: '0%', size: 116, delay: 0.5 },
  { seed: 'shopsphere-hero-camera', top: '0%', left: '52%', size: 132, delay: 1 },
  { seed: 'shopsphere-hero-headphones', top: '46%', left: '46%', size: 172, delay: 1.5 },
]

function Blob({ sx, delay = 0 }) {
  return (
    <Box
      component={motion.div}
      aria-hidden
      animate={{ y: [0, -26, 0], x: [0, 16, 0], scale: [1, 1.08, 1] }}
      transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay }}
      sx={{
        position: 'absolute',
        borderRadius: '50%',
        filter: 'blur(70px)',
        pointerEvents: 'none',
        ...sx,
      }}
    />
  )
}

export default function Home() {
  const notify = useNotify()
  const { isAuthenticated } = useAuth()
  const [email, setEmail] = useState('')

  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery()
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProductsQuery(8)
  const { data: bestSellers, isLoading: bestSellersLoading } = useGetBestSellersQuery(8)
  const { data: wishlist } = useGetWishlistQuery(undefined, { skip: !isAuthenticated })

  const wishlistIds = (wishlist || []).map((p) => p.id)
  const categoryList = categories || []
  const featuredList = featured || []
  const bestSellerList = bestSellers || []

  const handleSubscribe = (event) => {
    event.preventDefault()
    const value = email.trim()
    if (!value || !value.includes('@')) {
      notify.warning('Please enter a valid email address.')
      return
    }
    notify.success(`You're on the list — we'll write to ${value} soon!`)
    setEmail('')
  }

  return (
    <Box>
      {/* ---------------------------------------------------------------- hero */}
      <Box
        sx={(theme) => ({
          position: 'relative',
          overflow: 'hidden',
          color: '#fff',
          background:
            theme.palette.mode === 'light'
              ? 'linear-gradient(135deg, #4338ca 0%, #6d28d9 48%, #a855f7 100%)'
              : 'linear-gradient(135deg, #1e1b4b 0%, #312e81 48%, #4c1d95 100%)',
          pt: { xs: 8, md: 12 },
          pb: { xs: 10, md: 14 },
        })}
      >
        <Blob
          sx={{
            width: 380,
            height: 380,
            top: -120,
            right: -80,
            bgcolor: alpha('#f0abfc', 0.5),
          }}
        />
        <Blob
          delay={2}
          sx={{ width: 320, height: 320, bottom: -140, left: -60, bgcolor: alpha('#38bdf8', 0.4) }}
        />
        <Blob
          delay={4}
          sx={{ width: 260, height: 260, top: '30%', left: '38%', bgcolor: alpha('#c084fc', 0.35) }}
        />

        <Container maxWidth="xl" sx={{ position: 'relative' }}>
          <Grid container spacing={{ xs: 6, md: 4 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Stack
                spacing={3}
                component={motion.div}
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                alignItems={{ xs: 'center', md: 'flex-start' }}
                sx={{ textAlign: { xs: 'center', md: 'left' } }}
              >
                <Chip
                  icon={<WhatshotRoundedIcon sx={{ color: '#fff !important' }} />}
                  label="New season drops every Friday"
                  sx={{
                    bgcolor: alpha('#ffffff', 0.18),
                    color: '#fff',
                    backdropFilter: 'blur(8px)',
                    border: `1px solid ${alpha('#ffffff', 0.28)}`,
                    px: 0.5,
                  }}
                />

                <Typography
                  variant="h1"
                  sx={{
                    fontWeight: 800,
                    lineHeight: 1.05,
                    letterSpacing: '-.03em',
                    fontSize: { xs: '2.5rem', sm: '3.25rem', md: '4rem' },
                  }}
                >
                  Everything you love,{' '}
                  <Box
                    component="span"
                    sx={{
                      background: 'linear-gradient(90deg, #fde68a, #f9a8d4)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}
                  >
                    delivered.
                  </Box>
                </Typography>

                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 400,
                    maxWidth: 520,
                    color: alpha('#ffffff', 0.86),
                    fontSize: { xs: '1rem', md: '1.15rem' },
                  }}
                >
                  Thousands of hand-picked products across electronics, fashion, home and more —
                  with lightning-fast shipping and a returns policy that actually respects you.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 1 }}>
                  <Button
                    component={RouterLink}
                    to="/shop"
                    size="large"
                    startIcon={<StorefrontRoundedIcon />}
                    sx={{
                      bgcolor: '#fff',
                      color: 'grey.900',
                      fontWeight: 700,
                      px: 3.5,
                      '&:hover': { bgcolor: alpha('#ffffff', 0.88) },
                    }}
                  >
                    Shop now
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/categories"
                    size="large"
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{
                      color: '#fff',
                      fontWeight: 700,
                      px: 3.5,
                      border: `1px solid ${alpha('#ffffff', 0.55)}`,
                      bgcolor: alpha('#ffffff', 0.08),
                      backdropFilter: 'blur(8px)',
                      '&:hover': {
                        bgcolor: alpha('#ffffff', 0.18),
                        border: `1px solid ${alpha('#ffffff', 0.8)}`,
                      },
                    }}
                  >
                    Explore categories
                  </Button>
                </Stack>

                <Stack
                  direction="row"
                  spacing={3}
                  sx={{ pt: 2, color: alpha('#ffffff', 0.82) }}
                  divider={
                    <Box sx={{ width: '1px', bgcolor: alpha('#ffffff', 0.28), alignSelf: 'stretch' }} />
                  }
                >
                  <Box>
                    <Typography variant="h5" fontWeight={800} color="#fff">
                      12k+
                    </Typography>
                    <Typography variant="caption">Products</Typography>
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight={800} color="#fff">
                      98%
                    </Typography>
                    <Typography variant="caption">Happy buyers</Typography>
                  </Box>
                  <Box>
                    <Typography variant="h5" fontWeight={800} color="#fff">
                      24h
                    </Typography>
                    <Typography variant="caption">Avg. dispatch</Typography>
                  </Box>
                </Stack>
              </Stack>
            </Grid>

            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  position: 'relative',
                  height: { xs: 320, sm: 400, md: 460 },
                  mx: 'auto',
                  maxWidth: 520,
                }}
              >
                {HERO_COLLAGE.map((item) => (
                  <Box
                    key={item.seed}
                    component={motion.div}
                    initial={{ opacity: 0, scale: 0.86, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: [0, -14, 0] }}
                    transition={{
                      opacity: { duration: 0.5, delay: item.delay * 0.2 },
                      scale: { duration: 0.5, delay: item.delay * 0.2 },
                      y: {
                        duration: 6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: item.delay,
                      },
                    }}
                    sx={{
                      position: 'absolute',
                      top: item.top,
                      left: item.left,
                      width: { xs: item.size * 0.72, md: item.size },
                      height: { xs: item.size * 0.72, md: item.size },
                      borderRadius: 5,
                      overflow: 'hidden',
                      border: `1px solid ${alpha('#ffffff', 0.4)}`,
                      boxShadow: '0 24px 60px rgba(15,23,42,.45)',
                      bgcolor: alpha('#ffffff', 0.12),
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    <Box
                      component="img"
                      src={`https://picsum.photos/seed/${item.seed}/500/500`}
                      alt=""
                      loading="lazy"
                      onError={(event) => handleImageError(event, item.seed)}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  </Box>
                ))}

                <Box
                  component={motion.div}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                  sx={{
                    position: 'absolute',
                    bottom: '4%',
                    right: '2%',
                    px: 2,
                    py: 1.25,
                    borderRadius: 3,
                    bgcolor: alpha('#0f172a', 0.55),
                    border: `1px solid ${alpha('#ffffff', 0.24)}`,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.75) }}>
                    Trending now
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} color="#fff">
                    Audio & wearables
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>

        <Box
          aria-hidden
          sx={(theme) => ({
            position: 'absolute',
            insetInline: 0,
            bottom: -1,
            height: 90,
            background: `linear-gradient(to bottom, transparent, ${theme.palette.background.default})`,
          })}
        />
      </Box>

      {/* -------------------------------------------------------- trust strip */}
      <Container maxWidth="xl" sx={{ mt: { xs: -5, md: -7 }, position: 'relative', zIndex: 2 }}>
        <Grid container spacing={2}>
          {TRUST_TILES.map((tile, index) => (
            <Grid item xs={6} md={3} key={tile.title}>
              <Card
                component={motion.div}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                sx={{ p: { xs: 2, md: 2.5 }, height: '100%' }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={(theme) => ({
                      width: 44,
                      height: 44,
                      flexShrink: 0,
                      borderRadius: 2.5,
                      display: 'grid',
                      placeItems: 'center',
                      color: theme.palette.primary.main,
                      background: `linear-gradient(135deg, ${alpha(
                        theme.palette.primary.main,
                        0.16,
                      )}, ${alpha(theme.palette.secondary.main, 0.16)})`,
                    })}
                  >
                    {tile.icon}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" fontWeight={700} noWrap>
                      {tile.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {tile.text}
                    </Typography>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* ---------------------------------------------------- categories rail */}
      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 9 } }}>
        <SectionHeading
          eyebrow="Browse"
          title="Shop by category"
          subtitle="From everyday essentials to the things you've been saving up for."
          actionLabel="All categories"
          actionTo="/categories"
        />

        {categoriesLoading ? (
          <Stack direction="row" spacing={2} sx={{ overflow: 'hidden' }}>
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton
                key={index}
                variant="rounded"
                sx={{ minWidth: 220, height: 150, borderRadius: 3, flexShrink: 0 }}
              />
            ))}
          </Stack>
        ) : categoryList.length === 0 ? (
          <EmptyState
            dense
            icon={<CategoryRoundedIcon />}
            title="No categories yet"
            description="Categories will show up here as soon as the catalogue is populated."
          />
        ) : (
          <Stack
            direction="row"
            spacing={2}
            sx={{
              overflowX: 'auto',
              pb: 1.5,
              scrollSnapType: 'x mandatory',
              '&::-webkit-scrollbar': { height: 8 },
              '&::-webkit-scrollbar-thumb': {
                borderRadius: 8,
                bgcolor: (theme) => alpha(theme.palette.text.primary, 0.18),
              },
            }}
          >
            {categoryList.map((category, index) => (
              <Card
                key={category.id}
                component={motion.div}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.32, delay: Math.min(index * 0.05, 0.3) }}
                sx={{
                  minWidth: { xs: 190, sm: 230 },
                  flexShrink: 0,
                  scrollSnapAlign: 'start',
                  overflow: 'hidden',
                  transition: 'transform .25s ease, box-shadow .25s ease',
                  '&:hover': { transform: 'translateY(-6px)' },
                  '&:hover img': { transform: 'scale(1.08)' },
                }}
              >
                <Box
                  component={RouterLink}
                  to={`/shop?categorySlug=${encodeURIComponent(category.slug)}`}
                  sx={{ display: 'block', position: 'relative' }}
                >
                  <Box sx={{ position: 'relative', height: 130, overflow: 'hidden' }}>
                    <Box
                      component="img"
                      src={category.imageUrl}
                      alt={category.name}
                      loading="lazy"
                      onError={(event) => handleImageError(event, category.slug || category.name)}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                        transition: 'transform .45s cubic-bezier(.2,.8,.2,1)',
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(to top, rgba(15,23,42,.78) 0%, rgba(15,23,42,.05) 70%)',
                      }}
                    />
                    <Box sx={{ position: 'absolute', left: 12, right: 12, bottom: 10 }}>
                      <Typography variant="subtitle2" fontWeight={800} color="#fff" noWrap>
                        {category.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: alpha('#ffffff', 0.82) }}>
                        {category.productCount || 0} products
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Card>
            ))}
          </Stack>
        )}
      </Container>

      {/* ------------------------------------------------------------ featured */}
      <Container maxWidth="xl" sx={{ pb: { xs: 6, md: 9 } }}>
        <SectionHeading
          eyebrow="Handpicked"
          title="Featured this week"
          subtitle="Editor-approved picks our shoppers keep coming back to."
          actionLabel="View all"
          actionTo="/shop?sortBy=popular"
        />

        {featuredLoading ? (
          <ProductGridSkeleton count={8} />
        ) : featuredList.length === 0 ? (
          <EmptyState
            dense
            icon={<StorefrontRoundedIcon />}
            title="Nothing featured right now"
            description="Check back soon — we refresh this shelf every week."
          />
        ) : (
          <Grid container spacing={2.5}>
            {featuredList.map((product, index) => (
              <Grid item xs={6} sm={6} md={4} lg={3} key={product.id}>
                <ProductCard product={product} wishlistIds={wishlistIds} index={index} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* -------------------------------------------------------- promo banner */}
      <Container maxWidth="xl" sx={{ pb: { xs: 6, md: 9 } }}>
        <Card
          component={motion.div}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            border: 'none',
            color: '#fff',
            background: 'linear-gradient(120deg, #4f46e5 0%, #7c3aed 55%, #db2777 100%)',
            px: { xs: 3, md: 6 },
            py: { xs: 4, md: 6 },
          }}
        >
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              width: 320,
              height: 320,
              right: -80,
              top: -120,
              borderRadius: '50%',
              bgcolor: alpha('#ffffff', 0.14),
            }}
          />
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              width: 220,
              height: 220,
              right: 120,
              bottom: -140,
              borderRadius: '50%',
              bgcolor: alpha('#ffffff', 0.1),
            }}
          />

          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={3}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
            sx={{ position: 'relative' }}
          >
            <Box>
              <Chip
                icon={<LocalOfferRoundedIcon sx={{ color: '#fff !important' }} />}
                label="First order offer"
                size="small"
                sx={{
                  bgcolor: alpha('#ffffff', 0.2),
                  color: '#fff',
                  mb: 1.5,
                  border: `1px solid ${alpha('#ffffff', 0.3)}`,
                }}
              />
              <Typography variant="h3" fontWeight={800} sx={{ fontSize: { xs: '1.75rem', md: '2.5rem' } }}>
                Get 10% off your first order
              </Typography>
              <Typography sx={{ mt: 1, color: alpha('#ffffff', 0.88), maxWidth: 520 }}>
                Apply the code at checkout and watch the total drop. Valid on everything, no minimum
                spend.
              </Typography>
            </Box>

            <Stack spacing={1.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
              <Box
                sx={{
                  px: 3,
                  py: 1.5,
                  borderRadius: 3,
                  border: `2px dashed ${alpha('#ffffff', 0.6)}`,
                  bgcolor: alpha('#ffffff', 0.12),
                  backdropFilter: 'blur(6px)',
                }}
              >
                <Typography
                  variant="h5"
                  fontWeight={900}
                  sx={{ letterSpacing: '.18em', whiteSpace: 'nowrap' }}
                >
                  WELCOME10
                </Typography>
              </Box>
              <Button
                component={RouterLink}
                to="/shop"
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{
                  bgcolor: '#fff',
                  color: 'grey.900',
                  fontWeight: 700,
                  '&:hover': { bgcolor: alpha('#ffffff', 0.86) },
                }}
              >
                Start shopping
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Container>

      {/* -------------------------------------------------------- best sellers */}
      <Container maxWidth="xl" sx={{ pb: { xs: 6, md: 9 } }}>
        <SectionHeading
          eyebrow="Crowd favourites"
          title="Best sellers"
          subtitle="The products flying off our shelves this month."
          actionLabel="See more"
          actionTo="/shop?sortBy=popular"
        />

        {bestSellersLoading ? (
          <ProductGridSkeleton count={8} />
        ) : bestSellerList.length === 0 ? (
          <EmptyState
            dense
            icon={<StorefrontRoundedIcon />}
            title="No best sellers yet"
            description="Once orders start rolling in, the top products will appear here."
          />
        ) : (
          <Grid container spacing={2.5}>
            {bestSellerList.map((product, index) => (
              <Grid item xs={6} sm={6} md={4} lg={3} key={product.id}>
                <ProductCard product={product} wishlistIds={wishlistIds} index={index} />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      {/* ----------------------------------------------------------- newsletter */}
      <Container maxWidth="xl" sx={{ pb: { xs: 8, md: 12 } }}>
        <Card
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          sx={(theme) => ({
            px: { xs: 3, md: 8 },
            py: { xs: 5, md: 7 },
            textAlign: 'center',
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(
              theme.palette.secondary.main,
              0.12,
            )})`,
          })}
        >
          <Stack spacing={2.5} alignItems="center">
            <Box
              sx={(theme) => ({
                width: 56,
                height: 56,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                color: theme.palette.primary.main,
                bgcolor: alpha(theme.palette.primary.main, 0.14),
              })}
            >
              <MarkEmailReadRoundedIcon />
            </Box>

            <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
              Never miss a drop
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 460 }}>
              Join the ShopSphere list for early access to launches, restocks and members-only
              pricing. One email a week, unsubscribe anytime.
            </Typography>

            <Stack
              component="form"
              onSubmit={handleSubscribe}
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              sx={{ width: '100%', maxWidth: 480, pt: 1 }}
            >
              <TextField
                fullWidth
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                inputProps={{ 'aria-label': 'Email address' }}
              />
              <Button type="submit" variant="contained" sx={{ flexShrink: 0, px: 3 }}>
                Subscribe
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Container>
    </Box>
  )
}
