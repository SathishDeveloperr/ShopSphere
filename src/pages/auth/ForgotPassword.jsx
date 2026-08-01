import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  InputAdornment,
  Link,
  TextField,
  Typography,
} from '@mui/material'
import EmailRoundedIcon from '@mui/icons-material/EmailRounded'
import LockResetRoundedIcon from '@mui/icons-material/LockResetRounded'

import { useForgotPasswordMutation } from '../../features/api/authApi'
import { verificationRequested } from '../../features/auth/authSlice'
import { useNotify } from '../../hooks/useNotify'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function ForgotPassword() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const notify = useNotify()

  const [forgotPassword, { isLoading }] = useForgotPasswordMutation()

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmed = email.trim()
    if (!trimmed) {
      setError('Email is required')
      return
    }
    if (!EMAIL_RE.test(trimmed)) {
      setError('Enter a valid email address')
      return
    }
    setError('')

    try {
      const result = await forgotPassword({ email: trimmed }).unwrap()

      dispatch(
        verificationRequested({
          email: trimmed,
          purpose: 'ResetPassword',
          message: result?.message,
          devOtp: result?.devOtp,
          expiresInSeconds: result?.expiresInSeconds,
        }),
      )
      notify.success(result?.message || 'We sent you a 6-digit code.')
      navigate('/verify-otp')
    } catch (e) {
      notify.error(e)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Forgot your password?
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        No problem. Tell us the email on your account and we will send a 6-digit code. Enter it on the
        next screen and you can pick a new password straight away.
      </Typography>

      <TextField
        label="Email"
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value)
          if (error) setError('')
        }}
        error={Boolean(error)}
        helperText={error || ' '}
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

      <Alert severity="info" variant="outlined" sx={{ mt: 1, mb: 2.5, borderRadius: 2 }}>
        The code is valid for a few minutes only. If it does not show up, check your spam folder and
        then request a fresh one.
      </Alert>

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isLoading}
        startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <LockResetRoundedIcon />}
        sx={{ py: 1.2, borderRadius: 2, fontWeight: 700 }}
      >
        {isLoading ? 'Sending code…' : 'Send reset code'}
      </Button>

      <Divider sx={{ my: 3 }} />

      <Typography variant="body2" color="text.secondary" align="center">
        Remembered it?{' '}
        <Link component={RouterLink} to="/login" underline="hover" fontWeight={700}>
          Back to sign in
        </Link>
      </Typography>
    </Box>
  )
}
