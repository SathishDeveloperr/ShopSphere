import { Outlet, Link as RouterLink } from 'react-router-dom'
import { Box, Container, IconButton, Stack, Tooltip, Typography, alpha } from '@mui/material'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import { motion } from 'framer-motion'

import Logo from '../../components/layout/Logo'
import { useColorMode } from '../../theme/ColorModeProvider'

const HIGHLIGHTS = [
  { icon: <VerifiedUserRoundedIcon />, title: 'OTP verified accounts', text: 'Every sign-up is confirmed by a real one-time password.' },
  { icon: <BoltRoundedIcon />, title: 'Blazing fast catalogue', text: 'Cached responses keep browsing instant.' },
  { icon: <LocalShippingRoundedIcon />, title: 'Free delivery over ₹999', text: 'Track every order from confirmed to delivered.' },
]

export default function AuthLayout() {
  const { mode, toggle } = useColorMode()

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
      {/* ------------------------------ brand panel ------------------------------ */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '46%',
          maxWidth: 620,
          p: 6,
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(150deg,#4f46e5 0%,#7c3aed 48%,#a855f7 100%)',
          color: '#fff',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 460,
            height: 460,
            borderRadius: '50%',
            background: 'rgba(255,255,255,.09)',
            top: -160,
            right: -150,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 320,
            height: 320,
            borderRadius: '50%',
            background: 'rgba(255,255,255,.07)',
            bottom: -110,
            left: -80,
          }}
        />

        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ position: 'relative' }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '11px',
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'rgba(255,255,255,.18)',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 64 64" fill="none">
              <path d="M18 22h28l-3.2 20.5a3 3 0 0 1-3 2.5H24.2a3 3 0 0 1-3-2.5L18 22Z" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
              <path d="M25 22v-2.5a7 7 0 0 1 14 0V22" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </Box>
          <Typography variant="h6" fontWeight={800}>
            ShopSphere
          </Typography>
        </Stack>

        <Box sx={{ position: 'relative' }}>
          <Typography
            component={motion.h2}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            variant="h3"
            sx={{ mb: 2, fontSize: { md: '2.4rem', lg: '2.9rem' } }}
          >
            Everything you love,
            <br />
            delivered.
          </Typography>

          <Typography sx={{ opacity: 0.86, maxWidth: 420, mb: 5 }}>
            Join thousands of shoppers browsing a hand-picked catalogue across electronics, fashion,
            home, beauty, fitness and books.
          </Typography>

          <Stack spacing={2.5}>
            {HIGHLIGHTS.map((item, index) => (
              <Stack
                key={item.title}
                component={motion.div}
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: 0.15 + index * 0.12 }}
                direction="row"
                spacing={2}
                alignItems="flex-start"
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '12px',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'rgba(255,255,255,.16)',
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </Box>
                <Box>
                  <Typography fontWeight={700}>{item.title}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.82 }}>
                    {item.text}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Typography variant="caption" sx={{ opacity: 0.7, position: 'relative' }}>
          
        </Typography>
      </Box>

      {/* ------------------------------- form panel ------------------------------ */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2.5 }}>
          <Tooltip title="Back to store">
            <IconButton component={RouterLink} to="/">
              <ArrowBackRoundedIcon />
            </IconButton>
          </Tooltip>

          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Logo />
          </Box>

          <Tooltip title={mode === 'light' ? 'Dark mode' : 'Light mode'}>
            <IconButton onClick={toggle}>
              {mode === 'light' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
            </IconButton>
          </Tooltip>
        </Stack>

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 2,
            pb: 6,
          }}
        >
          <Container maxWidth="xs" disableGutters>
            <Box
              component={motion.div}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              sx={(theme) => ({
                p: { xs: 3, sm: 4 },
                borderRadius: 4,
                bgcolor: 'background.paper',
                border: `1px solid ${theme.palette.divider}`,
                boxShadow:
                  theme.palette.mode === 'light'
                    ? '0 18px 50px rgba(15,23,42,.08)'
                    : `0 18px 50px ${alpha('#000', 0.45)}`,
              })}
            >
              <Outlet />
            </Box>
          </Container>
        </Box>
      </Box>
    </Box>
  )
}
