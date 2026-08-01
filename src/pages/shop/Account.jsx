import { useEffect, useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Checkbox,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import SecurityRoundedIcon from '@mui/icons-material/SecurityRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import AddLocationAltRoundedIcon from '@mui/icons-material/AddLocationAltRounded'
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import { motion } from 'framer-motion'

import {
  useAddAddressMutation,
  useDeleteAddressMutation,
  useGetAddressesQuery,
  useGetProfileQuery,
  useUpdateAddressMutation,
  useUpdateProfileMutation,
} from '../../features/api/shopApi'
import { useChangePasswordMutation } from '../../features/api/authApi'
import { userUpdated } from '../../features/auth/authSlice'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import { ListSkeleton } from '../../components/common/Loader'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { formatDate, initials } from '../../utils/format'

const TABS = [
  { value: 'profile', label: 'Profile', icon: <PersonRoundedIcon /> },
  { value: 'addresses', label: 'Addresses', icon: <HomeRoundedIcon /> },
  { value: 'security', label: 'Security', icon: <SecurityRoundedIcon /> },
]

const EMPTY_ADDRESS = {
  label: 'Home',
  fullName: '',
  phoneNumber: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
}

const REQUIRED_ADDRESS_FIELDS = [
  ['fullName', 'Full name is required'],
  ['phoneNumber', 'Phone number is required'],
  ['line1', 'Address line 1 is required'],
  ['city', 'City is required'],
  ['state', 'State is required'],
  ['postalCode', 'Postal code is required'],
  ['country', 'Country is required'],
]

const formatAddress = (address) =>
  [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ')

const passwordScore = (password = '') => {
  let score = 0
  if (password.length >= 8) score += 25
  if (password.length >= 12) score += 15
  if (/[A-Z]/.test(password)) score += 20
  if (/[a-z]/.test(password)) score += 15
  if (/\d/.test(password)) score += 15
  if (/[^A-Za-z0-9]/.test(password)) score += 10
  return Math.min(100, score)
}

const scoreMeta = (score) => {
  if (score >= 80) return { label: 'Strong', color: 'success' }
  if (score >= 55) return { label: 'Good', color: 'info' }
  if (score >= 30) return { label: 'Weak', color: 'warning' }
  return { label: 'Very weak', color: 'error' }
}

export default function Account() {
  const [tab, setTab] = useState('profile')

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.6rem', md: '2rem' } }}>
          My account
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Manage your personal details, delivery addresses and password.
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(event, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          {TABS.map((entry) => (
            <Tab
              key={entry.value}
              value={entry.value}
              label={entry.label}
              icon={entry.icon}
              iconPosition="start"
              sx={{ fontWeight: 700, minHeight: 56 }}
            />
          ))}
        </Tabs>
      </Card>

      <Box
        component={motion.div}
        key={tab}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        {tab === 'profile' && <ProfileTab />}
        {tab === 'addresses' && <AddressesTab />}
        {tab === 'security' && <SecurityTab />}
      </Box>
    </Container>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 profile tab                                */
/* -------------------------------------------------------------------------- */

function ProfileTab() {
  const dispatch = useDispatch()
  const notify = useNotify()
  const { user } = useAuth()

  const { data: profile, isLoading } = useGetProfileQuery()
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation()

  const current = profile || user || null

  const [form, setForm] = useState({ fullName: '', phoneNumber: '', avatarUrl: '' })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (current) {
      setForm({
        fullName: current.fullName || '',
        phoneNumber: current.phoneNumber || '',
        avatarUrl: current.avatarUrl || '',
      })
    }
  }, [current])

  const setField = (key) => (event) => {
    const { value } = event.target
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required'
    else if (form.fullName.trim().length < 3) nextErrors.fullName = 'Use at least 3 characters'
    if (form.phoneNumber && !/^[0-9+\-\s()]{7,15}$/.test(form.phoneNumber.trim())) {
      nextErrors.phoneNumber = 'Enter a valid phone number'
    }
    if (form.avatarUrl && !/^https?:\/\/.+/i.test(form.avatarUrl.trim())) {
      nextErrors.avatarUrl = 'Enter a full URL starting with http(s)://'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!validate()) return
    try {
      const result = await updateProfile({
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        avatarUrl: form.avatarUrl.trim(),
      }).unwrap()
      if (result) dispatch(userUpdated(result))
      notify.success('Profile updated')
    } catch (err) {
      notify.error(err)
    }
  }

  if (isLoading && !current) return <ListSkeleton rows={3} height={90} />

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Avatar
            src={form.avatarUrl || current?.avatarUrl || undefined}
            alt={current?.fullName || 'User'}
            sx={(theme) => ({
              width: 108,
              height: 108,
              mx: 'auto',
              mb: 2,
              fontSize: 36,
              fontWeight: 800,
              bgcolor: alpha(theme.palette.primary.main, 0.15),
              color: theme.palette.primary.main,
            })}
          >
            {initials(current?.fullName)}
          </Avatar>

          <Typography variant="h6" fontWeight={800}>
            {current?.fullName || 'Your name'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
            {current?.email}
          </Typography>

          <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 1.5 }} flexWrap="wrap">
            {current?.role && <Chip label={current.role} size="small" color="primary" variant="outlined" />}
            {current?.createdAt && (
              <Chip label={`Member since ${formatDate(current.createdAt)}`} size="small" variant="outlined" />
            )}
          </Stack>
        </Card>
      </Grid>

      <Grid item xs={12} md={8}>
        <Card sx={{ p: { xs: 2, md: 3 } }} component="form" onSubmit={handleSave} noValidate>
          <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 2 }}>
            Personal details
          </Typography>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Full name"
                value={form.fullName}
                onChange={setField('fullName')}
                error={Boolean(errors.fullName)}
                helperText={errors.fullName}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                value={current?.email || ''}
                InputProps={{
                  readOnly: true,
                  endAdornment: current?.isEmailVerified ? (
                    <InputAdornment position="end">
                      <Chip
                        size="small"
                        color="success"
                        icon={<VerifiedRoundedIcon />}
                        label="Verified"
                        sx={{ fontWeight: 700 }}
                      />
                    </InputAdornment>
                  ) : (
                    <InputAdornment position="end">
                      <Chip size="small" color="warning" label="Unverified" sx={{ fontWeight: 700 }} />
                    </InputAdornment>
                  ),
                }}
                helperText="Your email address cannot be changed."
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone number"
                value={form.phoneNumber}
                onChange={setField('phoneNumber')}
                error={Boolean(errors.phoneNumber)}
                helperText={errors.phoneNumber}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Avatar URL"
                placeholder="https://…"
                value={form.avatarUrl}
                onChange={setField('avatarUrl')}
                error={Boolean(errors.avatarUrl)}
                helperText={errors.avatarUrl || 'Paste a link to any square image.'}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            <Button
              color="inherit"
              onClick={() =>
                setForm({
                  fullName: current?.fullName || '',
                  phoneNumber: current?.phoneNumber || '',
                  avatarUrl: current?.avatarUrl || '',
                })
              }
              disabled={saving}
            >
              Reset
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </Stack>
        </Card>
      </Grid>
    </Grid>
  )
}

