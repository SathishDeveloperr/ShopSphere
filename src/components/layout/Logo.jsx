import { Link as RouterLink } from 'react-router-dom'
import { Box, Stack, Typography } from '@mui/material'

export default function Logo({ to = '/', compact = false }) {
  return (
    <Stack
      component={RouterLink}
      to={to}
      direction="row"
      spacing={1.1}
      alignItems="center"
      sx={{ textDecoration: 'none', flexShrink: 0 }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '11px',
          display: 'grid',
          placeItems: 'center',
          background: 'linear-gradient(135deg,#6366f1,#a855f7)',
          boxShadow: '0 6px 16px rgba(99,102,241,.42)',
          flexShrink: 0,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path
            d="M18 22h28l-3.2 20.5a3 3 0 0 1-3 2.5H24.2a3 3 0 0 1-3-2.5L18 22Z"
            stroke="#fff"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M25 22v-2.5a7 7 0 0 1 14 0V22" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </Box>

      {!compact && (
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            letterSpacing: '-.03em',
            background: 'linear-gradient(135deg,#6366f1,#a855f7)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            display: { xs: 'none', sm: 'block' },
          }}
        >
          ShopSphere
        </Typography>
      )}
    </Stack>
  )
}
