import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Rating,
  Skeleton,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import SaveRoundedIcon from '@mui/icons-material/SaveRounded'
import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded'

import SectionHeading from '../../components/common/SectionHeading'
import { useNotify } from '../../hooks/useNotify'
import {
  useCreateProductMutation,
  useGetCategoriesQuery,
  useGetProductByIdQuery,
  useUpdateProductMutation,
} from '../../features/api/catalogApi'
import { CURRENCY, formatCurrency, handleImageError } from '../../utils/format'

const EMPTY_FORM = {
  name: '',
  brand: '',
  sku: '',
  categoryId: '',
  price: '',
  compareAtPrice: '',
  stock: '0',
  shortDescription: '',
  description: '',
  isFeatured: false,
  isActive: true,
}

export default function AdminProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const notify = useNotify()

  const [form, setForm] = useState(EMPTY_FORM)
  const [images, setImages] = useState([''])
  const [tags, setTags] = useState([])
  const [tagInput, setTagInput] = useState('')
  const [specs, setSpecs] = useState([{ key: '', value: '' }])
  const [touched, setTouched] = useState(false)

  const { data: categories, isLoading: categoriesLoading } = useGetCategoriesQuery(true)
  const {
    data: product,
    isLoading: productLoading,
    isError: productError,
  } = useGetProductByIdQuery(id, { skip: !isEdit })

  const [createProduct, { isLoading: creating }] = useCreateProductMutation()
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation()
  const saving = creating || updating

  const categoryList = Array.isArray(categories) ? categories : []

  useEffect(() => {
    if (!isEdit || !product) return

    setForm({
      name: product.name || '',
      brand: product.brand || '',
      sku: product.sku || '',
      categoryId: product.categoryId || '',
      price: product.price != null ? String(product.price) : '',
      compareAtPrice: product.compareAtPrice != null ? String(product.compareAtPrice) : '',
      stock: product.stock != null ? String(product.stock) : '0',
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      isFeatured: Boolean(product.isFeatured),
      isActive: product.isActive !== false,
    })

    const nextImages = Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.primaryImage || '']
    setImages(nextImages.length ? nextImages : [''])

    setTags(Array.isArray(product.tags) ? product.tags : [])

    const specEntries = Object.entries(product.specifications || {}).map(([key, value]) => ({
      key,
      value: String(value ?? ''),
    }))
    setSpecs(specEntries.length ? specEntries : [{ key: '', value: '' }])
  }, [isEdit, product])

  const setField = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const cleanImages = useMemo(() => images.map((url) => url.trim()).filter(Boolean), [images])

  const errors = useMemo(() => {
    const next = {}
    const price = Number(form.price)
    const compare = form.compareAtPrice === '' ? null : Number(form.compareAtPrice)
    const stock = Number(form.stock)

    if (!form.name.trim()) next.name = 'Product name is required'
    if (form.description.trim().length < 10)
      next.description = 'Description must be at least 10 characters'
    if (!form.categoryId) next.categoryId = 'Please pick a category'
    if (!form.price || Number.isNaN(price) || price <= 0)
      next.price = 'Price must be greater than 0'
    if (compare !== null) {
      if (Number.isNaN(compare)) next.compareAtPrice = 'Enter a valid number'
      else if (compare <= price) next.compareAtPrice = 'Compare-at price must be higher than the price'
    }
    if (form.stock === '' || Number.isNaN(stock) || stock < 0)
      next.stock = 'Stock cannot be negative'
    if (cleanImages.length === 0) next.images = 'Add at least one image URL'

    return next
  }, [form, cleanImages])

  const hasErrors = Object.keys(errors).length > 0
  const showError = (field) => (touched ? errors[field] : undefined)

  const addTag = () => {
    const value = tagInput.trim()
    if (!value) return
    if (!tags.includes(value)) setTags((prev) => [...prev, value])
    setTagInput('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setTouched(true)
    if (hasErrors) {
      notify.warning('Please fix the highlighted fields before saving.')
      return
    }

    const specifications = {}
    specs.forEach((row) => {
      const key = row.key.trim()
      if (key) specifications[key] = row.value.trim()
    })

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      shortDescription: form.shortDescription.trim(),
      brand: form.brand.trim(),
      sku: form.sku.trim(),
      categoryId: form.categoryId,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
      stock: Number(form.stock),
      images: cleanImages,
      tags,
      specifications,
      isFeatured: Boolean(form.isFeatured),
      isActive: Boolean(form.isActive),
    }

    try {
      if (isEdit) {
        await updateProduct({ id, ...payload }).unwrap()
        notify.success('Product updated successfully')
      } else {
        await createProduct(payload).unwrap()
        notify.success('Product created successfully')
      }
      navigate('/admin/products')
    } catch (error) {
      notify.error(error)
    }
  }

  const previewPrice = Number(form.price) || 0
  const previewCompare = form.compareAtPrice === '' ? 0 : Number(form.compareAtPrice) || 0
  const previewDiscount =
    previewCompare > previewPrice && previewCompare > 0
      ? Math.round(((previewCompare - previewPrice) / previewCompare) * 100)
      : 0

  if (isEdit && productLoading) {
    return (
      <Box>
        <SectionHeading eyebrow="Catalogue" title="Edit product" subtitle="Loading product details…" />
        <Grid container spacing={2}>
          <Grid item xs={12} lg={8}>
            <Skeleton variant="rounded" height={620} sx={{ borderRadius: 4 }} />
          </Grid>
          <Grid item xs={12} lg={4}>
            <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />
          </Grid>
        </Grid>
      </Box>
    )
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <SectionHeading
        eyebrow="Catalogue"
        title={isEdit ? 'Edit product' : 'New product'}
        subtitle={
          isEdit
            ? 'Update pricing, stock, media and visibility for this product.'
            : 'Fill in the details below — the live preview shows how it will look in the store.'
        }
      />

      {isEdit && productError && (
        <Card sx={{ p: 2, mb: 2, borderColor: 'error.main' }}>
          <Typography variant="body2" color="error">
            We could not load this product. You can still edit the fields below, but saving may fail.
          </Typography>
        </Card>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Stack spacing={2}>
            {/* ----------------------------- basics ----------------------------- */}
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                  Basic details
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      required
                      label="Product name"
                      value={form.name}
                      onChange={setField('name')}
                      error={Boolean(showError('name'))}
                      helperText={showError('name')}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Brand" value={form.brand} onChange={setField('brand')} />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="SKU" value={form.sku} onChange={setField('sku')} />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      select
                      fullWidth
                      required
                      label="Category"
                      value={form.categoryId}
                      onChange={setField('categoryId')}
                      error={Boolean(showError('categoryId'))}
                      helperText={showError('categoryId') || (categoriesLoading ? 'Loading…' : ' ')}
                    >
                      <MenuItem value="">
                        <em>Select a category</em>
                      </MenuItem>
                      {categoryList.map((category) => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Stock"
                      value={form.stock}
                      onChange={setField('stock')}
                      error={Boolean(showError('stock'))}
                      helperText={showError('stock')}
                      inputProps={{ min: 0, step: 1 }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      required
                      type="number"
                      label="Price"
                      value={form.price}
                      onChange={setField('price')}
                      error={Boolean(showError('price'))}
                      helperText={showError('price')}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">{CURRENCY}</InputAdornment>,
                      }}
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Compare-at price"
                      value={form.compareAtPrice}
                      onChange={setField('compareAtPrice')}
                      error={Boolean(showError('compareAtPrice'))}
                      helperText={showError('compareAtPrice') || 'Optional — shown struck through'}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">{CURRENCY}</InputAdornment>,
                      }}
                      inputProps={{ min: 0, step: '0.01' }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Short description"
                      value={form.shortDescription}
                      onChange={setField('shortDescription')}
                      helperText="A one-line hook shown on product cards"
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      required
                      multiline
                      rows={6}
                      label="Description"
                      value={form.description}
                      onChange={setField('description')}
                      error={Boolean(showError('description'))}
                      helperText={
                        showError('description') || `${form.description.trim().length} characters`
                      }
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* ------------------------------ media ------------------------------ */}
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: 1.5 }}
                >
                  <Typography variant="subtitle1" fontWeight={700}>
                    Images
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddRoundedIcon />}
                    onClick={() => setImages((prev) => [...prev, ''])}
                  >
                    Add image
                  </Button>
                </Stack>

                <Stack spacing={1.25}>
                  {images.map((url, index) => (
                    <Stack key={index} direction="row" spacing={1.25} alignItems="center">
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          flexShrink: 0,
                          overflow: 'hidden',
                          display: 'grid',
                          placeItems: 'center',
                          bgcolor: (t) => alpha(t.palette.primary.main, 0.06),
                          border: (t) => `1px solid ${t.palette.divider}`,
                        }}
                      >
                        {url.trim() ? (
                          <Box
                            component="img"
                            src={url}
                            alt={`Image ${index + 1}`}
                            onError={(event) => handleImageError(event, `${form.name}-${index}`)}
                            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <AddPhotoAlternateRoundedIcon fontSize="small" color="disabled" />
                        )}
                      </Box>

                      <TextField
                        fullWidth
                        label={index === 0 ? 'Primary image URL' : `Image URL ${index + 1}`}
                        value={url}
                        onChange={(event) => {
                          const value = event.target.value
                          setImages((prev) => prev.map((item, i) => (i === index ? value : item)))
                        }}
                      />

                      <Tooltip title="Remove image">
                        <Box component="span">
                          <IconButton
                            color="error"
                            disabled={images.length === 1}
                            onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Tooltip>
                    </Stack>
                  ))}
                </Stack>

                {showError('images') && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    {showError('images')}
                  </Typography>
                )}
              </CardContent>
            </Card>

            {/* -------------------------- tags and specs -------------------------- */}
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                  Tags
                </Typography>

                <TextField
                  fullWidth
                  label="Add a tag"
                  placeholder="Type a tag and press Enter"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      addTag()
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={addTag} disabled={!tagInput.trim()}>
                          <AddRoundedIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                {tags.length > 0 && (
                  <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                    {tags.map((tag) => (
                      <Chip
                        key={tag}
                        label={tag}
                        size="small"
                        onDelete={() => setTags((prev) => prev.filter((item) => item !== tag))}
                      />
                    ))}
                  </Stack>
                )}

                <Divider sx={{ my: 2.5 }} />

                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: 1.5 }}
                >
                  <Typography variant="subtitle1" fontWeight={700}>
                    Specifications
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddRoundedIcon />}
                    onClick={() => setSpecs((prev) => [...prev, { key: '', value: '' }])}
                  >
                    Add row
                  </Button>
                </Stack>

                <Stack spacing={1.25}>
                  {specs.map((row, index) => (
                    <Stack key={index} direction="row" spacing={1.25} alignItems="center">
                      <TextField
                        label="Name"
                        placeholder="e.g. Material"
                        value={row.key}
                        onChange={(event) => {
                          const value = event.target.value
                          setSpecs((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, key: value } : item)),
                          )
                        }}
                        sx={{ flex: 1 }}
                      />
                      <TextField
                        label="Value"
                        placeholder="e.g. Stainless steel"
                        value={row.value}
                        onChange={(event) => {
                          const value = event.target.value
                          setSpecs((prev) =>
                            prev.map((item, i) => (i === index ? { ...item, value } : item)),
                          )
                        }}
                        sx={{ flex: 1.4 }}
                      />
                      <Tooltip title="Remove row">
                        <Box component="span">
                          <IconButton
                            color="error"
                            disabled={specs.length === 1}
                            onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== index))}
                          >
                            <DeleteOutlineRoundedIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Tooltip>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            {/* ---------------------------- visibility ---------------------------- */}
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                  Visibility
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0, sm: 4 }}>
                  <FormControlLabel
                    control={
                      <Switch checked={form.isFeatured} onChange={setField('isFeatured')} />
                    }
                    label="Featured on the homepage"
                  />
                  <FormControlLabel
                    control={<Switch checked={form.isActive} onChange={setField('isActive')} />}
                    label="Active and purchasable"
                  />
                </Stack>
              </CardContent>
            </Card>

            <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5} justifyContent="flex-end">
              <Button
                color="inherit"
                startIcon={<ArrowBackRoundedIcon />}
                onClick={() => navigate(-1)}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" variant="contained" startIcon={<SaveRoundedIcon />} disabled={saving}>
                {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
              </Button>
            </Stack>
          </Stack>
        </Grid>

        {/* --------------------------- live preview --------------------------- */}
        <Grid item xs={12} lg={4}>
          <Box sx={{ position: { lg: 'sticky' }, top: { lg: 88 } }}>
            <Card>
              <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
                  Live preview
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                  How this product will appear in the store.
                </Typography>

                <Box
                  sx={{
                    position: 'relative',
                    borderRadius: 3,
                    overflow: 'hidden',
                    aspectRatio: '1 / 1',
                    bgcolor: (t) => alpha(t.palette.primary.main, 0.05),
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {cleanImages[0] ? (
                    <Box
                      component="img"
                      src={cleanImages[0]}
                      alt={form.name || 'Preview'}
                      onError={(event) => handleImageError(event, form.name || 'preview')}
                      sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Stack spacing={1} alignItems="center" sx={{ color: 'text.disabled' }}>
                      <AddPhotoAlternateRoundedIcon sx={{ fontSize: 40 }} />
                      <Typography variant="caption">Add an image URL</Typography>
                    </Stack>
                  )}

                  <Stack spacing={0.75} sx={{ position: 'absolute', top: 10, left: 10 }}>
                    {previewDiscount > 0 && (
                      <Chip label={`-${previewDiscount}%`} size="small" color="error" />
                    )}
                    {form.isFeatured && <Chip label="Featured" size="small" color="secondary" />}
                    {!form.isActive && <Chip label="Inactive" size="small" />}
                  </Stack>
                </Box>

                <Stack spacing={0.6} sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {form.brand ||
                      categoryList.find((c) => c.id === form.categoryId)?.name ||
                      'Brand'}
                  </Typography>

                  <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.35 }}>
                    {form.name || 'Your product name'}
                  </Typography>

                  {form.shortDescription && (
                    <Typography variant="body2" color="text.secondary">
                      {form.shortDescription}
                    </Typography>
                  )}

                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Rating value={0} size="small" readOnly />
                    <Typography variant="caption" color="text.secondary">
                      (No reviews yet)
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="baseline">
                    <Typography variant="h6" fontWeight={800}>
                      {formatCurrency(previewPrice)}
                    </Typography>
                    {previewCompare > previewPrice && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ textDecoration: 'line-through' }}
                      >
                        {formatCurrency(previewCompare)}
                      </Typography>
                    )}
                  </Stack>

                  <Typography
                    variant="caption"
                    color={Number(form.stock) > 0 ? 'success.main' : 'error.main'}
                    fontWeight={700}
                  >
                    {Number(form.stock) > 0 ? `${Number(form.stock)} in stock` : 'Out of stock'}
                  </Typography>

                  {tags.length > 0 && (
                    <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap" sx={{ pt: 0.5 }}>
                      {tags.slice(0, 6).map((tag) => (
                        <Chip key={tag} label={tag} size="small" variant="outlined" />
                      ))}
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Grid>
      </Grid>
    </Box>
  )
}
