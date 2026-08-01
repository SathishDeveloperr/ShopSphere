import { useCallback } from 'react'
import { useSnackbar } from 'notistack'
import { errorMessage } from '../app/apiClient'

export const useNotify = () => {
  const { enqueueSnackbar } = useSnackbar()

  const success = useCallback(
    (message) => enqueueSnackbar(message, { variant: 'success' }),
    [enqueueSnackbar],
  )

  const error = useCallback(
    (err, fallback) => enqueueSnackbar(typeof err === 'string' ? err : errorMessage(err, fallback), {
      variant: 'error',
    }),
    [enqueueSnackbar],
  )

  const info = useCallback(
    (message) => enqueueSnackbar(message, { variant: 'info' }),
    [enqueueSnackbar],
  )

  const warning = useCallback(
    (message) => enqueueSnackbar(message, { variant: 'warning' }),
    [enqueueSnackbar],
  )

  return { success, error, info, warning }
}
