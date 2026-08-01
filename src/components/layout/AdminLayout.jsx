import { Suspense, useState } from 'react'
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import GroupRoundedIcon from '@mui/icons-material/GroupRounded'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'

import Logo from './Logo'
import ScrollToTop from './ScrollToTop'
import { PageLoader } from '../common/Loader'
import { useAuth } from '../../hooks/useAuth'
import { useColorMode } from '../../theme/ColorModeProvider'
import { loggedOut } from '../../features/auth/authSlice'
import { initials } from '../../utils/format'

const DRAWER_WIDTH = 256

const NAV = [
  { label: 'Dashboard', to: '/admin', icon: <DashboardRoundedIcon />, end: true },
  { label: 'Products', to: '/admin/products', icon: <Inventory2RoundedIcon /> },
  { label: 'Categories', to: '/admin/categories', icon: <CategoryRoundedIcon /> },
  { label: 'Orders', to: '/admin/orders', icon: <ReceiptLongRoundedIcon /> },
  { label: 'Customers', to: '/admin/users', icon: <GroupRoundedIcon /> },
]

export default function AdminLayout() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user } = useAuth()
  const { mode, toggle } = useColorMode()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const signOut = () => {
    dispatch(loggedOut())
    navigate('/')
  }

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2.25 }}>
        <Logo />
        <Typography variant="caption" color="text.secondary" sx={{ pl: 0.5 }}>
          Admin console
        </Typography>
      </Box>
      <Divider />

      <List sx={{ px: 1.25, py: 1.5, flexGrow: 1 }}>
        {NAV.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.end}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.active': {
                bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
                color: 'primary.main',
                fontWeight: 700,
                '& .MuiListItemIcon-root': { color: 'primary.main' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
          </ListItemButton>
        ))}
      </List>

      <Divider />
      <List sx={{ px: 1.25, py: 1 }}>
        <ListItemButton component={RouterLink} to="/" sx={{ borderRadius: 2 }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <StorefrontRoundedIcon />
          </ListItemIcon>
          <ListItemText primary="Back to store" primaryTypographyProps={{ fontWeight: 600 }} />
        </ListItemButton>
        <ListItemButton onClick={signOut} sx={{ borderRadius: 2, color: 'error.main' }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <LogoutRoundedIcon color="error" />
          </ListItemIcon>
          <ListItemText primary="Sign out" primaryTypographyProps={{ fontWeight: 600 }} />
        </ListItemButton>
      </List>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <ScrollToTop />

      <Box component="nav" sx={{ width: { lg: DRAWER_WIDTH }, flexShrink: { lg: 0 } }}>
        <Drawer
          variant={isDesktop ? 'permanent' : 'temporary'}
          open={isDesktop ? true : mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: (t) => `1px solid ${t.palette.divider}`,
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          sx={{
            bgcolor: (t) => alpha(t.palette.background.default, 0.85),
            backdropFilter: 'blur(12px)',
            borderBottom: (t) => `1px solid ${t.palette.divider}`,
          }}
        >
          <Toolbar sx={{ gap: 1 }}>
            {!isDesktop && (
              <IconButton edge="start" onClick={() => setMobileOpen(true)}>
                <MenuRoundedIcon />
              </IconButton>
            )}

            <Typography variant="subtitle1" fontWeight={700}>
              ShopSphere Admin
            </Typography>

            <Box sx={{ flexGrow: 1 }} />

            <Tooltip title={mode === 'light' ? 'Dark mode' : 'Light mode'}>
              <IconButton onClick={toggle}>
                {mode === 'light' ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
              </IconButton>
            </Tooltip>

            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ ml: 1 }}>
              <Avatar src={user?.avatarUrl} sx={{ width: 34, height: 34, fontSize: 14 }}>
                {initials(user?.fullName)}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" fontWeight={700} lineHeight={1.2}>
                  {user?.fullName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Administrator
                </Typography>
              </Box>
            </Stack>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 } }}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </Box>
      </Box>
    </Box>
  )
}
