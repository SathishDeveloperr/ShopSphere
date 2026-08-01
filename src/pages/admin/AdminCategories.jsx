import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import { motion } from 'framer-motion'

import SectionHeading from '../../components/common/SectionHeading'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { useNotify } from '../../hooks/useNotify'
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from '../../features/api/catalogApi'
import { handleImageError, truncate } from '../../utils/format'

const EMPTY_FORM = {
  name: '',
  description: '',
  imageUrl: '',
  displayOrder: '0',
  isActive: true,
}

export default function AdminCategories() {
  const notify = useNotify()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState(false)
  const [target, setTarget] = useState(null)

  const { data, isLoading, isError, refetch } = useGetCategoriesQuery(true)
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation()
  const [updateCategory, { isLoading: updating }] = useUpdateCategoryMutation()
  const [deleteCategory, { isLoading: deleting }] = useDeleteCategoryMutation()

  const categories = Array.isArray(data) ? data : []
  const saving = creating || updating
  const nameError = !form.name.trim() ? 'Category name is required' : ''

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setTouched(false)
    setDialogOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setForm({
      name: category.name || '',
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      displayOrder: category.displayOrder != null ? String(category.displayOrder) : '0',
      isActive: category.isActive !== false,
    })
    setTouched(false)
    setDialogOpen(true)
  }

  const closeDialog = () => {
    if (saving) return
    setDialogOpen(false)
  }

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setTouched(true)
    if (nameError) return

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      displayOrder: Number(form.displayOrder) || 0,
      isActive: Boolean(form.isActive),
    }

    try {
      if (editing) {
        await updateCategory({ id: editing.id, ...payload }).unwrap()
        notify.success('Category updated')
      } else {
        await createCategory(payload).unwrap()
        notify.success('Category created')
      }
      setDialogOpen(false)
    } catch (error) {
      notify.error(error)
    }
  }

  const handleDelete = async () => {
    if (!target) return
    try {
      await deleteCategory(target.id).unwrap()
      notify.success(`“${truncate(target.name, 40)}” was deleted`)
      setTarget(null)
    } catch (error) {
      notify.error(error)
    }
  }

  return (
    <Box>
      <SectionHeading
        eyebrow="Catalogue"
        title="Categories"
        subtitle="Group your products so shoppers can find what they want faster."
      />

      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
          Add category
        </Button>
      </Stack>

      {isLoading && (
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid item xs={12} sm={6} lg={4} key={index}>
              <Skeleton variant="rounded" height={230} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
        </Grid>
      )}

      {!isLoading && categories.length === 0 && (
        <Card>
          <EmptyState
            icon={<CategoryRoundedIcon />}
            title={isError ? 'Could not load categories' : 'No categories yet'}
            description={
              isError
                ? 'The catalogue service did not respond. Please try again in a moment.'
                : 'Create your first category to start organising the catalogue.'
            }
            actionLabel={isError ? 'Retry' : 'Add category'}
            onAction={isError ? refetch : openCreate}
          />
        </Card>
      )}

      {!isLoading && categories.length > 0 && (
        <Grid container spacing={2}>
          {categories.map((category, index) => (
            <Grid item xs={12} sm={6} lg={4} key={category.id}>
              <Card
                component={motion.div}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3) }}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    height: 128,
                    bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                  }}
                >
                  <Box
                    component="img"
                    src={category.imageUrl}
                    alt={category.name}
                    loading="lazy"
                    onError={(event) => handleImageError(event, category.slug || category.name)}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <Chip
                    size="small"
                    label={category.isActive ? 'Active' : 'Inactive'}
                    color={category.isActive ? 'success' : 'default'}
                    sx={{ position: 'absolute', top: 10, left: 10 }}
                  />
                  <Chip
                    size="small"
                    label={`#${category.displayOrder ?? 0}`}
                    sx={{
                      position: 'absolute',
                      top: 10,
                      right: 10,
                      bgcolor: 'background.paper',
                    }}
                  />
                </Box>

                <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    {category.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    /{category.slug || '—'}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 1,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      minHeight: 40,
                    }}
                  >
                    {category.description || 'No description provided.'}
                  </Typography>

                  <Box sx={{ flexGrow: 1 }} />

                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mt: 1.5 }}
                  >
                    <Chip
                      size="small"
                      variant="outlined"
                      icon={<Inventory2RoundedIcon />}
                      label={`${Number(category.productCount || 0)} product${
                        Number(category.productCount || 0) === 1 ? '' : 's'
                      }`}
                    />

                    <Stack direction="row" spacing={0.25}>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => openEdit(category)}>
                          <EditRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" color="error" onClick={() => setTarget(category)}>
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* ------------------------------- dialog ------------------------------- */}
      <Dialog open={dialogOpen} onClose={closeDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editing ? 'Edit category' : 'Add category'}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            <TextField
              fullWidth
              required
              autoFocus
              label="Name"
              value={form.name}
              onChange={setField('name')}
              error={touched && Boolean(nameError)}
              helperText={touched ? nameError : ''}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              value={form.description}
              onChange={setField('description')}
            />

            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  flexShrink: 0,
                  borderRadius: 2,
                  overflow: 'hidden',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                  border: (t) => `1px solid ${t.palette.divider}`,
                }}
              >
                {form.imageUrl.trim() ? (
                  <Box
                    component="img"
                    src={form.imageUrl}
                    alt="Category preview"
                    onError={(event) => handleImageError(event, form.name || 'category')}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <AddPhotoAlternateRoundedIcon color="disabled" />
                )}
              </Box>

              <TextField
                fullWidth
                label="Image URL"
                value={form.imageUrl}
                onChange={setField('imageUrl')}
                helperText="A broken URL falls back to a placeholder image"
              />
            </Stack>

            <TextField
              fullWidth
              type="number"
              label="Display order"
              value={form.displayOrder}
              onChange={setField('displayOrder')}
              helperText="Lower numbers appear first"
              inputProps={{ step: 1 }}
            />

            <FormControlLabel
              control={<Switch checked={form.isActive} onChange={setField('isActive')} />}
              label="Visible in the storefront"
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={closeDialog} disabled={saving}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create category'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(target)}
        title="Delete category?"
        description={
          target
            ? `“${truncate(target.name, 50)}” will be removed. Categories that still contain products cannot be deleted.`
            : ''
        }
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setTarget(null)}
      />
    </Box>
  )
}
