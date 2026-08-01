import { Link as RouterLink } from 'react-router-dom'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import GroupRoundedIcon from '@mui/icons-material/GroupRounded'
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import { motion } from 'framer-motion'
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'

import SectionHeading from '../../components/common/SectionHeading'
import EmptyState from '../../components/common/EmptyState'
import { useGetDashboardStatsQuery } from '../../features/api/shopApi'
import {
  ORDER_STATUS_COLOR,
  formatCurrency,
  formatDate,
  handleImageError,
  truncate,
} from '../../utils/format'

const STATUS_HUES = {
  Pending: '#f59e0b',
  Confirmed: '#0ea5e9',
  Processing: '#6366f1',
  Shipped: '#8b5cf6',
  Delivered: '#10b981',
  Cancelled: '#ef4444',
  Returned: '#94a3b8',
}

const FALLBACK_HUES = ['#6366f1', '#a855f7', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#94a3b8']

function KpiCard({ icon, label, value, caption, from, to, index }) {
  return (
    <Card
      component={motion.div}
      variants={{
        hidden: { opacity: 0, y: 18 },
        show: { opacity: 1, y: 0, transition: { duration: 0.35, delay: index * 0.06 } },
      }}
      sx={{ height: '100%' }}
    >
      <CardContent sx={{ p: 2.25 }}>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Box
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              borderRadius: 2.5,
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              background: `linear-gradient(135deg, ${from}, ${to})`,
              boxShadow: `0 8px 20px ${alpha(from, 0.35)}`,
              '& svg': { fontSize: 22 },
            }}
          >
            {icon}
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap>
              {label}
            </Typography>
            <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.25, mt: 0.25 }} noWrap>
              {value}
            </Typography>
            {caption && (
              <Typography variant="caption" color="text.secondary" noWrap>
                {caption}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

function ChartCard({ title, subtitle, action, children }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{ mb: 2 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={700} noWrap>
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          {action}
        </Stack>
        {children}
      </CardContent>
    </Card>
  )
}

export default function AdminDashboard() {
  const theme = useTheme()
  const { data: stats, isLoading, isFetching, isError, error, refetch } = useGetDashboardStatsQuery()

  const revenueTrend = Array.isArray(stats?.revenueTrend) ? stats.revenueTrend : []
  const ordersByStatus = Array.isArray(stats?.ordersByStatus) ? stats.ordersByStatus : []
  const topProducts = Array.isArray(stats?.topProducts) ? stats.topProducts : []
  const recentOrders = Array.isArray(stats?.recentOrders) ? stats.recentOrders : []

  const totalStatusCount = ordersByStatus.reduce((sum, row) => sum + Number(row?.count || 0), 0)

  const kpis = [
    {
      label: 'Total revenue',
      value: formatCurrency(stats?.totalRevenue),
      caption: 'Lifetime gross sales',
      icon: <PaymentsRoundedIcon />,
      from: '#6366f1',
      to: '#a855f7',
    },
    {
      label: 'Total orders',
      value: Number(stats?.totalOrders || 0).toLocaleString('en-IN'),
      caption: 'All orders placed',
      icon: <ReceiptLongRoundedIcon />,
      from: '#0ea5e9',
      to: '#22d3ee',
    },
    {
      label: 'Products',
      value: Number(stats?.totalProducts || 0).toLocaleString('en-IN'),
      caption: 'In the catalogue',
      icon: <Inventory2RoundedIcon />,
      from: '#8b5cf6',
      to: '#d946ef',
    },
    {
      label: 'Customers',
      value: Number(stats?.totalCustomers || 0).toLocaleString('en-IN'),
      caption: 'Registered shoppers',
      icon: <GroupRoundedIcon />,
      from: '#10b981',
      to: '#34d399',
    },
    {
      label: 'Pending orders',
      value: Number(stats?.pendingOrders || 0).toLocaleString('en-IN'),
      caption: 'Awaiting confirmation',
      icon: <PendingActionsRoundedIcon />,
      from: '#f59e0b',
      to: '#fbbf24',
    },
    {
      label: 'Low stock',
      value: Number(stats?.lowStockProducts || 0).toLocaleString('en-IN'),
      caption: 'Products need restocking',
      icon: <WarningAmberRoundedIcon />,
      from: '#ef4444',
      to: '#f97316',
    },
  ]

  const axisStyle = { fontSize: 12, fill: theme.palette.text.secondary }

  const tooltipContentStyle = {
    background: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 12,
    fontSize: 13,
    color: theme.palette.text.primary,
    boxShadow: '0 10px 30px rgba(15,23,42,.18)',
  }

  if (isLoading) {
    return (
      <Box>
        <SectionHeading eyebrow="Overview" title="Dashboard" subtitle="Loading your store metrics…" />
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={4} lg={2} key={index}>
              <Skeleton variant="rounded" height={104} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
          <Grid item xs={12} lg={8}>
            <Skeleton variant="rounded" height={380} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} lg={4}>
            <Skeleton variant="rounded" height={380} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} md={5}>
            <Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} md={7}>
            <Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} />
          </Grid>
        </Grid>
      </Box>
    )
  }

  if (isError || !stats) {
    return (
      <Box>
        <SectionHeading eyebrow="Overview" title="Dashboard" />
        <Card>
          <EmptyState
            icon={<WarningAmberRoundedIcon />}
            title="Could not load dashboard stats"
            description={
              (typeof error?.data?.message === 'string' && error.data.message) ||
              'The dashboard service did not respond. Check that the API is running and try again.'
            }
            actionLabel="Retry"
            onAction={refetch}
          />
        </Card>
      </Box>
    )
  }

  return (
    <Box>
      <SectionHeading
        eyebrow="Overview"
        title="Dashboard"
        subtitle="A live snapshot of revenue, orders, catalogue health and customers."
        actionLabel="View all orders"
        actionTo="/admin/orders"
      />

      <Grid
        container
        spacing={2}
        component={motion.div}
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
      >
        {kpis.map((kpi, index) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={kpi.label}>
            <KpiCard {...kpi} index={index} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mt: 0.5 }}>
        <Grid item xs={12} lg={8}>
          <ChartCard
            title="Revenue trend"
            subtitle="Revenue and order volume over time"
            action={
              <Button
                size="small"
                color="inherit"
                startIcon={<RefreshRoundedIcon />}
                onClick={refetch}
                disabled={isFetching}
              >
                {isFetching ? 'Refreshing…' : 'Refresh'}
              </Button>
            }
          >
            {revenueTrend.length === 0 ? (
              <EmptyState
                dense
                icon={<TrendingUpRoundedIcon />}
                title="No revenue data yet"
                description="Once orders start rolling in, the trend will appear here."
              />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={revenueTrend} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.55} />
                      <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis dataKey="label" tick={axisStyle} tickLine={false} axisLine={false} />
                  <YAxis
                    yAxisId="left"
                    tick={axisStyle}
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tickFormatter={(value) => formatCurrency(value)}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={axisStyle}
                    tickLine={false}
                    axisLine={false}
                    width={38}
                    allowDecimals={false}
                  />
                  <RechartsTooltip
                    contentStyle={tooltipContentStyle}
                    cursor={{ fill: alpha(theme.palette.primary.main, 0.06) }}
                    formatter={(value, name) =>
                      name === 'revenue'
                        ? [formatCurrency(value), 'Revenue']
                        : [Number(value || 0).toLocaleString('en-IN'), 'Orders']
                    }
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                    formatter={(value) => (value === 'revenue' ? 'Revenue' : 'Orders')}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="orders"
                    barSize={16}
                    radius={[6, 6, 0, 0]}
                    fill={alpha(theme.palette.secondary.main, 0.55)}
                  />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    stroke={theme.palette.primary.main}
                    strokeWidth={2.5}
                    fill="url(#revenueFill)"
                    activeDot={{ r: 5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <ChartCard title="Orders by status" subtitle={`${totalStatusCount} orders tracked`}>
            {ordersByStatus.length === 0 ? (
              <EmptyState
                dense
                icon={<ReceiptLongRoundedIcon />}
                title="No orders yet"
                description="Status breakdown appears once customers start ordering."
              />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={ordersByStatus}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={3}
                    stroke={theme.palette.background.paper}
                    strokeWidth={2}
                  >
                    {ordersByStatus.map((entry, index) => (
                      <Cell
                        key={entry?.status || index}
                        fill={STATUS_HUES[entry?.status] || FALLBACK_HUES[index % FALLBACK_HUES.length]}
                      />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={tooltipContentStyle}
                    formatter={(value, name) => [Number(value || 0).toLocaleString('en-IN'), name]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12, paddingTop: 4 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={5}>
          <ChartCard title="Top products" subtitle="Best sellers by units sold">
            {topProducts.length === 0 ? (
              <EmptyState
                dense
                icon={<Inventory2RoundedIcon />}
                title="No sales yet"
                description="Top performing products will be listed here."
              />
            ) : (
              <Stack divider={<Divider flexItem />} spacing={0}>
                {topProducts.slice(0, 6).map((product, index) => (
                  <Stack
                    key={product?.id || index}
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{ py: 1.25 }}
                  >
                    <Box
                      component="img"
                      src={product?.primaryImage}
                      alt={product?.name || 'Product'}
                      loading="lazy"
                      onError={(event) => handleImageError(event, product?.slug || product?.name || index)}
                      sx={{
                        width: 46,
                        height: 46,
                        borderRadius: 2,
                        objectFit: 'cover',
                        flexShrink: 0,
                        bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                      }}
                    />
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        component={RouterLink}
                        to={`/admin/products/${product?.id}/edit`}
                        sx={{
                          display: 'block',
                          color: 'text.primary',
                          '&:hover': { color: 'primary.main' },
                        }}
                        noWrap
                      >
                        {truncate(product?.name, 42)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {Number(product?.soldCount ?? product?.ratingCount ?? 0).toLocaleString('en-IN')}{' '}
                        sold · {product?.brand || product?.categoryName || 'ShopSphere'}
                      </Typography>
                    </Box>
                    <Typography variant="subtitle2" fontWeight={800} sx={{ flexShrink: 0 }}>
                      {formatCurrency(product?.price)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            )}
          </ChartCard>
        </Grid>

        <Grid item xs={12} md={7}>
          <ChartCard
            title="Recent orders"
            subtitle="The latest activity across your store"
            action={
              <Button
                size="small"
                component={RouterLink}
                to="/admin/orders"
                endIcon={<ArrowForwardRoundedIcon />}
              >
                View all
              </Button>
            }
          >
            {recentOrders.length === 0 ? (
              <EmptyState
                dense
                icon={<ReceiptLongRoundedIcon />}
                title="No recent orders"
                description="New orders will show up here as soon as they are placed."
              />
            ) : (
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentOrders.slice(0, 6).map((order, index) => (
                      <TableRow key={order?.id || index} hover>
                        <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {order?.orderNumber || '—'}
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Avatar sx={{ width: 26, height: 26, fontSize: 11 }}>
                              {(order?.userName || 'U').charAt(0).toUpperCase()}
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight={600} noWrap>
                                {order?.userName || 'Guest'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" noWrap>
                                {truncate(order?.userEmail, 24)}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(order?.createdAt)}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={order?.status || 'Pending'}
                            color={ORDER_STATUS_COLOR[order?.status] || 'default'}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {formatCurrency(order?.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  )
}
