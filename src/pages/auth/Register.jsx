import { useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  FormHelperText,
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
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded'
import EmailRoundedIcon from '@mui/icons-material/EmailRounded'
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import HowToRegRoundedIcon from '@mui/icons-material/HowToRegRounded'

import { useRegisterMutation } from '../../features/api/authApi'
import { verificationRequested } from '../../features/auth/authSlice'
import { useNotify } from '../../hooks/useNotify'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^\+?[0-9]{10,15}$/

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

const validateField = (field, values) => {
  const value = values[field]

  switch (field) {
    case 'fullName':
      if (!value.trim()) return 'Full name is required'
      if (value.trim().length < 3) return 'Name must be at least 3 characters'
      return ''
    case 'email':
      if (!value.trim()) return 'Email is required'
      if (!EMAIL_RE.test(value.trim())) return 'Enter a valid email address'
      return ''
    case 'phoneNumber':
      if (!value.trim()) return 'Phone number is required'
      if (!PHONE_RE.test(value.trim())) return 'Use 10–15 digits, optionally starting with +'
      return ''
    case 'password':
      if (!value) return 'Password is required'
      if (value.length < 8) return 'At least 8 characters'
      if (!/[A-Z]/.test(value)) return 'Add at least one uppercase letter'
      if (!/[a-z]/.test(value)) return 'Add at least one lowercase letter'
      if (!/[0-9]/.test(value)) return 'Add at least one number'
      return ''
    case 'confirmPassword':
      if (!value) return 'Please confirm your password'
      if (value !== values.password) return 'Passwords do not match'
      return ''
    default:
      return ''
  }
}

const FIELDS = ['fullName', 'email', 'phoneNumber', 'password', 'confirmPassword']

export default function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const notify = useNotify()

  const [register, { isLoading }] = useRegisterMutation()

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
  })
  const [touched, setTouched] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [termsError, setTermsError] = useState(false)

  const errors = useMemo(() => {
    const next = {}
    FIELDS.forEach((field) => {
      next[field] = validateField(field, values)
    })
    return next
  }, [values])

  const strength = scorePassword(values.password)
  const strengthMeta = STRENGTH_STEPS[strength] || STRENGTH_STEPS[0]

  const handleChange = (field) => (event) => {
    const { value } = event.target
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  const handleBlur = (field) => () => setTouched((prev) => ({ ...prev, [field]: true }))

  const showError = (field) => Boolean(touched[field] && errors[field])

  const handleSubmit = async (event) => {
    event.preventDefault()

    setTouched({
      fullName: true,
      email: true,
      phoneNumber: true,
      password: true,
      confirmPassword: true,
    })

    const hasErrors = FIELDS.some((field) => errors[field])
    if (!acceptedTerms) setTermsError(true)
    if (hasErrors || !acceptedTerms) return

    const email = values.email.trim()
    const phoneNumber = values.phoneNumber.trim()

    try {
      const result = await register({
        fullName: values.fullName.trim(),
        email,
        phoneNumber,
        password: values.password,
        confirmPassword: values.confirmPassword,
      }).unwrap()

      dispatch(
        verificationRequested({
          email,
          phoneNumber,
          purpose: 'Registration',
          message: result?.message,
          devOtp: result?.devOtp,
          expiresInSeconds: result?.expiresInSeconds,
        }),
      )
      notify.success(result?.message || 'Account created. Verify the code we just sent you.')
      navigate('/verify-otp')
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
        Create your account
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        It takes under a minute. We will send a 6-digit code to confirm it is really you.
      </Typography>

      <Stack spacing={2}>
        <TextField
          label="Full name"
          value={values.fullName}
          onChange={handleChange('fullName')}
          onBlur={handleBlur('fullName')}
          error={showError('fullName')}
          helperText={showError('fullName') ? errors.fullName : ' '}
          autoComplete="name"
          autoFocus
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <BadgeRoundedIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />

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
          label="Phone number"
          value={values.phoneNumber}
          onChange={handleChange('phoneNumber')}
          onBlur={handleBlur('phoneNumber')}
          error={showError('phoneNumber')}
          helperText={showError('phoneNumber') ? errors.phoneNumber : 'e.g. +919876543210'}
          autoComplete="tel"
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PhoneIphoneRoundedIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />

        <Box>
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={values.password}
            onChange={handleChange('password')}
            onBlur={handleBlur('password')}
            error={showError('password')}
            helperText={showError('password') ? errors.password : ' '}
            autoComplete="new-password"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: passwordAdornment(showPassword, () => setShowPassword((prev) => !prev)),
            }}
          />

          {values.password ? (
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
          label="Confirm password"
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

      <Box sx={{ mt: 1 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={acceptedTerms}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked)
                if (event.target.checked) setTermsError(false)
              }}
              size="small"
            />
          }
          label={
            <Typography variant="body2" color="text.secondary">
              I agree to the Terms of Service and Privacy Policy
            </Typography>
          }
          sx={{ alignItems: 'flex-start', mr: 0 }}
        />
        {termsError && (
          <FormHelperText error sx={{ ml: 4 }}>
            Please accept the terms to continue
          </FormHelperText>
        )}
      </Box>

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isLoading}
        startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <HowToRegRoundedIcon />}
        sx={{ mt: 2.5, py: 1.2, borderRadius: 2, fontWeight: 700 }}
      >
        {isLoading ? 'Creating account…' : 'Create account'}
      </Button>

      <Divider sx={{ my: 3 }} />

      <Typography variant="body2" color="text.secondary" align="center">
        Already have an account?{' '}
        <Link component={RouterLink} to="/login" underline="hover" fontWeight={700}>
          Sign in
        </Link>
      </Typography>
    </Box>
  )
}
