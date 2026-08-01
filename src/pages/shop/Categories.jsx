import { Link as RouterLink } from 'react-router-dom'
import {
  Box,
  Card,
  Chip,
  Container,
  Grid,
  Skeleton,
  Stack,
  Typography,
  alpha,
} from '@mui/material'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { motion } from 'framer-motion'

import SectionHeading from '../../components/common/SectionHeading'
import EmptyState from '../../components/common/EmptyState'
import { handleImageError, truncate } from '../../utils/format'
import { useGetCategoriesQuery } from '../../features/api/catalogApi'

export default function Categories() {
  const { data, isLoading, isError, refetch } = useGetCategoriesQuery()
  const categories = data || []

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 7 } }}>
      <SectionHeading
        eyebrow="Explore"
        title="All categories"
        subtitle="Every corner of the ShopSphere catalogue, neatly organised. Pick a shelf and start browsing."
        actionLabel="Browse everything"
        actionTo="/shop"
      />

      {isLoading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={index}>
              <Card sx={{ overflow: 'hidden' }}>
                <Skeleton variant="rectangular" height={220} />
                <Box sx={{ p: 2 }}>
                  <Skeleton width="60%" height={26} />
                  <Skeleton width="90%" height={18} />
                  <Skeleton width="40%" height={18} />
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : isError ? (
        <EmptyState
          icon={<CategoryRoundedIcon />}
          title="We couldn't load the categories"
          description="Something went wrong while fetching the catalogue. Please try again."
          actionLabel="Retry"
          onAction={refetch}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<CategoryRoundedIcon />}
          title="No categories yet"
          description="Once the catalogue is populated, every category will appear right here."
        />
      ) : (
        <Grid container spacing={3}>
          {categories.map((category, index) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={category.id}>
              <Card
                component={motion.div}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.38, delay: Math.min(index * 0.05, 0.35) }}
                sx={{
                  height: '100%',
                  overflow: 'hidden',
                  transition: 'transform .28s ease, box-shadow .28s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: (theme) =>
                      theme.palette.mode === 'light'
                        ? '0 22px 48px rgba(15,23,42,.16)'
                        : '0 22px 48px rgba(0,0,0,.6)',
                  },
                  '&:hover .cat-media img': { transform: 'scale(1.08)' },
                  '&:hover .cat-arrow': { transform: 'translateX(4px)', opacity: 1 },
                }}
              >
                <Box
                  component={RouterLink}
                  to={`/shop?categorySlug=${encodeURIComponent(category.slug)}`}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <Box
                    className="cat-media"
                    sx={{
                      position: 'relative',
                      height: { xs: 190, md: 220 },
                      overflow: 'hidden',
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                    }}
                  >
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
                        transition: 'transform .5s cubic-bezier(.2,.8,.2,1)',
                      }}
                    />

                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(to top, rgba(15,23,42,.86) 0%, rgba(15,23,42,.38) 45%, rgba(15,23,42,0) 78%)',
                      }}
                    />

                    <Chip
                      label={`${category.productCount || 0} products`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        bgcolor: alpha('#0f172a', 0.6),
                        color: '#fff',
                        backdropFilter: 'blur(6px)',
                        border: `1px solid ${alpha('#ffffff', 0.24)}`,
                      }}
                    />

                    <Typography
                      variant="h6"
                      fontWeight={800}
                      sx={{
                        position: 'absolute',
                        left: 16,
                        right: 16,
                        bottom: 14,
                        color: '#fff',
                        textShadow: '0 2px 12px rgba(0,0,0,.45)',
                      }}
                    >
                      {category.name}
                    </Typography>
                  </Box>

                  <Stack spacing={1} sx={{ p: 2.25, flexGrow: 1 }}>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ minHeight: 40, lineHeight: 1.5 }}
                    >
                      {truncate(category.description, 96) || 'Discover our full range in this category.'}
                    </Typography>

                    <Box sx={{ flexGrow: 1 }} />

                    <Stack direction="row" alignItems="center" spacing={0.75}>
                      <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                        Shop {category.name}
                      </Typography>
                      <ArrowForwardRoundedIcon
                        className="cat-arrow"
                        fontSize="small"
                        sx={{
                          color: 'primary.main',
                          opacity: 0.6,
                          transition: 'transform .25s ease, opacity .25s ease',
                        }}
                      />
                    </Stack>
                  </Stack>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}
