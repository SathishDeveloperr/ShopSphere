import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import MarkEmailReadRoundedIcon from '@mui/icons-material/MarkEmailReadRounded'
import SmsRoundedIcon from '@mui/icons-material/SmsRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded'
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined'

import { useResendOtpMutation, useVerifyOtpMutation } from '../../features/api/authApi'
import {
  credentialsUpdated,
  selectPendingVerification,
  verificationRequested,
} from '../../features/auth/authSlice'
import { useNotify } from '../../hooks/useNotify'

const OTP_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 60
const EMPTY = Array(OTP_LENGTH).fill('')

const formatClock = (totalSeconds) => {
  const safe = Math.max(0, totalSeconds)
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function VerifyOtp() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const notify = useNotify()
  const pending = useSelector(selectPendingVerification)

  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation()
  const [resendOtp, { isLoading: isResending }] = useResendOtpMutation()

  const inputsRef = useRef([])
  const [digits, setDigits] = useState(EMPTY)
  const [now, setNow] = useState(() => Date.now())
  const [deadline, setDeadline] = useState(0)
  const [cooldownUntil, setCooldownUntil] = useState(0)
  const [resendNonce, setResendNonce] = useState(0)

  const expiresInSeconds = pending?.expiresInSeconds
  const purpose = pending?.purpose || 'Registration'
  const isReset = purpose === 'ResetPassword'

  // one shared ticker drives both the expiry countdown and the resend cooldown
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!expiresInSeconds) {
      setDeadline(0)
      return
    }
    setDeadline(Date.now() + expiresInSeconds * 1000)
    setNow(Date.now())
  }, [expiresInSeconds, resendNonce])

  useEffect(() => {
    inputsRef.current[0]?.focus()
  }, [])

  const hasTimer = Boolean(deadline)
  const secondsLeft = hasTimer ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0
  const expired = hasTimer && secondsLeft === 0
  const cooldown = Math.max(0, Math.ceil((cooldownUntil - now) / 1000))

  const code = useMemo(() => digits.join(''), [digits])
  const isComplete = code.length === OTP_LENGTH && digits.every((d) => d !== '')

  const focusInput = useCallback((index) => {
    const target = inputsRef.current[index]
    if (target) {
      target.focus()
      target.select?.()
    }
  }, [])

  const setCode = useCallback(
    (value) => {
      const clean = String(value || '').replace(/\D/g, '').slice(0, OTP_LENGTH)
      const next = EMPTY.map((_, index) => clean[index] || '')
      setDigits(next)
      focusInput(Math.min(clean.length, OTP_LENGTH - 1))
    },
    [focusInput],
  )

  const handleDigitChange = (index) => (event) => {
    const raw = event.target.value.replace(/\D/g, '')
    if (!raw) {
      setDigits((prev) => {
        const next = [...prev]
        next[index] = ''
        return next
      })
      return
    }

    if (raw.length > 1) {
      // a multi-character entry (paste or fast typing) spreads across the boxes
      setDigits((prev) => {
        const next = [...prev]
        for (let i = 0; i < raw.length && index + i < OTP_LENGTH; i += 1) {
          next[index + i] = raw[i]
        }
        return next
      })
      focusInput(Math.min(index + raw.length, OTP_LENGTH - 1))
      return
    }

    setDigits((prev) => {
      const next = [...prev]
      next[index] = raw
      return next
    })
    if (index < OTP_LENGTH - 1) focusInput(index + 1)
  }

  const handleKeyDown = (index) => (event) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      setDigits((prev) => {
        const next = [...prev]
        if (next[index]) next[index] = ''
        else if (index > 0) next[index - 1] = ''
        return next
      })
      if (!digits[index] && index > 0) focusInput(index - 1)
      return
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      focusInput(index - 1)
    }
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault()
      focusInput(index + 1)
    }
  }

  const handlePaste = (event) => {
    const text = event.clipboardData?.getData('text') || ''
    if (!/\d/.test(text)) return
    event.preventDefault()
    setCode(text)
  }

  const handleVerify = async (event) => {
    if (event) event.preventDefault()
    if (!pending || !isComplete || expired) return

    // For a password reset we do not burn the code here — ResetPassword sends it
    // together with the new password, and the API only accepts it once.
    if (isReset) {
      dispatch(verificationRequested({ ...pending, code }))
      notify.success('Code accepted. Now choose a new password.')
      navigate('/reset-password')
      return
    }

    try {
      const result = await verifyOtp({ email: pending.email, code, purpose }).unwrap()
      dispatch(credentialsUpdated(result))
      notify.success('Your account is verified. Welcome to ShopSphere!')
      navigate('/')
    } catch (e) {
      notify.error(e)
      setDigits(EMPTY)
      focusInput(0)
    }
  }

  const handleResend = async () => {
    if (!pending || cooldown > 0) return
    try {
      const result = await resendOtp({ email: pending.email, purpose }).unwrap()
      dispatch(
        verificationRequested({
          ...pending,
          message: result?.message || pending.message,
          devOtp: result?.devOtp,
          expiresInSeconds: result?.expiresInSeconds || pending.expiresInSeconds,
        }),
      )
      setResendNonce((prev) => prev + 1)
      setCooldownUntil(Date.now() + RESEND_COOLDOWN_SECONDS * 1000)
      setDigits(EMPTY)
      focusInput(0)
      notify.success(result?.message || 'A fresh code is on its way.')
    } catch (e) {
      notify.error(e)
    }
  }

  if (!pending) {
    return (
      <Box>
        <Typography variant="h5" fontWeight={800} gutterBottom>
          Nothing to verify yet
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          We could not find a verification in progress — it may have been completed already, or the
          page was refreshed after the session ended. Create an account to get a fresh code.
        </Typography>
        <Stack spacing={1.25}>
          <Button
            component={RouterLink}
            to="/register"
            variant="contained"
            size="large"
            fullWidth
            sx={{ py: 1.2, borderRadius: 2, fontWeight: 700 }}
          >
            Create an account
          </Button>
          <Button component={RouterLink} to="/login" size="large" fullWidth sx={{ borderRadius: 2 }}>
            Back to sign in
          </Button>
        </Stack>
      </Box>
    )
  }

  return (
    <Box component="form" onSubmit={handleVerify} noValidate>
      <Typography variant="h5" fontWeight={800} gutterBottom>
        {isReset ? 'Confirm it is you' : 'Verify your account'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {pending.message || `Enter the ${OTP_LENGTH}-digit code we just sent you.`}
      </Typography>

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2.5 }}>
        {pending.email && (
          <Chip
            icon={<MarkEmailReadRoundedIcon />}
            label={pending.email}
            size="small"
            variant="outlined"
            sx={{ maxWidth: '100%' }}
          />
        )}
        {pending.phoneNumber && (
          <Chip icon={<SmsRoundedIcon />} label={pending.phoneNumber} size="small" variant="outlined" />
        )}
      </Stack>

      {pending.devOtp ? (
        <Alert
          severity="info"
          icon={<AutoFixHighRoundedIcon fontSize="inherit" />}
          sx={{ mb: 2.5, borderRadius: 2, '& .MuiAlert-message': { width: '100%' } }}
        >
          <AlertTitle sx={{ fontSize: 13, fontWeight: 700, mb: 0.25 }}>
            Demo mode — your OTP is {pending.devOtp}
          </AlertTitle>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            The API echoes the code back so the demo works without a mail server. In production it is
            never returned by the API — it arrives only by email or SMS.
          </Typography>
          <Button
            size="small"
            variant="outlined"
            color="info"
            onClick={() => setCode(pending.devOtp)}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
          >
            Fill code
          </Button>
        </Alert>
      ) : null}

      <Stack
        direction="row"
        spacing={{ xs: 0.75, sm: 1.25 }}
        justifyContent="center"
        sx={{ mb: 1.5 }}
        onPaste={handlePaste}
      >
        {digits.map((digit, index) => (
          <TextField
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            value={digit}
            onChange={handleDigitChange(index)}
            onKeyDown={handleKeyDown(index)}
            onFocus={(event) => event.target.select()}
            inputRef={(element) => {
              inputsRef.current[index] = element
            }}
            disabled={expired}
            inputProps={{
              inputMode: 'numeric',
              autoComplete: index === 0 ? 'one-time-code' : 'off',
              'aria-label': `Digit ${index + 1}`,
              maxLength: OTP_LENGTH,
              style: {
                textAlign: 'center',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '1.5rem',
                fontWeight: 700,
                padding: 0,
                height: 56,
              },
            }}
            sx={{
              width: { xs: 44, sm: 52 },
              '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
            }}
          />
        ))}
      </Stack>

      <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.75} sx={{ mb: 2.5 }}>
        <TimerOutlinedIcon fontSize="small" color={expired ? 'error' : 'action'} />
        {hasTimer ? (
          <Typography variant="body2" color={expired ? 'error.main' : 'text.secondary'} fontWeight={expired ? 700 : 500}>
            {expired ? 'Code expired' : `Expires in ${formatClock(secondsLeft)}`}
          </Typography>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Enter the code as soon as it arrives
          </Typography>
        )}
      </Stack>

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={!isComplete || expired || isVerifying}
        startIcon={isVerifying ? <CircularProgress size={18} color="inherit" /> : <CheckCircleRoundedIcon />}
        sx={{ py: 1.2, borderRadius: 2, fontWeight: 700 }}
      >
        {isVerifying ? 'Verifying…' : isReset ? 'Continue' : 'Verify & continue'}
      </Button>

      <Button
        onClick={handleResend}
        disabled={cooldown > 0 || isResending}
        fullWidth
        size="large"
        startIcon={isResending ? <CircularProgress size={18} color="inherit" /> : <RefreshRoundedIcon />}
        sx={{ mt: 1.25, borderRadius: 2, fontWeight: 600 }}
      >
        {cooldown > 0 ? `Resend code in ${cooldown}s` : isResending ? 'Sending…' : 'Resend code'}
      </Button>

      <Divider sx={{ my: 3 }} />

      <Typography variant="body2" color="text.secondary" align="center">
        Wrong address?{' '}
        <Link component={RouterLink} to={isReset ? '/forgot-password' : '/register'} underline="hover" fontWeight={700}>
          Start over
        </Link>
      </Typography>
    </Box>
  )
}
