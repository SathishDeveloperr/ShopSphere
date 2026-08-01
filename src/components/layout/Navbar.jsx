import { useEffect, useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'

import { useColorMode } from '../../theme/ColorModeProvider'
import { useAuth } from '../../hooks/useAuth'
import { loggedOut } from '../../features/auth/authSlice'
import { setCartDrawer } from '../../features/ui/uiSlice'
import { useGetCartQuery, useGetWishlistQuery } from '../../features/api/shopApi'
import { useLogoutMutation } from '../../features/api/authApi'
import { initials } from '../../utils/format'
import Logo from './Logo'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Deals', to: '/shop?sortBy=price_asc' },
]

export default function Navbar() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { mode, toggle } = useColorMode()
  const { user, isAuthenticated, isAdmin } = useAuth()

  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)
  const [elevated, setElevated] = useState(false)

  const refreshToken = useSelector((state) => state.auth.refreshToken)
  const [logout] = useLogoutMutation()

  const { data: cart } = useGetCartQuery(undefined, { skip: !isAuthenticated })
  const { data: wishlist } = useGetWishlistQuery(undefined, { skip: !isAuthenticated })

  useEffect(() => {
    const onScroll = () => setElevated(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  const submitSearch = (event) => {
    event.preventDefault()
    const term = search.trim()
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop')
  }

  const handleLogout = async () => {
    setAnchorEl(null)
    try {
      if (refreshToken) await logout({ refreshToken }).unwrap()
    } catch {
      /* the local session is cleared regardless */
    }
    dispatch(loggedOut())
    navigate('/')
  }

  const cartCount = cart?.totalItems || 0
  const wishlistCount = wishlist?.length || 0

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          top: 0,
          backdropFilter: 'blur(14px)',
          bgcolor: (t) => alpha(t.palette.background.default, elevated ? 0.86 : 0.6),
          borderBottom: (t) => `1px solid ${elevated ? t.palette.divider : 'transparent'}`,
          transition: 'background-color .3s ease, border-color .3s ease',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, gap: 1.5 }}>
            {isMobile && (
              <IconButton edge="start" onClick={() => setDrawerOpen(true)} aria-label="Open menu">
                <MenuRoundedIcon />
              </IconButton>
            )}

            <Logo />

            {!isMobile && (
              <Stack direction="row" spacing={0.5} sx={{ ml: 2 }}>
                {NAV_LINKS.map((link) => {
                  const active = location.pathname === link.to.split('?')[0] && link.to !== '/shop?sortBy=price_asc'
                  return (
                    <Button
                      key={link.label}
                      component={RouterLink}
                      to={link.to}
                      color={active ? 'primary' : 'inherit'}
                      sx={{ fontWeight: active ? 700 : 500, px: 1.5 }}
                    >
                      {link.label}
                    </Button>
                  )
                })}
              </Stack>
            )}

            <Box sx={{ flexGrow: 1 }} />

            {!isMobile && (
              <Box component="form" onSubmit={submitSearch} sx={{ width: { md: 240, lg: 340 } }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search products, brands…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon fontSize="small" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 999, bgcolor: (t) => alpha(t.palette.text.primary, 0.04) },
                  }}
                />
              </Box>
            )}

            <Stack direction="row" spacing={0.5} alignItems="center">
              <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
                <IconButton onClick={toggle} aria-label="Toggle colour mode">
                  {mode === 'light' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
                </IconButton>
              </Tooltip>

              {isAuthenticated && (
                <Tooltip title="Wishlist">
                  <IconButton component={RouterLink} to="/wishlist" aria-label="Wishlist">
                    <Badge badgeContent={wishlistCount} color="secondary">
                      <FavoriteRoundedIcon />
                    </Badge>
                  </IconButton>
                </Tooltip>
              )}

              <Tooltip title="Cart">
                <IconButton
                  onClick={() => (isAuthenticated ? dispatch(setCartDrawer(true)) : navigate('/login'))}
                  aria-label="Cart"
                >
                  <Badge badgeContent={cartCount} color="primary">
                    <ShoppingCartRoundedIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {isAuthenticated ? (
                <>
                  <Tooltip title={user?.fullName || 'Account'}>
                    <IconButton onClick={(event) => setAnchorEl(event.currentTarget)} sx={{ ml: 0.5 }}>
                      <Avatar
                        src={user?.avatarUrl}
                        alt={user?.fullName}
                        sx={{ width: 34, height: 34, fontSize: 14, fontWeight: 700 }}
                      >
                        {initials(user?.fullName)}
                      </Avatar>
                    </IconButton>
                  </Tooltip>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    PaperProps={{ sx: { minWidth: 226, borderRadius: 2, mt: 1 } }}
                  >
                    <Box sx={{ px: 2, py: 1.25 }}>
                      <Typography variant="subtitle2" noWrap fontWeight={700}>
                        {user?.fullName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {user?.email}
                      </Typography>
                    </Box>
                    <Divider />

                    <MenuItem component={RouterLink} to="/account" onClick={() => setAnchorEl(null)}>
                      <ListItemIcon>
                        <PersonRoundedIcon fontSize="small" />
                      </ListItemIcon>
                      My profile
                    </MenuItem>
                    <MenuItem component={RouterLink} to="/orders" onClick={() => setAnchorEl(null)}>
                      <ListItemIcon>
                        <ReceiptLongRoundedIcon fontSize="small" />
                      </ListItemIcon>
                      My orders
                    </MenuItem>

                    {isAdmin && (
                      <MenuItem component={RouterLink} to="/admin" onClick={() => setAnchorEl(null)}>
                        <ListItemIcon>
                          <DashboardRoundedIcon fontSize="small" />
                        </ListItemIcon>
                        Admin panel
                      </MenuItem>
                    )}

                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                      <ListItemIcon>
                        <LogoutRoundedIcon fontSize="small" color="error" />
                      </ListItemIcon>
                      Sign out
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Stack direction="row" spacing={1} sx={{ ml: 0.5 }}>
                  {!isMobile && (
                    <Button component={RouterLink} to="/login" color="inherit">
                      Sign in
                    </Button>
                  )}
                  <Button component={RouterLink} to="/register" variant="contained" size="small">
                    Sign up
                  </Button>
                </Stack>
              )}
            </Stack>
          </Toolbar>

          {isMobile && (
            <Box component="form" onSubmit={submitSearch} sx={{ pb: 1.5 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search products, brands…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: 999, bgcolor: (t) => alpha(t.palette.text.primary, 0.05) },
                }}
              />
            </Box>
          )}
        </Container>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 268 }} role="presentation">
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 2 }}>
            <Logo />
            <IconButton onClick={() => setDrawerOpen(false)}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
          <Divider />
          <List>
            {NAV_LINKS.map((link) => (
              <ListItemButton key={link.label} component={RouterLink} to={link.to}>
                <ListItemIcon>
                  <StorefrontRoundedIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={link.label} />
              </ListItemButton>
            ))}
            <Divider sx={{ my: 1 }} />
            {isAuthenticated ? (
              <>
                <ListItemButton component={RouterLink} to="/account">
                  <ListItemIcon>
                    <PersonRoundedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="My profile" />
                </ListItemButton>
                <ListItemButton component={RouterLink} to="/orders">
                  <ListItemIcon>
                    <ReceiptLongRoundedIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="My orders" />
                </ListItemButton>
                {isAdmin && (
                  <ListItemButton component={RouterLink} to="/admin">
                    <ListItemIcon>
                      <DashboardRoundedIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText primary="Admin panel" />
                  </ListItemButton>
                )}
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutRoundedIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  <ListItemText primary="Sign out" primaryTypographyProps={{ color: 'error' }} />
                </ListItemButton>
              </>
            ) : (
              <ListItemButton component={RouterLink} to="/login">
                <ListItemIcon>
                  <PersonRoundedIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Sign in" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  )
}
