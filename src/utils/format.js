export const CURRENCY = '₹'

export const formatCurrency = (value, { decimals = 0 } = {}) => {
  const number = Number(value ?? 0)
  return `${CURRENCY}${number.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export const formatDate = (value, withTime = false) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export const relativeTime = (value) => {
  if (!value) return ''
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`
  return formatDate(value)
}

/** Deterministic placeholder so a missing/broken product image never leaves a blank card. */
export const fallbackImage = (seed = 'product') =>
  `https://picsum.photos/seed/${encodeURIComponent(String(seed).slice(0, 40))}/800/800`

export const handleImageError = (event, seed) => {
  const target = event.currentTarget
  if (target.dataset.fallbackApplied) return
  target.dataset.fallbackApplied = '1'
  target.src = fallbackImage(seed)
}

export const ORDER_STATUS_COLOR = {
  Pending: 'warning',
  Confirmed: 'info',
  Processing: 'info',
  Shipped: 'primary',
  Delivered: 'success',
  Cancelled: 'error',
  Returned: 'default',
}

export const PAYMENT_STATUS_COLOR = {
  Pending: 'warning',
  Paid: 'success',
  Failed: 'error',
  Refunded: 'default',
}

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
]

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'

export const truncate = (text, max = 90) => {
  if (!text) return ''
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text
}
