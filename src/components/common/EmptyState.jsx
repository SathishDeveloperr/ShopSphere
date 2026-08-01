import { Box, Button, Stack, Typography, alpha } from '@mui/material'
import { motion } from 'framer-motion'

export default function EmptyState({
  icon,
  title = 'Nothing here yet',
  description,
  actionLabel,
  onAction,
  dense = false,
}) {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      sx={{ textAlign: 'center', py: dense ? 5 : 9, px: 2 }}
    >
      <Stack spacing={2} alignItems="center">
        {icon && (
          <Box
            sx={(theme) => ({
              width: 84,
              height: 84,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.14)}, ${alpha(
                theme.palette.secondary.main,
                0.14,
              )})`,
              color: theme.palette.primary.main,
              '& svg': { fontSize: 38 },
            })}
          >
            {icon}
          </Box>
        )}

        <Typography variant="h6" fontWeight={700}>
          {title}
        </Typography>

        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
            {description}
          </Typography>
        )}

        {actionLabel && onAction && (
          <Button variant="contained" onClick={onAction} sx={{ mt: 1 }}>
            {actionLabel}
          </Button>
        )}
      </Stack>
    </Box>
  )
}
