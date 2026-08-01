import { Link as RouterLink } from 'react-router-dom'
import { Box, Container, Divider, Grid, Link, Stack, Typography, alpha } from '@mui/material'
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded'
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded'
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded'
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded'
import Logo from './Logo'

const PERKS = [
  { icon: <LocalShippingRoundedIcon />, title: 'Free delivery', text: 'On every order above ₹999' },
  { icon: <AutorenewRoundedIcon />, title: '7-day returns', text: 'No-questions-asked policy' },
  { icon: <VerifiedUserRoundedIcon />, title: 'Secure checkout', text: 'JWT protected, encrypted' },
  { icon: <SupportAgentRoundedIcon />, title: '24/7 support', text: 'We are always one call away' },
]

const LINK_GROUPS = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: '/shop' },
      { label: 'Categories', to: '/categories' },
      { label: 'Best sellers', to: '/shop?sortBy=popular' },
      { label: 'Top rated', to: '/shop?sortBy=rating' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
      { label: 'My orders', to: '/orders' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/' },
      { label: 'Careers', to: '/' },
      { label: 'Privacy policy', to: '/' },
      { label: 'Terms of service', to: '/' },
    ],
  },
]

export default function Footer() {
  return (
    <Box component="footer" sx={{ mt: 10 }}>
      <Box
        sx={(theme) => ({
          py: 5,
          bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'light' ? 0.05 : 0.09),
          borderTop: `1px solid ${theme.palette.divider}`,
        })}
      >
        <Container maxWidth="xl">
          <Grid container spacing={3}>
            {PERKS.map((perk) => (
              <Grid item xs={6} md={3} key={perk.title}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Box
                    sx={(theme) => ({
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                      display: 'grid',
                      placeItems: 'center',
                      bgcolor: 'background.paper',
                      color: theme.palette.primary.main,
                      boxShadow: '0 4px 14px rgba(15,23,42,.08)',
                      flexShrink: 0,
                    })}
                  >
                    {perk.icon}
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {perk.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {perk.text}
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box sx={{ bgcolor: 'background.paper', borderTop: (t) => `1px solid ${t.palette.divider}` }}>
        <Container maxWidth="xl" sx={{ py: 6 }}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Logo />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, maxWidth: 330 }}>
                A full-stack e-commerce demo built for learning purposes. Explore the code, understand the architecture, and use it as a foundation for your own projects.
              </Typography>
            </Grid>

            {LINK_GROUPS.map((group) => (
              <Grid item xs={6} sm={4} md={2.6} key={group.title}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                  {group.title}
                </Typography>
                <Stack spacing={1}>
                  {group.links.map((link) => (
                    <Link
                      key={link.label}
                      component={RouterLink}
                      to={link.to}
                      variant="body2"
                      color="text.secondary"
                      underline="hover"
                    >
                      {link.label}
                    </Link>
                  ))}
                </Stack>
              </Grid>
            ))}
          </Grid>

          <Divider sx={{ my: 4 }} />

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="caption" color="text.secondary">
              © {new Date().getFullYear()} ShopSphere. Built for demonstration purposes.
            </Typography>
            <Typography variant="caption" color="text.secondary">
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  )
}