/* -------------------------------------------------------------------------- */
/*                                addresses tab                               */
/* -------------------------------------------------------------------------- */

function AddressesTab() {
  const notify = useNotify()
  const { data, isLoading, isError, error, refetch } = useGetAddressesQuery()
  const [addAddress, { isLoading: adding }] = useAddAddressMutation()
  const [updateAddress, { isLoading: updating }] = useUpdateAddressMutation()
  const [deleteAddress, { isLoading: deleting }] = useDeleteAddressMutation()

  const addresses = useMemo(() => data || [], [data])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_ADDRESS)
  const [errors, setErrors] = useState({})
  const [deleteTarget, setDeleteTarget] = useState(null)

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_ADDRESS)
    setErrors({})
    setDialogOpen(true)
  }

  const openEdit = (address) => {
    setEditing(address)
    setForm({
      label: address.label || 'Home',
      fullName: address.fullName || '',
      phoneNumber: address.phoneNumber || '',
      line1: address.line1 || '',
      line2: address.line2 || '',
      city: address.city || '',
      state: address.state || '',
      postalCode: address.postalCode || '',
      country: address.country || 'India',
      isDefault: Boolean(address.isDefault),
    })
    setErrors({})
    setDialogOpen(true)
  }

  const setField = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: '' }))
  }

  const validate = () => {
    const nextErrors = {}
    REQUIRED_ADDRESS_FIELDS.forEach(([key, message]) => {
      if (!String(form[key] || '').trim()) nextErrors[key] = message
    })
    if (form.phoneNumber && !/^[0-9+\-\s()]{7,15}$/.test(form.phoneNumber.trim())) {
      nextErrors.phoneNumber = 'Enter a valid phone number'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) {
      notify.warning('Please fix the highlighted fields')
      return
    }
    const body = {
      label: form.label?.trim() || 'Home',
      fullName: form.fullName.trim(),
      phoneNumber: form.phoneNumber.trim(),
      line1: form.line1.trim(),
      line2: form.line2?.trim() || '',
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: form.country.trim(),
      isDefault: Boolean(form.isDefault),
    }

    try {
      if (editing) {
        await updateAddress({ id: editing.id, ...body }).unwrap()
        notify.success('Address updated')
      } else {
        await addAddress(body).unwrap()
        notify.success('Address added')
      }
      setDialogOpen(false)
      setEditing(null)
      setForm(EMPTY_ADDRESS)
    } catch (err) {
      notify.error(err)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteAddress(deleteTarget.id).unwrap()
      notify.success('Address deleted')
      setDeleteTarget(null)
    } catch (err) {
      notify.error(err)
    }
  }

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="subtitle1" fontWeight={800}>
          Saved addresses
        </Typography>
        <Button variant="contained" startIcon={<AddLocationAltRoundedIcon />} onClick={openCreate}>
          Add address
        </Button>
      </Stack>

      {isLoading ? (
        <ListSkeleton rows={3} height={140} />
      ) : isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refetch}>
              Retry
            </Button>
          }
        >
          {error?.data?.message || 'We could not load your addresses. Please try again.'}
        </Alert>
      ) : addresses.length === 0 ? (
        <Card>
          <EmptyState
            icon={<PlaceRoundedIcon />}
            title="No addresses saved"
            description="Add a delivery address so checkout takes just a few seconds."
            actionLabel="Add address"
            onAction={openCreate}
          />
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {addresses.map((address, index) => (
            <Grid item xs={12} sm={6} md={4} key={address.id}>
              <Card
                component={motion.div}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: Math.min(index * 0.05, 0.25) }}
                sx={{ p: 2.25, height: '100%', display: 'flex', flexDirection: 'column' }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }} flexWrap="wrap">
                  <Chip label={address.label || 'Address'} size="small" variant="outlined" />
                  {address.isDefault && <Chip label="Default" size="small" color="primary" />}
                </Stack>

                <Typography variant="subtitle2" fontWeight={800}>
                  {address.fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, flexGrow: 1 }}>
                  {formatAddress(address)}
                </Typography>
                {address.phoneNumber && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75 }}>
                    Phone: {address.phoneNumber}
                  </Typography>
                )}

                <Divider sx={{ my: 1.5 }} />

                <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                  <Tooltip title="Edit address">
                    <IconButton size="small" onClick={() => openEdit(address)}>
                      <EditRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete address">
                    <IconButton size="small" color="error" onClick={() => setDeleteTarget(address)}>
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => (adding || updating ? undefined : setDialogOpen(false))}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editing ? 'Edit address' : 'Add a new address'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ pt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label="Label"
                placeholder="Home, Office…"
                value={form.label}
                onChange={setField('label')}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="Full name"
                value={form.fullName}
                onChange={setField('fullName')}
                error={Boolean(errors.fullName)}
                helperText={errors.fullName}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="Phone number"
                value={form.phoneNumber}
                onChange={setField('phoneNumber')}
                error={Boolean(errors.phoneNumber)}
                helperText={errors.phoneNumber}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="Address line 1"
                value={form.line1}
                onChange={setField('line1')}
                error={Boolean(errors.line1)}
                helperText={errors.line1}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                size="small"
                label="Address line 2 (optional)"
                value={form.line2}
                onChange={setField('line2')}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="City"
                value={form.city}
                onChange={setField('city')}
                error={Boolean(errors.city)}
                helperText={errors.city}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="State"
                value={form.state}
                onChange={setField('state')}
                error={Boolean(errors.state)}
                helperText={errors.state}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="Postal code"
                value={form.postalCode}
                onChange={setField('postalCode')}
                error={Boolean(errors.postalCode)}
                helperText={errors.postalCode}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                size="small"
                label="Country"
                value={form.country}
                onChange={setField('country')}
                error={Boolean(errors.country)}
                helperText={errors.country}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={<Checkbox checked={Boolean(form.isDefault)} onChange={setField('isDefault')} />}
                label="Make this my default address"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={() => setDialogOpen(false)} disabled={adding || updating}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSubmit} disabled={adding || updating}>
            {adding || updating ? 'Saving…' : editing ? 'Save changes' : 'Add address'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this address?"
        description={`${deleteTarget?.label || 'This address'} will be removed from your account.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Box>
  )
}

/* -------------------------------------------------------------------------- */
/*                                security tab                                */
/* -------------------------------------------------------------------------- */

function SecurityTab() {
  const notify = useNotify()
  const [changePassword, { isLoading }] = useChangePasswordMutation()

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [show, setShow] = useState({ currentPassword: false, newPassword: false, confirmPassword: false })
  const [errors, setErrors] = useState({})

  const setField = (key) => (event) => {
    const { value } = event.target
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: '' }))
  }

  const toggleShow = (key) => () => setShow((previous) => ({ ...previous, [key]: !previous[key] }))

  const score = passwordScore(form.newPassword)
  const meta = scoreMeta(score)

  const validate = () => {
    const nextErrors = {}
    if (!form.currentPassword) nextErrors.currentPassword = 'Enter your current password'
    if (!form.newPassword) nextErrors.newPassword = 'Enter a new password'
    else if (form.newPassword.length < 8) nextErrors.newPassword = 'Use at least 8 characters'
    else if (!/[A-Z]/.test(form.newPassword)) nextErrors.newPassword = 'Include at least one uppercase letter'
    else if (!/\d/.test(form.newPassword)) nextErrors.newPassword = 'Include at least one digit'
    else if (form.newPassword === form.currentPassword)
      nextErrors.newPassword = 'Choose a password different from the current one'
    if (!form.confirmPassword) nextErrors.confirmPassword = 'Re-enter the new password'
    else if (form.confirmPassword !== form.newPassword) nextErrors.confirmPassword = 'Passwords do not match'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    try {
      await changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      }).unwrap()
      notify.success('Password changed successfully')
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setErrors({})
    } catch (err) {
      notify.error(err)
    }
  }

  const adornment = (key) => ({
    endAdornment: (
      <InputAdornment position="end">
        <IconButton size="small" onClick={toggleShow(key)} edge="end" aria-label="Toggle password visibility">
          {show[key] ? (
            <VisibilityOffRoundedIcon fontSize="small" />
          ) : (
            <VisibilityRoundedIcon fontSize="small" />
          )}
        </IconButton>
      </InputAdornment>
    ),
  })

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={7}>
        <Card sx={{ p: { xs: 2, md: 3 } }} component="form" onSubmit={handleSubmit} noValidate>
          <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 0.5 }}>
            Change password
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Choose a strong password you do not use anywhere else.
          </Typography>

          <Stack spacing={2.25}>
            <TextField
              fullWidth
              required
              type={show.currentPassword ? 'text' : 'password'}
              label="Current password"
              value={form.currentPassword}
              onChange={setField('currentPassword')}
              error={Boolean(errors.currentPassword)}
              helperText={errors.currentPassword}
              InputProps={adornment('currentPassword')}
            />

            <Box>
              <TextField
                fullWidth
                required
                type={show.newPassword ? 'text' : 'password'}
                label="New password"
                value={form.newPassword}
                onChange={setField('newPassword')}
                error={Boolean(errors.newPassword)}
                helperText={errors.newPassword || 'At least 8 characters with one uppercase letter and one digit.'}
                InputProps={adornment('newPassword')}
              />

              {form.newPassword && (
                <Box sx={{ mt: 1.25 }}>
                  <LinearProgress
                    variant="determinate"
                    value={score}
                    color={meta.color}
                    sx={{ height: 7, borderRadius: 5 }}
                  />
                  <Typography variant="caption" color={`${meta.color}.main`} sx={{ mt: 0.5, display: 'block' }}>
                    Password strength: {meta.label}
                  </Typography>
                </Box>
              )}
            </Box>

            <TextField
              fullWidth
              required
              type={show.confirmPassword ? 'text' : 'password'}
              label="Confirm new password"
              value={form.confirmPassword}
              onChange={setField('confirmPassword')}
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword}
              InputProps={adornment('confirmPassword')}
            />
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Stack direction="row" justifyContent="flex-end">
            <Button type="submit" variant="contained" disabled={isLoading}>
              {isLoading ? 'Updating…' : 'Update password'}
            </Button>
          </Stack>
        </Card>
      </Grid>

      <Grid item xs={12} md={5}>
        <Card sx={{ p: 2.5 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <SecurityRoundedIcon fontSize="small" color="primary" />
            <Typography variant="subtitle1" fontWeight={800}>
              Password tips
            </Typography>
          </Stack>

          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              • Minimum 8 characters — 12 or more is much safer.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • Mix uppercase, lowercase, numbers and symbols.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • Never reuse a password from another site.
            </Typography>
          </Stack>

          <Alert severity="info" sx={{ mt: 2 }}>
            Changing your password signs you out of other devices.
          </Alert>
        </Card>
      </Grid>
    </Grid>
  )
}
