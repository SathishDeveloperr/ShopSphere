import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  Container,
  Divider,
  FormControlLabel,
  Grid,
  Radio,
  RadioGroup,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
  alpha,
} from '@mui/material'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import AddLocationAltRoundedIcon from '@mui/icons-material/AddLocationAltRounded'
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded'
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded'
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded'
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded'
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { motion } from 'framer-motion'

import {
  useAddAddressMutation,
  useGetAddressesQuery,
  useGetCartQuery,
  usePlaceOrderMutation,
} from '../../features/api/shopApi'
import { useNotify } from '../../hooks/useNotify'
import { PageLoader } from '../../components/common/Loader'
import { formatCurrency, handleImageError } from '../../utils/format'

const STEPS = ['Shipping address', 'Payment', 'Review']

const PAYMENT_METHODS = [
  {
    value: 'CashOnDelivery',
    label: 'Cash on Delivery',
    description: 'Pay in cash when the parcel arrives at your door.',
    icon: <PaymentsRoundedIcon />,
  },
  {
    value: 'Card',
    label: 'Credit / Debit card',
    description: 'Visa, Mastercard, RuPay and Amex accepted.',
    icon: <CreditCardRoundedIcon />,
  },
  {
    value: 'UPI',
    label: 'UPI',
    description: 'Pay instantly with any UPI app.',
    icon: <QrCodeRoundedIcon />,
  },
  {
    value: 'NetBanking',
    label: 'Net Banking',
    description: 'All major Indian banks supported.',
    icon: <AccountBalanceRoundedIcon />,
  },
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

export default function Checkout() {
  const navigate = useNavigate()
  const notify = useNotify()

  const { data: cart, isLoading: cartLoading } = useGetCartQuery()
  const { data: addresses, isLoading: addressesLoading } = useGetAddressesQuery()
  const [addAddress, { isLoading: savingAddress }] = useAddAddressMutation()
  const [placeOrder, { isLoading: placing }] = usePlaceOrderMutation()

  const [activeStep, setActiveStep] = useState(0)
  const [addressId, setAddressId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CashOnDelivery')
  const [notes, setNotes] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_ADDRESS)
  const [errors, setErrors] = useState({})

  const items = useMemo(() => cart?.items || [], [cart])
  const addressList = useMemo(() => addresses || [], [addresses])

  // Redirect away from an empty cart once loading has settled.
  useEffect(() => {
    if (!cartLoading && items.length === 0) {
      navigate('/cart', { replace: true })
    }
  }, [cartLoading, items.length, navigate])

  // Pre-select the default (or first) saved address.
  useEffect(() => {
    if (!addressId && addressList.length > 0) {
      const preferred = addressList.find((address) => address.isDefault) || addressList[0]
      setAddressId(preferred.id)
    }
  }, [addressList, addressId])

  const selectedAddress = addressList.find((address) => address.id === addressId) || null

  const setField = (key) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: '' }))
  }

  const validateAddress = () => {
    const nextErrors = {}
    REQUIRED_ADDRESS_FIELDS.forEach(([key, message]) => {
      if (!String(form[key] || '').trim()) nextErrors[key] = message
    })
    if (form.phoneNumber && !/^[0-9+\-\s()]{7,15}$/.test(form.phoneNumber.trim())) {
      nextErrors.phoneNumber = 'Enter a valid phone number'
    }
    if (form.postalCode && !/^[0-9A-Za-z\s-]{4,10}$/.test(form.postalCode.trim())) {
      nextErrors.postalCode = 'Enter a valid postal code'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleAddAddress = async () => {
    if (!validateAddress()) {
      notify.warning('Please fix the highlighted fields')
      return
    }
    try {
      const created = await addAddress({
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
      }).unwrap()
      notify.success('Address saved')
      setForm(EMPTY_ADDRESS)
      setErrors({})
      setFormOpen(false)
      if (created?.id) setAddressId(created.id)
    } catch (err) {
      notify.error(err)
    }
  }

  const handleNext = () => {
    if (activeStep === 0 && !addressId) {
      notify.warning('Select or add a shipping address to continue')
      return
    }
    setActiveStep((step) => Math.min(step + 1, STEPS.length - 1))
  }

  const handleBack = () => setActiveStep((step) => Math.max(step - 1, 0))

  const handlePlaceOrder = async () => {
    if (!addressId) {
      notify.warning('A shipping address is required')
      setActiveStep(0)
      return
    }
    try {
      const order = await placeOrder({ addressId, paymentMethod, notes: notes.trim() }).unwrap()
      notify.success('Order placed successfully')
      navigate(`/order-success/${order.id}`, { replace: true })
    } catch (err) {
      notify.error(err)
    }
  }

  if (cartLoading) return <PageLoader label="Preparing your checkout…" />
  if (items.length === 0) return null

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1.5}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800} sx={{ fontSize: { xs: '1.6rem', md: '2rem' } }}>
            Checkout
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Three quick steps and your order is on its way.
          </Typography>
        </Box>
        <Button color="inherit" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate('/cart')}>
          Back to cart
        </Button>
      </Stack>

      <Card sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Card>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card
            component={motion.div}
            key={activeStep}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            sx={{ p: { xs: 2, md: 3 } }}
          >
            {/* ------------------------------ step 1 ------------------------------ */}
            {activeStep === 0 && (
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight={800}>
                  Where should we deliver?
                </Typography>

                {addressesLoading ? (
                  <Typography variant="body2" color="text.secondary">
                    Loading your saved addresses…
                  </Typography>
                ) : addressList.length === 0 ? (
                  <Alert severity="info">
                    You have no saved addresses yet — add one below to continue.
                  </Alert>
                ) : (
                  <RadioGroup value={addressId} onChange={(event) => setAddressId(event.target.value)}>
                    <Stack spacing={1.5}>
                      {addressList.map((address) => {
                        const selected = address.id === addressId
                        return (
                          <Card
                            key={address.id}
                            variant="outlined"
                            onClick={() => setAddressId(address.id)}
                            sx={(theme) => ({
                              p: 1.75,
                              cursor: 'pointer',
                              borderColor: selected ? theme.palette.primary.main : theme.palette.divider,
                              bgcolor: selected
                                ? alpha(theme.palette.primary.main, 0.06)
                                : 'transparent',
                              transition: 'border-color .2s ease, background-color .2s ease',
                            })}
                          >
                            <Stack direction="row" spacing={1} alignItems="flex-start">
                              <Radio value={address.id} checked={selected} size="small" sx={{ mt: -0.5 }} />
                              <Box sx={{ minWidth: 0 }}>
                                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                  <Typography variant="subtitle2" fontWeight={800}>
                                    {address.fullName}
                                  </Typography>
                                  {address.label && (
                                    <Chip label={address.label} size="small" variant="outlined" />
                                  )}
                                  {address.isDefault && (
                                    <Chip label="Default" size="small" color="primary" />
                                  )}
                                </Stack>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                  {[address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
                                    .filter(Boolean)
                                    .join(', ')}
                                </Typography>
                                {address.phoneNumber && (
                                  <Typography variant="caption" color="text.secondary">
                                    Phone: {address.phoneNumber}
                                  </Typography>
                                )}
                              </Box>
                            </Stack>
                          </Card>
                        )
                      })}
                    </Stack>
                  </RadioGroup>
                )}

                <Accordion
                  expanded={formOpen}
                  onChange={(event, expanded) => setFormOpen(expanded)}
                  disableGutters
                  sx={{ borderRadius: 2, '&:before': { display: 'none' } }}
                  variant="outlined"
                >
                  <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <AddLocationAltRoundedIcon fontSize="small" color="primary" />
                      <Typography variant="subtitle2" fontWeight={700}>
                        Add a new address
                      </Typography>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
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
                          control={
                            <Checkbox checked={Boolean(form.isDefault)} onChange={setField('isDefault')} />
                          }
                          label="Make this my default address"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button variant="contained" onClick={handleAddAddress} disabled={savingAddress}>
                          {savingAddress ? 'Saving…' : 'Save address'}
                        </Button>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </Stack>
            )}

            {/* ------------------------------ step 2 ------------------------------ */}
            {activeStep === 1 && (
              <Stack spacing={2}>
                <Typography variant="h6" fontWeight={800}>
                  How would you like to pay?
                </Typography>

                <RadioGroup
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  <Stack spacing={1.5}>
                    {PAYMENT_METHODS.map((method) => {
                      const selected = method.value === paymentMethod
                      return (
                        <Card
                          key={method.value}
                          variant="outlined"
                          onClick={() => setPaymentMethod(method.value)}
                          sx={(theme) => ({
                            p: 1.75,
                            cursor: 'pointer',
                            borderColor: selected ? theme.palette.primary.main : theme.palette.divider,
                            bgcolor: selected ? alpha(theme.palette.primary.main, 0.06) : 'transparent',
                            transition: 'border-color .2s ease, background-color .2s ease',
                          })}
                        >
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Radio value={method.value} checked={selected} size="small" />
                            <Box sx={{ color: 'primary.main', display: 'flex' }}>{method.icon}</Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="subtitle2" fontWeight={800}>
                                {method.label}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {method.description}
                              </Typography>
                            </Box>
                          </Stack>
                        </Card>
                      )
                    })}
                  </Stack>
                </RadioGroup>

                {(paymentMethod === 'Card' || paymentMethod === 'UPI') && (
                  <Stack spacing={2}>
                    <Alert severity="warning">
                      <strong>Demo mode — no real payment is processed.</strong> These fields are for
                      illustration only and are never submitted or stored.
                    </Alert>

                    {paymentMethod === 'Card' ? (
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Card number (demo)"
                            placeholder="4242 4242 4242 4242"
                            disabled
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Name on card (demo)"
                            placeholder="Jane Doe"
                            disabled
                          />
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <TextField fullWidth size="small" label="Expiry (demo)" placeholder="12/29" disabled />
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <TextField fullWidth size="small" label="CVV (demo)" placeholder="123" disabled />
                        </Grid>
                      </Grid>
                    ) : (
                      <TextField
                        fullWidth
                        size="small"
                        label="UPI ID (demo)"
                        placeholder="yourname@upi"
                        disabled
                      />
                    )}
                  </Stack>
                )}

                {paymentMethod === 'NetBanking' && (
                  <Alert severity="info">
                    You will be shown a simulated bank page. No real transaction takes place in this demo.
                  </Alert>
                )}
              </Stack>
            )}

            {/* ------------------------------ step 3 ------------------------------ */}
            {activeStep === 2 && (
              <Stack spacing={2.5}>
                <Typography variant="h6" fontWeight={800}>
                  Review your order
                </Typography>

                <Box>
                  <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                    Items ({items.length})
                  </Typography>
                  <Stack spacing={1.25}>
                    {items.map((item) => (
                      <Stack key={item.productId} direction="row" spacing={1.5} alignItems="center">
                        <Box
                          component="img"
                          src={item.imageUrl}
                          alt={item.name}
                          onError={(event) => handleImageError(event, item.slug || item.name)}
                          sx={{ width: 56, height: 56, borderRadius: 1.5, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={700} noWrap>
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.quantity} × {formatCurrency(item.unitPrice)}
                          </Typography>
                        </Box>
                        <Typography variant="body2" fontWeight={700}>
                          {formatCurrency(item.lineTotal)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>

                <Divider />

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.75 }}>
                      Shipping to
                    </Typography>
                    {selectedAddress ? (
                      <Stack direction="row" spacing={1}>
                        <PlaceRoundedIcon fontSize="small" color="primary" />
                        <Box>
                          <Typography variant="body2" fontWeight={700}>
                            {selectedAddress.fullName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {[selectedAddress.line1, selectedAddress.line2, selectedAddress.city, selectedAddress.state, selectedAddress.postalCode, selectedAddress.country]
                              .filter(Boolean)
                              .join(', ')}
                          </Typography>
                          {selectedAddress.phoneNumber && (
                            <Typography variant="caption" color="text.secondary">
                              Phone: {selectedAddress.phoneNumber}
                            </Typography>
                          )}
                        </Box>
                      </Stack>
                    ) : (
                      <Alert severity="warning">No address selected.</Alert>
                    )}
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.75 }}>
                      Payment method
                    </Typography>
                    <Chip
                      label={
                        PAYMENT_METHODS.find((method) => method.value === paymentMethod)?.label ||
                        paymentMethod
                      }
                      color="primary"
                      variant="outlined"
                    />
                    {paymentMethod !== 'CashOnDelivery' && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        Demo mode — no real payment is processed.
                      </Typography>
                    )}
                  </Grid>
                </Grid>

                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Order notes (optional)"
                  placeholder="Leave the parcel with the security desk…"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </Stack>
            )}

            <Divider sx={{ my: 3 }} />

            <Stack direction="row" spacing={1.5} justifyContent="space-between">
              <Button color="inherit" onClick={handleBack} disabled={activeStep === 0 || placing}>
                Back
              </Button>
              {activeStep < STEPS.length - 1 ? (
                <Button variant="contained" onClick={handleNext}>
                  Continue
                </Button>
              ) : (
                <Button
                  variant="contained"
                  size="large"
                  onClick={handlePlaceOrder}
                  disabled={placing || !addressId}
                >
                  {placing ? 'Placing order…' : 'Place order'}
                </Button>
              )}
            </Stack>
          </Card>
        </Grid>

        {/* ------------------------------ summary ------------------------------- */}
        <Grid item xs={12} md={4}>
          <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={800} sx={{ mb: 1.5 }}>
                Order summary
              </Typography>

              <Stack spacing={1}>
                <SummaryRow label={`Items (${cart?.totalItems || items.length})`} value={formatCurrency(cart?.subTotal)} />
                {cart?.discount > 0 && (
                  <SummaryRow
                    label={cart?.couponCode ? `Discount (${cart.couponCode})` : 'Discount'}
                    value={`− ${formatCurrency(cart.discount)}`}
                    color="success.main"
                  />
                )}
                <SummaryRow
                  label="Shipping"
                  value={cart?.shippingFee > 0 ? formatCurrency(cart.shippingFee) : 'Free'}
                  color={cart?.shippingFee > 0 ? undefined : 'success.main'}
                />
                <SummaryRow label="Tax" value={formatCurrency(cart?.tax)} />
                <Divider sx={{ my: 0.5 }} />
                <SummaryRow label="Total" value={formatCurrency(cart?.total)} bold />
              </Stack>

              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                This is a demo storefront. No real payment is processed and nothing will be shipped.
              </Typography>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Container>
  )
}

function SummaryRow({ label, value, bold, color }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography
        variant={bold ? 'subtitle1' : 'body2'}
        color={bold ? 'text.primary' : 'text.secondary'}
        fontWeight={bold ? 800 : 500}
      >
        {label}
      </Typography>
      <Typography variant={bold ? 'subtitle1' : 'body2'} fontWeight={bold ? 800 : 600} color={color}>
        {value}
      </Typography>
    </Stack>
  )
}
