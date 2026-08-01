import { Box, Card, CircularProgress, Grid, Skeleton, Stack, Typography } from '@mui/material'

export function PageLoader({ label = 'Loading…' }) {
  return (
    <Box
      sx={{
        minHeight: '55vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      <CircularProgress size={38} thickness={4} />
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Box>
  )
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <Grid container spacing={2.5}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid item xs={6} sm={6} md={4} lg={3} key={index}>
          <Card sx={{ p: 1.5 }}>
            <Skeleton variant="rounded" height={190} sx={{ borderRadius: 2, mb: 1.5 }} />
            <Skeleton width="45%" height={16} />
            <Skeleton width="85%" height={24} />
            <Skeleton width="60%" height={20} />
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Skeleton width={70} height={28} />
              <Skeleton width={50} height={28} />
            </Stack>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export function ListSkeleton({ rows = 5, height = 62 }) {
  return (
    <Stack spacing={1.25}>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} variant="rounded" height={height} sx={{ borderRadius: 2 }} />
      ))}
    </Stack>
  )
}
