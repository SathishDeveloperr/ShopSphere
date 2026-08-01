import { Box, Button, Stack, Typography } from '@mui/material'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import { Link as RouterLink } from 'react-router-dom'

export default function SectionHeading({ eyebrow, title, subtitle, actionLabel, actionTo, align = 'left' }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      alignItems={{ xs: align === 'center' ? 'center' : 'flex-start', sm: 'flex-end' }}
      justifyContent="space-between"
      spacing={1.5}
      sx={{ mb: 3, textAlign: { xs: align, sm: 'left' } }}
    >
      <Box>
        {eyebrow && (
          <Typography
            variant="overline"
            sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '.14em' }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', md: '2rem' } }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 560 }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {actionLabel && actionTo && (
        <Button
          component={RouterLink}
          to={actionTo}
          endIcon={<ArrowForwardRoundedIcon />}
          sx={{ flexShrink: 0 }}
        >
          {actionLabel}
        </Button>
      )}
    </Stack>
  )
}
