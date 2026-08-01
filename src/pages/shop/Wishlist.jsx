import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Box, Button, Card, Container, Grid, Stack, Typography } from '@mui/material'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'

import { useGetWishlistQuery } from '../../features/api/shopApi'
import { ProductGridSkeleton } from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import ProductCard from '../../components/product/ProductCard'

export default function Wishlist() {
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch } = useGetWishlistQuery()

  const products = useMemo(() => data || [], [data])
  const wishlistIds = useMemo(() => products.map((product) => product.id), [products])

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
        spacing={1.5}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.6rem', md: '2rem' } }}>
            My wishlist
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {isLoading
              ? 'Loading your saved products…'
              : products.length > 0
                ? `${products.length} saved product${products.length === 1 ? '' : 's'}`
                : 'Save products you love and find them here later.'}
          </Typography>
        </Box>

        <Button variant="outlined" onClick={() => navigate('/shop')} sx={{ flexShrink: 0 }}>
          Browse products
        </Button>
      </Stack>

      {isLoading ? (
        <ProductGridSkeleton count={8} />
      ) : isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error?.data?.message || 'We could not load your wishlist. Please try again.'}
        </Alert>
      ) : products.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FavoriteRoundedIcon />}
            title="Your wishlist is empty"
            description="Tap the heart on any product to keep it here for later."
            actionLabel="Browse products"
            onAction={() => navigate('/shop')}
          />
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {products.map((product, index) => (
            <Grid item xs={6} sm={6} md={4} lg={3} key={product.id}>
              <ProductCard product={product} wishlistIds={wishlistIds} index={index} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}
