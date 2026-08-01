import { useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Card,
  Chip,
  InputAdornment,
  MenuItem,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import GroupRoundedIcon from '@mui/icons-material/GroupRounded'
import MarkEmailReadRoundedIcon from '@mui/icons-material/MarkEmailReadRounded'
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded'
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded'

import SectionHeading from '../../components/common/SectionHeading'
import EmptyState from '../../components/common/EmptyState'
import { useAuth } from '../../hooks/useAuth'
import { useNotify } from '../../hooks/useNotify'
import {
  useGetUsersQuery,
  useSetUserRoleMutation,
  useSetUserStatusMutation,
} from '../../features/api/shopApi'
import { formatDate, initials, relativeTime, truncate } from '../../utils/format'

const PAGE_SIZE = 10
const ROLES = ['Admin', 'Customer']
const SELF_HINT = 'You cannot change your own access level'

export default function AdminUsers() {
  const notify = useNotify()
  const { user: currentUser } = useAuth()

  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  const queryArgs = useMemo(
    () => ({ page, pageSize: PAGE_SIZE, search: search || undefined }),
    [page, search],
  )

  const { data, isLoading, isFetching, isError } = useGetUsersQuery(queryArgs)
  const [setUserStatus] = useSetUserStatusMutation()
  const [setUserRole] = useSetUserRoleMutation()

  const users = Array.isArray(data?.items) ? data.items : []
  const totalCount = Number(data?.totalCount || 0)
  const showSkeleton = isLoading || (isFetching && users.length === 0)

  const handleStatus = async (user, isActive) => {
    setBusyId(user.id)
    try {
      await setUserStatus({ id: user.id, isActive }).unwrap()
      notify.success(
        `${truncate(user.fullName || user.email, 30)} is now ${isActive ? 'active' : 'deactivated'}`,
      )
    } catch (error) {
      notify.error(error)
    } finally {
      setBusyId(null)
    }
  }

  const handleRole = async (user, role) => {
    if (role === user.role) return
    setBusyId(user.id)
    try {
      await setUserRole({ id: user.id, role }).unwrap()
      notify.success(`${truncate(user.fullName || user.email, 30)} is now a ${role}`)
    } catch (error) {
      notify.error(error)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Box>
      <SectionHeading
        eyebrow="People"
        title="Customers"
        subtitle="Review who is shopping with you and manage their access."
      />

      <Card sx={{ p: { xs: 1.5, md: 2 }, mb: 2 }}>
        <TextField
          fullWidth
          placeholder="Search by name, email or phone…"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ maxWidth: { md: 420 } }}
        />
      </Card>

      <Card>
        <TableContainer sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 1000 }}>
            <TableHead>
              <TableRow>
                <TableCell>Customer</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Verified</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Last login</TableCell>
                <TableCell align="center">Active</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {showSkeleton &&
                Array.from({ length: PAGE_SIZE }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`}>
                    <TableCell>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Skeleton variant="circular" width={34} height={34} />
                        <Skeleton width={140} height={18} />
                      </Stack>
                    </TableCell>
                    {Array.from({ length: 7 }).map((__, cell) => (
                      <TableCell key={cell}>
                        <Skeleton height={18} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}

              {!showSkeleton &&
                users.map((user) => {
                  const isSelf = Boolean(currentUser?.id) && user.id === currentUser.id
                  const busy = busyId === user.id

                  return (
                    <TableRow key={user.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar src={user.avatarUrl} sx={{ width: 34, height: 34, fontSize: 13 }}>
                            {initials(user.fullName)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={700} noWrap>
                              {user.fullName || 'Unnamed user'}
                            </Typography>
                            {isSelf && (
                              <Typography variant="caption" color="primary.main" fontWeight={700}>
                                You
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {user.email || '—'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" noWrap>
                          {user.phoneNumber || '—'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Tooltip title={isSelf ? SELF_HINT : ''}>
                          <Box component="span">
                            <TextField
                              select
                              size="small"
                              value={ROLES.includes(user.role) ? user.role : 'Customer'}
                              onChange={(event) => handleRole(user, event.target.value)}
                              disabled={isSelf || busy}
                              sx={{ minWidth: 132 }}
                            >
                              {ROLES.map((role) => (
                                <MenuItem key={role} value={role}>
                                  <Stack direction="row" spacing={0.75} alignItems="center">
                                    {role === 'Admin' && (
                                      <AdminPanelSettingsRoundedIcon fontSize="small" color="primary" />
                                    )}
                                    <span>{role}</span>
                                  </Stack>
                                </MenuItem>
                              ))}
                            </TextField>
                          </Box>
                        </Tooltip>
                      </TableCell>

                      <TableCell>
                        <Stack direction="row" spacing={0.5}>
                          <Tooltip title={user.isEmailVerified ? 'Email verified' : 'Email not verified'}>
                            <Chip
                              size="small"
                              variant="outlined"
                              color={user.isEmailVerified ? 'success' : 'default'}
                              icon={<MarkEmailReadRoundedIcon />}
                              label="Email"
                            />
                          </Tooltip>
                          <Tooltip title={user.isPhoneVerified ? 'Phone verified' : 'Phone not verified'}>
                            <Chip
                              size="small"
                              variant="outlined"
                              color={user.isPhoneVerified ? 'success' : 'default'}
                              icon={<PhoneIphoneRoundedIcon />}
                              label="Phone"
                            />
                          </Tooltip>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(user.createdAt)}</TableCell>

                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" color="text.secondary">
                          {user.lastLoginAt ? relativeTime(user.lastLoginAt) : 'Never'}
                        </Typography>
                      </TableCell>

                      <TableCell align="center">
                        <Tooltip title={isSelf ? SELF_HINT : user.isActive ? 'Deactivate' : 'Activate'}>
                          <Box component="span">
                            <Switch
                              size="small"
                              checked={user.isActive !== false}
                              disabled={isSelf || busy}
                              onChange={(event) => handleStatus(user, event.target.checked)}
                            />
                          </Box>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  )
                })}
            </TableBody>
          </Table>
        </TableContainer>

        {!showSkeleton && users.length === 0 && (
          <EmptyState
            icon={<GroupRoundedIcon />}
            title={isError ? 'Could not load customers' : 'No customers found'}
            description={
              isError
                ? 'The users service did not respond. Please try again in a moment.'
                : search
                  ? 'Nobody matches that search. Try a different name or email.'
                  : 'Registered shoppers will show up here.'
            }
            actionLabel={search ? 'Clear search' : undefined}
            onAction={
              search
                ? () => {
                    setSearchInput('')
                    setPage(1)
                  }
                : undefined
            }
          />
        )}

        {totalCount > 0 && (
          <TablePagination
            component="div"
            count={totalCount}
            page={Math.max(0, page - 1)}
            onPageChange={(event, newPage) => setPage(newPage + 1)}
            rowsPerPage={PAGE_SIZE}
            rowsPerPageOptions={[PAGE_SIZE]}
            labelRowsPerPage="Per page"
          />
        )}
      </Card>
    </Box>
  )
}
