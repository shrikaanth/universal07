import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    Typography,
    Grid,
    Button,
    Chip,
    Divider,
    Breadcrumbs,
    Link,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Alert,
    InputAdornment,
    FormControl,
    InputLabel,
    Select
} from '@mui/material';
import {
    NavigateNext as NavigateNextIcon,
    ArrowBack as ArrowBackIcon,
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Warning as WarningIcon
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';

const MachineDetails = () => {
    const { machineId } = useParams();
    const navigate = useNavigate();
    const [machine, setMachine] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Category selection state
    const [machineCategories, setMachineCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [categorySchemes, setCategorySchemes] = useState([]);
    const [loadingSchemes, setLoadingSchemes] = useState(false);

    // Dialog states for slabs
    const [openSlabDialog, setOpenSlabDialog] = useState(false);
    const [currentScheme, setCurrentScheme] = useState(null);
    const [currentVariant, setCurrentVariant] = useState(null);
    const [editingSlab, setEditingSlab] = useState(null);
    const [slabForm, setSlabForm] = useState({
        slab_number: '',
        diameter_min: '',
        diameter_max: '',
        production_min: '',
        production_max: '',
        incentive_rate: '',
        rate_unit: 'Rs_per_100mtr',
        description: ''
    });

    // Dialog states for variants
    const [openVariantDialog, setOpenVariantDialog] = useState(false);
    const [variantForm, setVariantForm] = useState({
        variant_name: '',
        min_dia: '',
        max_dia: ''
    });

    // Dialog states for schemes
    const [openSchemeDialog, setOpenSchemeDialog] = useState(false);
    const [schemeForm, setSchemeForm] = useState({
        scheme_name: '',
        calculation_mode: 'FLAT_ON_TOTAL',
        incentive_type: 'METER_BASED',
        standard_shift_hours: 8
    });

    useEffect(() => {
        if (machineId) {
            fetchMachineDetails();
            fetchMachineCategories();
        }
    }, [machineId]);

    const fetchMachineDetails = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/master/machines/details/${machineId}`);
            if (response.data.success) {
                setMachine(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching machine details:', error);
            setError('Failed to load machine details');
        } finally {
            setLoading(false);
        }
    };

    const fetchMachineCategories = async () => {
        try {
            const response = await axios.get(`/master/machines/${machineId}/categories`);
            if (response.data.success && response.data.data.length > 0) {
                setMachineCategories(response.data.data);
                // Auto-select the first (primary) category
                const primaryCat = response.data.data[0];
                setSelectedCategory(primaryCat);
                fetchCategorySchemes(primaryCat.id);
            }
        } catch (error) {
            console.error('Error fetching machine categories:', error);
        }
    };

    const fetchCategorySchemes = async (categoryId) => {
        if (!categoryId) {
            setCategorySchemes([]);
            return;
        }
        try {
            setLoadingSchemes(true);
            const response = await axios.get(`/schemes/category/${categoryId}`);
            if (response.data.success) {
                // Fetch variants and slabs for each scheme
                const schemesWithDetails = await Promise.all(
                    response.data.data.map(async (scheme) => {
                        try {
                            const detailRes = await axios.get(`/schemes/${scheme.id}/details`);
                            return detailRes.data.success ? detailRes.data.data : scheme;
                        } catch {
                            return scheme;
                        }
                    })
                );
                setCategorySchemes(schemesWithDetails);
            }
        } catch (error) {
            console.error('Error fetching category schemes:', error);
        } finally {
            setLoadingSchemes(false);
        }
    };

    const handleCategoryChange = (categoryId) => {
        const cat = machineCategories.find(c => c.id === categoryId);
        setSelectedCategory(cat);
        fetchCategorySchemes(categoryId);
    };

    const handleAddSlab = (scheme, variant) => {
        setCurrentScheme(scheme);
        setCurrentVariant(variant);
        setEditingSlab(null);
        // Calculate next slab number
        const nextNumber = variant.slabs && variant.slabs.length > 0
            ? Math.max(...variant.slabs.map(s => s.slab_order || 0)) + 1
            : 1;

        setSlabForm({
            slab_number: nextNumber,
            diameter_min: '',
            diameter_max: '',
            production_min: '',
            production_max: '',
            incentive_rate: '',
            rate_unit: 'per_100_meter',
            description: ''
        });
        setOpenSlabDialog(true);
    };

    const handleEditSlab = (scheme, variant, slab) => {
        setCurrentScheme(scheme);
        setCurrentVariant(variant);
        setEditingSlab(slab);
        setSlabForm({
            slab_number: slab.slab_order || slab.slab_number,
            diameter_min: slab.diameter_min || '',
            diameter_max: slab.diameter_max || '',
            production_min: slab.from_qty || '', // Mapped from DB from_qty
            production_max: slab.to_qty || '',   // Mapped from DB to_qty
            incentive_rate: slab.rate_value,     // Mapped from DB rate_value
            rate_unit: slab.rate_unit || 'Rs_per_100mtr',
            description: slab.description || ''
        });
        setOpenSlabDialog(true);
    };

    const handleDeleteSlab = async (slabId) => {
        if (!window.confirm('Are you sure you want to delete this slab?')) return;

        try {
            await axios.delete(`/schemes/slab/${slabId}`);
            fetchMachineDetails(); // Refresh
        } catch (error) {
            console.error('Error deleting slab:', error);
            alert('Failed to delete slab');
        }
    };

    const handleSaveSlab = async () => {
        try {
            // Build robust payload with proper type handling
            const payload = {
                variant_id: currentVariant?.id,
                production_min: slabForm.production_min !== '' && slabForm.production_min !== null
                    ? parseFloat(slabForm.production_min)
                    : 0,
                production_max: slabForm.production_max !== '' && slabForm.production_max !== null
                    ? parseFloat(slabForm.production_max)
                    : null,
                rate_value: parseFloat(slabForm.incentive_rate) || 0,
                rate_unit: slabForm.rate_unit || 'Rs_per_100mtr',
                slab_number: parseInt(slabForm.slab_number) || 1
            };

            console.log('Saving slab with payload:', payload, 'editingSlab:', editingSlab);

            if (editingSlab) {
                const response = await axios.put(`/schemes/slab/${editingSlab.id}`, payload);
                console.log('Update response:', response.data);
            } else {
                const response = await axios.post('/schemes/slab', payload);
                console.log('Create response:', response.data);
            }

            setOpenSlabDialog(false);
            fetchMachineDetails(); // Refresh data
        } catch (error) {
            console.error('Error saving slab:', error);
            const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
            alert(`Failed to save slab: ${errorMsg}`);
        }
    };

    // Variant Handlers
    const handleAddVariant = (scheme) => {
        setCurrentScheme(scheme);
        setVariantForm({
            variant_name: '',
            min_dia: '',
            max_dia: ''
        });
        setOpenVariantDialog(true);
    };

    const handleSaveVariant = async () => {
        try {
            // Build param_json with diameter ranges
            const param_json = {};
            if (variantForm.min_dia) param_json.min_dia = parseFloat(variantForm.min_dia);
            if (variantForm.max_dia) param_json.max_dia = parseFloat(variantForm.max_dia);

            await axios.post('/schemes/variant', {
                scheme_id: currentScheme.id,
                variant_name: variantForm.variant_name,
                param_json: param_json
            });
            setOpenVariantDialog(false);
            fetchCategorySchemes(selectedCategory?.id);
        } catch (error) {
            console.error('Error saving variant:', error);
            alert('Failed to save variant');
        }
    };

    const handleDeleteVariant = async (variantId) => {
        if (!window.confirm('Are you sure you want to delete this variant and all its slabs?')) return;
        try {
            await axios.delete(`/schemes/variant/${variantId}`);
            fetchCategorySchemes(selectedCategory?.id);
        } catch (error) {
            console.error('Error deleting variant:', error);
            alert('Failed to delete variant');
        }
    };

    const handleDeleteScheme = async (schemeId) => {
        if (!window.confirm('Are you sure you want to delete this scheme and all its variants/slabs?')) return;
        try {
            await axios.delete(`/schemes/${schemeId}`);
            fetchCategorySchemes(selectedCategory?.id);
        } catch (error) {
            console.error('Error deleting scheme:', error);
            alert('Failed to delete scheme');
        }
    };

    // Scheme Handlers
    const handleCreateScheme = () => {
        setSchemeForm({
            scheme_name: '',
            calculation_mode: 'FLAT_ON_TOTAL',
            incentive_type: 'METER_BASED',
            standard_shift_hours: 8
        });
        setOpenSchemeDialog(true);
    };

    const handleSaveScheme = async () => {
        try {
            await axios.post('/schemes', {
                category_id: selectedCategory?.id,
                machine_id: machineId,
                scheme_name: schemeForm.scheme_name,
                calculation_mode: schemeForm.calculation_mode,
                incentive_type: schemeForm.incentive_type,
                standard_shift_hours: schemeForm.standard_shift_hours,
                is_active: true
            });
            setOpenSchemeDialog(false);
            fetchCategorySchemes(selectedCategory?.id);
        } catch (error) {
            console.error('Error saving scheme:', error);
            alert('Failed to create scheme: ' + (error.response?.data?.message || error.message));
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
    if (!machine) return <Alert severity="error">Machine not found</Alert>;

    return (
        <Box>
            {/* Breadcrumbs */}
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
                <Link color="inherit" href="/masters" onClick={(e) => { e.preventDefault(); navigate('/masters'); }}>
                    Masters
                </Link>
                <Link color="inherit" href="/masters/machines" onClick={(e) => { e.preventDefault(); navigate('/masters/machines'); }}>
                    Machines
                </Link>
                <Typography color="text.primary">{machine.name}</Typography>
            </Breadcrumbs>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <IconButton onClick={() => navigate('/masters/machines')} size="small">
                        <ArrowBackIcon />
                    </IconButton>
                    <Box>
                        <Typography variant="h4" fontWeight={700}>
                            {machine.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                            <Chip label={machine.code} size="small" variant="outlined" />
                            <Chip
                                label={machine.division_name}
                                size="small"
                                sx={{ bgcolor: 'primary.light', color: 'primary.main', fontWeight: 600 }}
                            />
                            <Typography variant="body2" color="text.secondary">
                                {machine.department_name} • {machine.section_name}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
                <Button variant="outlined" startIcon={<EditIcon />}>
                    Edit Machine
                </Button>
            </Box>

            <Grid container spacing={3}>
                {/* Left Column: Machine Info & Config */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, mb: 3, borderRadius: 3 }}>
                        <Typography variant="h6" gutterBottom fontWeight={600}>
                            Machine Configuration
                        </Typography>
                        <Divider sx={{ mb: 2 }} />

                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Select Category</InputLabel>
                                    <Select
                                        value={selectedCategory?.id || ''}
                                        label="Select Category"
                                        onChange={(e) => handleCategoryChange(e.target.value)}
                                    >
                                        {machineCategories.map(cat => (
                                            <MenuItem key={cat.id} value={cat.id}>
                                                {cat.name}
                                                {cat.is_primary === 1 && <Chip label="Primary" size="small" color="primary" sx={{ ml: 1, height: 18 }} />}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="caption" color="text.secondary">Subcategory</Typography>
                                <Typography variant="body1">{machine.subcategory_name || '-'}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="caption" color="text.secondary">Machine Type</Typography>
                                <Typography variant="body1">{machine.machine_type || 'Standard'}</Typography>
                            </Grid>
                            <Grid item xs={12}>
                                <Typography variant="caption" color="text.secondary">Size Changeover</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Chip
                                        label={machine.size_changeover_applicable ? 'Applicable' : 'Not Applicable'}
                                        color={machine.size_changeover_applicable ? 'success' : 'default'}
                                        size="small"
                                    />
                                    {machine.size_changeover_applicable && (
                                        <Typography variant="body2">
                                            ₹{machine.size_changeover_incentive} (Rate)
                                        </Typography>
                                    )}
                                </Box>
                            </Grid>
                            {machine.notes && (
                                <Grid item xs={12}>
                                    <Typography variant="caption" color="text.secondary">Notes</Typography>
                                    <Typography variant="body2" sx={{ bgcolor: 'slate.50', p: 1, borderRadius: 1 }}>
                                        {machine.notes}
                                    </Typography>
                                </Grid>
                            )}
                        </Grid>
                    </Card>
                </Grid>

                {/* Right Column: Incentive Schemes & Slabs */}
                {/* Right Column: Incentive Schemes & Slabs */}
                <Grid item xs={12} md={8}>
                    {loadingSchemes ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    ) : categorySchemes && categorySchemes.length > 0 ? (
                        categorySchemes.map((scheme) => (
                            <Card key={scheme.id} sx={{ p: 3, mb: 3, borderRadius: 3, position: 'relative' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                    <Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="h6" fontWeight={600} color="primary.main">
                                                {scheme.scheme_name}
                                            </Typography>
                                            {scheme.is_active && <Chip label="Active" size="small" color="success" />}
                                        </Box>
                                        <Typography variant="body2" color="text.secondary">
                                            Type: {scheme.scheme_type} | Mode: {scheme.calculation_mode}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <Button
                                            size="small"
                                            startIcon={<AddIcon />}
                                            variant="dashed"
                                            onClick={() => handleAddVariant(scheme)}
                                        >
                                            Add Variant
                                        </Button>
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => handleDeleteScheme(scheme.id)}
                                            title="Delete Scheme"
                                        >
                                            <DeleteIcon fontSize="small" />
                                        </IconButton>
                                    </Box>
                                </Box>

                                {/* Variants Loop */}
                                {scheme.variants && scheme.variants.length > 0 ? (
                                    scheme.variants.map((variant) => (
                                        <Box key={variant.id} sx={{ mb: 3 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, bgcolor: 'slate.50', p: 1, borderRadius: 1 }}>
                                                <Typography variant="subtitle2" fontWeight={600}>
                                                    Variant: {variant.variant_name}
                                                </Typography>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <Button size="small" startIcon={<AddIcon />} onClick={() => handleAddSlab(scheme, variant)}>
                                                        Add Slab
                                                    </Button>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDeleteVariant(variant.id)}
                                                        title="Delete Variant"
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </Box>

                                            <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                                                <Table size="small">
                                                    <TableHead sx={{ bgcolor: 'slate.50' }}>
                                                        <TableRow>
                                                            <TableCell>Slab #</TableCell>
                                                            <TableCell>Range (From - To)</TableCell>
                                                            <TableCell align="right">Rate</TableCell>
                                                            <TableCell align="right">Unit</TableCell>
                                                            <TableCell align="right">Actions</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {variant.slabs && variant.slabs.length > 0 ? (
                                                            variant.slabs.map((slab) => (
                                                                <TableRow key={slab.id}>
                                                                    <TableCell sx={{ fontWeight: 600 }}>{slab.slab_order}</TableCell>
                                                                    <TableCell>
                                                                        {slab.from_qty} - {slab.to_qty || '∞'}
                                                                    </TableCell>
                                                                    <TableCell align="right" sx={{ color: 'success.main', fontWeight: 600 }}>
                                                                        ₹{slab.rate_value}
                                                                    </TableCell>
                                                                    <TableCell align="right">
                                                                        {slab.rate_unit}
                                                                    </TableCell>
                                                                    <TableCell align="right">
                                                                        <IconButton size="small" color="primary" onClick={() => handleEditSlab(scheme, variant, slab)}>
                                                                            <EditIcon fontSize="small" />
                                                                        </IconButton>
                                                                        <IconButton size="small" color="error" onClick={() => handleDeleteSlab(slab.id)}>
                                                                            <DeleteIcon fontSize="small" />
                                                                        </IconButton>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell colSpan={5} align="center">No slabs</TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    ))
                                ) : (
                                    <Typography variant="body2" color="error">No variants found.</Typography>
                                )}
                            </Card>
                        ))
                    ) : (
                        <Card sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                {selectedCategory ? 'No Incentive Schemes Found' : 'Select a Category'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                {selectedCategory
                                    ? `No schemes configured for category: ${selectedCategory.name}`
                                    : 'Please select a category from the left panel to view schemes.'}
                            </Typography>
                            {selectedCategory && (
                                <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreateScheme}>
                                    Create Scheme
                                </Button>
                            )}
                        </Card>
                    )}
                </Grid>
            </Grid>

            {/* Assessment/Edit Slab Dialog */}
            <Dialog open={openSlabDialog} onClose={() => setOpenSlabDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingSlab ? 'Edit Incentive Slab' : 'Add New Slab'}
                    <Typography variant="caption" display="block" color="text.secondary">
                        {currentVariant?.variant_name} • {currentScheme?.scheme_name}
                    </Typography>
                </DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Slab #"
                                type="number"
                                fullWidth
                                value={slabForm.slab_number}
                                onChange={(e) => setSlabForm({ ...slabForm, slab_number: e.target.value })}
                                helperText="Order"
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Rate (₹)"
                                type="number"
                                fullWidth
                                required
                                value={slabForm.incentive_rate}
                                onChange={(e) => setSlabForm({ ...slabForm, incentive_rate: e.target.value })}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                select
                                label="Rate Unit"
                                fullWidth
                                required
                                value={slabForm.rate_unit}
                                onChange={(e) => setSlabForm({ ...slabForm, rate_unit: e.target.value })}
                                helperText="How to calculate"
                            >
                                <MenuItem value="Rs_per_100mtr">
                                    <Box>
                                        <Typography variant="body2">Rs / 100 meters</Typography>
                                        <Typography variant="caption" color="text.secondary">Meter-Based</Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="Rs_per_mtr">
                                    <Box>
                                        <Typography variant="body2">Rs / meter</Typography>
                                        <Typography variant="caption" color="text.secondary">Per Meter</Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="Rs_per_hour">
                                    <Box>
                                        <Typography variant="body2">Rs / hour</Typography>
                                        <Typography variant="caption" color="text.secondary">Hourly-Based</Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="fixed_amount">
                                    <Box>
                                        <Typography variant="body2">Fixed Amount</Typography>
                                        <Typography variant="caption" color="text.secondary">Flat Rate</Typography>
                                    </Box>
                                </MenuItem>
                            </TextField>
                        </Grid>

                        {/* Formula Preview */}
                        <Grid item xs={12}>
                            <Alert severity="info" sx={{ py: 0.5 }}>
                                <Typography variant="caption">
                                    <strong>Formula:</strong>{' '}
                                    {slabForm.rate_unit === 'Rs_per_100mtr' && `Incentive = (Meters ÷ 100) × ₹${slabForm.incentive_rate || '?'}`}
                                    {slabForm.rate_unit === 'Rs_per_mtr' && `Incentive = Meters × ₹${slabForm.incentive_rate || '?'}`}
                                    {slabForm.rate_unit === 'Rs_per_hour' && `Incentive = Hours × ₹${slabForm.incentive_rate || '?'}`}
                                    {slabForm.rate_unit === 'fixed_amount' && `Incentive = ₹${slabForm.incentive_rate || '?'} (fixed)`}
                                </Typography>
                            </Alert>
                        </Grid>

                        {/* Production Range */}
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" gutterBottom sx={{ mt: 1, fontWeight: 600 }}>
                                Production Range (meters)
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="From (Min)"
                                type="number"
                                fullWidth
                                value={slabForm.production_min}
                                onChange={(e) => setSlabForm({ ...slabForm, production_min: e.target.value })}
                                helperText="Minimum meters"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="To (Max)"
                                type="number"
                                fullWidth
                                value={slabForm.production_max}
                                onChange={(e) => setSlabForm({ ...slabForm, production_max: e.target.value })}
                                placeholder="Leave empty for ∞"
                                helperText="Empty = unlimited"
                            />
                        </Grid>

                        {/* Diameter Range (Optional) */}
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" gutterBottom sx={{ mt: 1, color: 'text.secondary' }}>
                                Diameter Range (Optional)
                            </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Min Diameter (mm)"
                                type="number"
                                fullWidth
                                value={slabForm.diameter_min}
                                onChange={(e) => setSlabForm({ ...slabForm, diameter_min: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Max Diameter (mm)"
                                type="number"
                                fullWidth
                                value={slabForm.diameter_max}
                                onChange={(e) => setSlabForm({ ...slabForm, diameter_max: e.target.value })}
                            />
                        </Grid>

                        {/* Description */}
                        <Grid item xs={12}>
                            <TextField
                                label="Description / Notes"
                                fullWidth
                                multiline
                                rows={2}
                                value={slabForm.description}
                                onChange={(e) => setSlabForm({ ...slabForm, description: e.target.value })}
                                placeholder="e.g., Above 16000 meters @ Rs 2 per 100m"
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenSlabDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveSlab} disabled={!slabForm.incentive_rate || !slabForm.rate_unit}>
                        {editingSlab ? 'Update Slab' : 'Add Slab'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Add Variant Dialog */}
            <Dialog open={openVariantDialog} onClose={() => setOpenVariantDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    Add New Variant
                    <Typography variant="caption" display="block" color="text.secondary">
                        Scheme: {currentScheme?.scheme_name}
                    </Typography>
                </DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                label="Variant Name"
                                fullWidth
                                required
                                value={variantForm.variant_name}
                                onChange={(e) => setVariantForm({ ...variantForm, variant_name: e.target.value })}
                                placeholder="e.g., 0-25mm, Standard, Armoured"
                                helperText="Descriptive name for this variant"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>Diameter Range (for auto-matching)</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Min Diameter (mm)"
                                type="number"
                                fullWidth
                                value={variantForm.min_dia}
                                onChange={(e) => setVariantForm({ ...variantForm, min_dia: e.target.value })}
                                helperText="Leave empty if no minimum"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Max Diameter (mm)"
                                type="number"
                                fullWidth
                                value={variantForm.max_dia}
                                onChange={(e) => setVariantForm({ ...variantForm, max_dia: e.target.value })}
                                helperText="Leave empty if no maximum"
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenVariantDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveVariant} disabled={!variantForm.variant_name}>
                        Add Variant
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Create Scheme Dialog */}
            <Dialog open={openSchemeDialog} onClose={() => setOpenSchemeDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Create Incentive Scheme</DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                label="Scheme Name"
                                fullWidth
                                required
                                value={schemeForm.scheme_name}
                                onChange={(e) => setSchemeForm({ ...schemeForm, scheme_name: e.target.value })}
                                placeholder="e.g., Inner Sheath, Outer Sheath, Standard"
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                select
                                label="Incentive Type"
                                fullWidth
                                required
                                value={schemeForm.incentive_type}
                                onChange={(e) => setSchemeForm({ ...schemeForm, incentive_type: e.target.value })}
                                helperText="How incentive is calculated"
                            >
                                <MenuItem value="METER_BASED">
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>Meter-Based</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            FLOOR(qty/100) × rate — For continuous running machines
                                        </Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="TIME_ADJUSTED">
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>Time-Adjusted</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            (qty × std_hrs / actual_hrs) × rate — For setup-heavy machines
                                        </Typography>
                                    </Box>
                                </MenuItem>
                                <MenuItem value="HOURLY_ONLY">
                                    <Box>
                                        <Typography variant="body2" fontWeight={600}>Hourly-Only</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            hours × hourly_rate — Pure hourly incentive
                                        </Typography>
                                    </Box>
                                </MenuItem>
                            </TextField>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField
                                select
                                label="Calculation Mode"
                                fullWidth
                                value={schemeForm.calculation_mode}
                                onChange={(e) => setSchemeForm({ ...schemeForm, calculation_mode: e.target.value })}
                            >
                                <MenuItem value="FLAT_ON_TOTAL">Flat on Total — Last matching slab rate</MenuItem>
                                <MenuItem value="INCREMENTAL_TIERS">Incremental Tiers — Cumulative slabs</MenuItem>
                            </TextField>
                        </Grid>

                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Standard Shift Hours"
                                type="number"
                                fullWidth
                                value={schemeForm.standard_shift_hours}
                                onChange={(e) => setSchemeForm({ ...schemeForm, standard_shift_hours: e.target.value })}
                                helperText="For time-adjusted calculations"
                                disabled={schemeForm.incentive_type === 'METER_BASED'}
                            />
                        </Grid>

                        {/* Formula Preview */}
                        <Grid item xs={12}>
                            <Alert severity={schemeForm.incentive_type === 'HOURLY_ONLY' ? 'info' : schemeForm.incentive_type === 'TIME_ADJUSTED' ? 'warning' : 'success'} sx={{ py: 0.5 }}>
                                <Typography variant="caption">
                                    <strong>Formula:</strong>{' '}
                                    {schemeForm.incentive_type === 'METER_BASED' && 'Incentive = FLOOR(Meters/100) × 100 ÷ 100 × Rate'}
                                    {schemeForm.incentive_type === 'TIME_ADJUSTED' && `Incentive = (Meters × ${schemeForm.standard_shift_hours} ÷ Actual Hours) ÷ 100 × Rate`}
                                    {schemeForm.incentive_type === 'HOURLY_ONLY' && 'Incentive = Actual Hours × Hourly Rate'}
                                </Typography>
                            </Alert>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenSchemeDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveScheme} disabled={!schemeForm.scheme_name}>
                        Create Scheme
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default MachineDetails;
