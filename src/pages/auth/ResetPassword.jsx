import { useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  LinearProgress,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import EmailRoundedIcon from '@mui/icons-material/EmailRounded'
import PasswordRoundedIcon from '@mui/icons-material/PasswordRounded'
import LockResetRoundedIcon from '@mui/icons-material/LockResetRounded'
import MarkEmailReadRoundedIcon from '@mui/icons-material/MarkEmailReadRounded'

import { useResetPasswordMutation } from '../../features/api/authApi'
import { selectPendingVerification, verificationCleared } from '../../features/auth/authSlice'
import { useNotify } from '../../hooks/useNotify'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const STRENGTH_STEPS = [
  { label: 'Weak', color: 'error' },
  { label: 'Weak', color: 'error' },
  { label: 'Fair', color: 'warning' },
  { label: 'Good', color: 'info' },
  { label: 'Strong', color: 'success' },
]

const scorePassword = (password) => {
  if (!password) return 0
  let score = 0
  if (password.length >= 8) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1
  return score
}

const passwordError = (password) => {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'At least 8 characters'
  if (!/[A-Z]/.test(password)) return 'Add at least one uppercase letter'
  if (!/[a-z]/.test(password)) return 'Add at least one lowercase letter'
  if (!/[0-9]/.test(password)) return 'Add at least one number'
  return ''
}

export default function ResetPassword() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const notify = useNotify()
  const pending = useSelector(selectPendingVerification)

  const [resetPassword, { isLoading }] = useResetPasswordMutation()

  const pendingEmail = pending?.email || ''
  const pendingCode = pending?.code || ''
  const needsIdentity = !pendingEmail || !pendingCode

  const [values, setValues] = useState({
    email: pendingEmail,
    code: pendingCode,
    newPassword: '',
    confirmPassword: '',
  })
  const [touched, setTouched] = useState({})
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const errors = useMemo(() => {
    const next = {}
    if (needsIdentity) {
      if (!values.email.trim()) next.email = 'Email is required'
      else if (!EMAIL_RE.test(values.email.trim())) next.email = 'Enter a valid email address'

      if (!values.code.trim()) next.code = 'Verification code is required'
      else if (!/^[0-9]{6}$/.test(values.code.trim())) next.code = 'The code is exactly 6 digits'
    }
    next.newPassword = passwordError(values.newPassword)
    if (!values.confirmPassword) next.confirmPassword = 'Please confirm your password'
    else if (values.confirmPassword !== values.newPassword) next.confirmPassword = 'Passwords do not match'
    return Object.fromEntries(Object.entries(next).filter(([, value]) => value))
  }, [values, needsIdentity])

  const strength = scorePassword(values.newPassword)
  const strengthMeta = STRENGTH_STEPS[strength] || STRENGTH_STEPS[0]

  const handleChange = (field) => (event) => {
    const value = field === 'code' ? event.target.value.replace(/\D/g, '').slice(0, 6) : event.target.value
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  const handleBlur = (field) => () => setTouched((prev) => ({ ...prev, [field]: true }))

  const showError = (field) => Boolean(touched[field] && errors[field])

  const handleSubmit = async (event) => {
    event.preventDefault()

    setTouched({ email: true, code: true, newPassword: true, confirmPassword: true })
    if (Object.keys(errors).length > 0) return

    try {
      await resetPassword({
        email: (values.email || pendingEmail).trim(),
        code: (values.code || pendingCode).trim(),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      }).unwrap()

      dispatch(verificationCleared())
      notify.success('Password updated. You can sign in with your new password now.')
      navigate('/login', { replace: true })
    } catch (e) {
      notify.error(e)
    }
  }

  const passwordAdornment = (visible, toggle) => (
    <InputAdornment position="end">
      <IconButton
        onClick={toggle}
        edge="end"
        size="small"
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
      </IconButton>
    </InputAdornment>
  )

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        Set a new password
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Choose something you have not used before. You will be signed out everywhere else.
      </Typography>

      {!needsIdentity && (
        <Stack direction="row" spacing={1} sx={{ mb: 2.5 }}>
          <Chip
            icon={<MarkEmailReadRoundedIcon />}
            label={pendingEmail}
            size="small"
            variant="outlined"
            sx={{ maxWidth: '100%' }}
          />
          <Chip label="Code verified" size="small" color="success" variant="outlined" />
        </Stack>
      )}

      <Stack spacing={2}>
        {needsIdentity && (
          <>
            <Alert severity="info" variant="outlined" sx={{ borderRadius: 2 }}>
              We lost track of your reset request. Enter the email you used and the 6-digit code we
              sent you, or{' '}
              <Link component={RouterLink} to="/forgot-password" underline="hover" fontWeight={700}>
                request a new code
              </Link>
              .
            </Alert>

            <TextField
              label="Email"
              type="email"
              value={values.email}
              onChange={handleChange('email')}
              onBlur={handleBlur('email')}
              error={showError('email')}
              helperText={showError('email') ? errors.email : ' '}
              autoComplete="email"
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
              label="6-digit code"
              value={values.code}
              onChange={handleChange('code')}
              onBlur={handleBlur('code')}
              error={showError('code')}
              helperText={showError('code') ? errors.code : ' '}
              autoComplete="one-time-code"
              fullWidth
              inputProps={{
                inputMode: 'numeric',
                maxLength: 6,
                style: {
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  letterSpacing: '0.5em',
                  fontWeight: 700,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PasswordRoundedIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </>
        )}

        <Box>
          <TextField
            label="New password"
            type={showNew ? 'text' : 'password'}
            value={values.newPassword}
            onChange={handleChange('newPassword')}
            onBlur={handleBlur('newPassword')}
            error={showError('newPassword')}
            helperText={showError('newPassword') ? errors.newPassword : ' '}
            autoComplete="new-password"
            autoFocus={!needsIdentity}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: passwordAdornment(showNew, () => setShowNew((prev) => !prev)),
            }}
          />

          {values.newPassword ? (
            <Box sx={{ mt: -0.5 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
                <Typography variant="caption" color="text.secondary">
                  Password strength
                </Typography>
                <Typography variant="caption" fontWeight={700} color={`${strengthMeta.color}.main`}>
                  {strengthMeta.label}
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={(strength / 4) * 100}
                color={strengthMeta.color}
                sx={{ height: 6, borderRadius: 3 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                Use 8+ characters with an uppercase, a lowercase and a number.
              </Typography>
            </Box>
          ) : null}
        </Box>

        <TextField
          label="Confirm new password"
          type={showConfirm ? 'text' : 'password'}
          value={values.confirmPassword}
          onChange={handleChange('confirmPassword')}
          onBlur={handleBlur('confirmPassword')}
          error={showError('confirmPassword')}
          helperText={showError('confirmPassword') ? errors.confirmPassword : ' '}
          autoComplete="new-password"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockRoundedIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            endAdornment: passwordAdornment(showConfirm, () => setShowConfirm((prev) => !prev)),
          }}
        />
      </Stack>

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isLoading}
        startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <LockResetRoundedIcon />}
        sx={{ mt: 2, py: 1.2, borderRadius: 2, fontWeight: 700 }}
      >
        {isLoading ? 'Updating…' : 'Update password'}
      </Button>

      <Divider sx={{ my: 3 }} />

      <Typography variant="body2" color="text.secondary" align="center">
        <Link component={RouterLink} to="/login" underline="hover" fontWeight={700}>
          Back to sign in
        </Link>
      </Typography>
    </Box>
  )
}
