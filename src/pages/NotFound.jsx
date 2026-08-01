import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Container, Stack, Typography } from '@mui/material'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import { motion } from 'framer-motion'

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: { xs: 10, md: 16 }, textAlign: 'center' }}>
      <Box component={motion.div} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: '6rem', md: '9rem' },
            background: 'linear-gradient(135deg,#6366f1,#a855f7)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          404
        </Typography>

        <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
          This page went shopping elsewhere
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 4 }}>
          The link you followed might be broken, or the page may have been moved.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
          <Button component={RouterLink} to="/" variant="contained" startIcon={<HomeRoundedIcon />}>
            Back home
          </Button>
          <Button component={RouterLink} to="/shop" variant="outlined" startIcon={<StorefrontRoundedIcon />}>
            Browse the shop
          </Button>
        </Stack>
      </Box>
    </Container>
  )
}
