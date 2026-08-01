import { useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded'
import EmailRoundedIcon from '@mui/icons-material/EmailRounded'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import LoginRoundedIcon from '@mui/icons-material/LoginRounded'
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'

import { useLoginMutation } from '../../features/api/authApi'
import { credentialsUpdated } from '../../features/auth/authSlice'
import { useNotify } from '../../hooks/useNotify'
import { errorMessage } from '../../app/apiClient'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const DEMO_ACCOUNTS = [
  {
    label: 'Admin',
    email: 'admin@shopsphere.com',
    password: 'Admin@123',
    icon: <AdminPanelSettingsRoundedIcon fontSize="small" />,
  },
  {
    label: 'Customer',
    email: 'customer@shopsphere.com',
    password: 'Customer@123',
    icon: <PersonOutlineRoundedIcon fontSize="small" />,
  },
]

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const notify = useNotify()

  const [login, { isLoading }] = useLoginMutation()

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [needsVerification, setNeedsVerification] = useState(false)

  const handleChange = (field) => (event) => {
    const { value } = event.target
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const next = {}
    if (!values.email.trim()) next.email = 'Email is required'
    else if (!EMAIL_RE.test(values.email.trim())) next.email = 'Enter a valid email address'
    if (!values.password) next.password = 'Password is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const fillDemo = (account) => {
    setValues({ email: account.email, password: account.password })
    setErrors({})
    setNeedsVerification(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    try {
      const result = await login({
        email: values.email.trim(),
        password: values.password,
      }).unwrap()

      dispatch(credentialsUpdated(result))
      notify.success(`Welcome back, ${result?.user?.fullName || 'shopper'}!`)

      const from = location.state?.from
      if (from) navigate(from, { replace: true })
      else if (result?.user?.role === 'Admin') navigate('/admin', { replace: true })
      else navigate('/', { replace: true })
    } catch (e) {
      const message = errorMessage(e)
      setNeedsVerification(/verif/i.test(message))
      notify.error(e)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Welcome back
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Sign in to track your orders, save favourites and check out faster.
      </Typography>

      <Stack spacing={2.25}>
        <TextField
          label="Email"
          type="email"
          value={values.email}
          onChange={handleChange('email')}
          error={Boolean(errors.email)}
          helperText={errors.email || ' '}
          autoComplete="email"
          autoFocus
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <EmailRoundedIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />

        <TextField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={values.password}
          onChange={handleChange('password')}
          error={Boolean(errors.password)}
          helperText={errors.password || ' '}
          autoComplete="current-password"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockRoundedIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword((prev) => !prev)}
                  edge="end"
                  size="small"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <VisibilityOffRoundedIcon fontSize="small" />
                  ) : (
                    <VisibilityRoundedIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Stack>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: -0.5, mb: 2 }}>
        <Link component={RouterLink} to="/forgot-password" variant="body2" underline="hover">
          Forgot password?
        </Link>
      </Box>

      {needsVerification && (
        <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
          This account is not verified yet.{' '}
          <Link component={RouterLink} to="/verify-otp" underline="hover" fontWeight={700}>
            Verify your email
          </Link>{' '}
          to continue.
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isLoading}
        startIcon={
          isLoading ? <CircularProgress size={18} color="inherit" /> : <LoginRoundedIcon />
        }
        sx={{ py: 1.2, borderRadius: 2, fontWeight: 700 }}
      >
        {isLoading ? 'Signing in…' : 'Sign in'}
      </Button>

      <Alert
        severity="info"
        variant="outlined"
        icon={false}
        sx={{ mt: 3, borderRadius: 2, '& .MuiAlert-message': { width: '100%' } }}
      >
        <AlertTitle sx={{ fontSize: 13, fontWeight: 700, mb: 0.5 }}>Demo accounts</AlertTitle>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.25 }}>
          One click fills the form — nothing is sent until you press Sign in.
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          {DEMO_ACCOUNTS.map((account) => (
            <Button
              key={account.email}
              onClick={() => fillDemo(account)}
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={account.icon}
              disabled={isLoading}
              sx={{ flex: 1, borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              {account.label}
            </Button>
          ))}
        </Stack>
      </Alert>

      <Divider sx={{ my: 3 }} />

      <Typography variant="body2" color="text.secondary" align="center">
        New to ShopSphere?{' '}
        <Link component={RouterLink} to="/register" underline="hover" fontWeight={700}>
          Create an account
        </Link>
      </Typography>
    </Box>
  )
}
