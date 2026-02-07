import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    Grid,
    TextField,
    Button,
    Typography,
    MenuItem,
    FormControlLabel,
    Switch,
    Breadcrumbs,
    Link,
    Alert,
    CircularProgress,
    Autocomplete,
    Chip,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    FormControl,
    InputLabel,
    Select,
    IconButton,
    Divider,
    List,
    ListItem,
    ListItemText,
    Collapse,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip
} from '@mui/material';
import {
    Save as SaveIcon,
    ArrowBack as ArrowBackIcon,
    NavigateNext as NavigateNextIcon,
    ExpandMore as ExpandMoreIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Settings as SettingsIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import axios from '../api/axios';

const MachineForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEdit);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Dropdown data
    const [divisions, setDivisions] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [sections, setSections] = useState([]);
    const [categories, setCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);

    // Multi-category selection
    const [selectedCategories, setSelectedCategories] = useState([]);

    const [formData, setFormData] = useState({
        division_id: '',
        department_id: '',
        section_id: '',
        category_id: '', // Legacy - kept for backward compatibility
        subcategory_id: '',
        name: '',
        code: '',
        machine_type: '',
        size_changeover_applicable: false,
        size_changeover_incentive: '',
        size_changeover_time_hours: '',
        notes: ''
    });

    // Category Scheme Management
    const [selectedCategoryForScheme, setSelectedCategoryForScheme] = useState(null);
    const [categorySchemes, setCategorySchemes] = useState([]);
    const [loadingSchemes, setLoadingSchemes] = useState(false);
    const [expandedScheme, setExpandedScheme] = useState(null);

    // New Scheme Form
    const [showSchemeForm, setShowSchemeForm] = useState(false);
    const [schemeForm, setSchemeForm] = useState({
        scheme_name: '',
        calculation_mode: 'FLAT_ON_TOTAL',
        incentive_type: 'METER_BASED',
        standard_shift_hours: 8
    });

    // New Variant Form
    const [showVariantForm, setShowVariantForm] = useState(false);
    const [variantFormSchemeId, setVariantFormSchemeId] = useState(null);
    const [variantForm, setVariantForm] = useState({ variant_name: '' });

    // New Slab Form
    const [showSlabForm, setShowSlabForm] = useState(false);
    const [slabFormVariantId, setSlabFormVariantId] = useState(null);
    const [slabForm, setSlabForm] = useState({
        production_min: '',
        production_max: '',
        rate_value: '',
        rate_unit: 'per_100_meter'
    });

    useEffect(() => {
        fetchDropdowns();
        if (isEdit) {
            fetchMachineDetails();
        }
    }, [id]);

    const fetchDropdowns = async () => {
        try {
            const [divRes, catRes] = await Promise.all([
                axios.get('/master/divisions'),
                axios.get('/master/categories')
            ]);
            setDivisions(divRes.data.data);
            setCategories(catRes.data.data);
        } catch (err) {
            console.error('Error loading dropdowns:', err);
        }
    };

    const fetchMachineDetails = async () => {
        try {
            const response = await axios.get(`/master/machines/details/${id}`);
            if (response.data.success) {
                const m = response.data.data;
                // Fetch dependent dropdowns
                if (m.division_id) handleDivisionChange(m.division_id, true);
                if (m.department_id) handleDepartmentChange(m.department_id, true);
                if (m.category_id) handleCategoryChange(m.category_id, true);

                setFormData({
                    division_id: m.division_id || '',
                    department_id: m.department_id || '',
                    section_id: m.section_id || '',
                    category_id: m.category_id || '',
                    subcategory_id: m.subcategory_id || '',
                    name: m.name,
                    code: m.code,
                    machine_type: m.machine_type || '',
                    size_changeover_applicable: Boolean(m.size_changeover_applicable),
                    size_changeover_incentive: m.size_changeover_incentive || '',
                    size_changeover_time_hours: m.size_changeover_time_hours || '',
                    notes: m.notes || ''
                });

                // Fetch machine categories from junction table
                try {
                    const catRes = await axios.get(`/master/machines/${id}/categories`);
                    if (catRes.data.success && catRes.data.data.length > 0) {
                        setSelectedCategories(catRes.data.data);
                    } else if (m.category_id) {
                        // Fallback to legacy category_id
                        const legacyCat = categories.find(c => c.id === m.category_id);
                        if (legacyCat) setSelectedCategories([legacyCat]);
                    }
                } catch (catErr) {
                    console.error('Error loading machine categories:', catErr);
                    // Fallback to legacy
                    if (m.category_id) {
                        const legacyCat = categories.find(c => c.id === m.category_id);
                        if (legacyCat) setSelectedCategories([legacyCat]);
                    }
                }
            }
        } catch (err) {
            setError('Failed to load machine details');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleDivisionChange = async (divId, preserveChild = false) => {
        if (!preserveChild) {
            setFormData(prev => ({ ...prev, division_id: divId, department_id: '', section_id: '' }));
            setDepartments([]);
            setSections([]);
        }
        if (divId) {
            try {
                const res = await axios.get(`/master/departments/${divId}`);
                setDepartments(res.data.data);
            } catch (err) {
                console.error(err);
            }
        }
    };

    const handleDepartmentChange = async (deptId, preserveChild = false) => {
        if (!preserveChild) {
            setFormData(prev => ({ ...prev, department_id: deptId, section_id: '' }));
            setSections([]);
        }
        if (deptId) {
            try {
                const res = await axios.get(`/master/sections/${deptId}`);
                setSections(res.data.data);
            } catch (err) {
                console.error(err);
            }
        }
    };

    const handleCategoryChange = async (catId, preserveChild = false) => {
        if (!preserveChild) {
            setFormData(prev => ({ ...prev, category_id: catId, subcategory_id: '' }));
            setSubcategories([]);
        }
        if (catId) {
            try {
                const res = await axios.get(`/master/categories/${catId}/subcategories`);
                setSubcategories(res.data.data);
            } catch (err) {
                console.error(err);
            }
        }
    };

    // Fetch schemes for selected category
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
        } catch (err) {
            console.error('Error fetching category schemes:', err);
        } finally {
            setLoadingSchemes(false);
        }
    };

    const handleCategoryForSchemeChange = (categoryId) => {
        // Find the category from all categories
        const cat = categories.find(c => c.id === categoryId);
        if (!cat) return;

        // Auto-add category to selectedCategories if not already there
        const isAlreadySelected = selectedCategories.some(c => c.id === categoryId);
        if (!isAlreadySelected) {
            setSelectedCategories(prev => [...prev, cat]);
        }

        setSelectedCategoryForScheme(cat);
        fetchCategorySchemes(categoryId);
        setShowSchemeForm(false);
        setShowVariantForm(false);
        setShowSlabForm(false);
    };

    const handleCreateScheme = async () => {
        if (!selectedCategoryForScheme) return;
        try {
            await axios.post('/schemes', {
                category_id: selectedCategoryForScheme.id,
                scheme_name: schemeForm.scheme_name,
                calculation_mode: schemeForm.calculation_mode,
                incentive_type: schemeForm.incentive_type,
                standard_shift_hours: schemeForm.standard_shift_hours,
                is_active: true
            });
            setSchemeForm({ scheme_name: '', calculation_mode: 'FLAT_ON_TOTAL', incentive_type: 'METER_BASED', standard_shift_hours: 8 });
            setShowSchemeForm(false);
            fetchCategorySchemes(selectedCategoryForScheme.id);
        } catch (err) {
            console.error('Error creating scheme:', err);
            alert('Failed to create scheme: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleCreateVariant = async () => {
        try {
            await axios.post('/schemes/variant', {
                scheme_id: variantFormSchemeId,
                variant_name: variantForm.variant_name,
                param_json: {}
            });
            setVariantForm({ variant_name: '' });
            setShowVariantForm(false);
            fetchCategorySchemes(selectedCategoryForScheme.id);
        } catch (err) {
            console.error('Error creating variant:', err);
            alert('Failed to create variant');
        }
    };

    const handleCreateSlab = async () => {
        try {
            await axios.post('/schemes/slab', {
                variant_id: slabFormVariantId,
                production_min: parseFloat(slabForm.production_min) || 0,
                production_max: slabForm.production_max ? parseFloat(slabForm.production_max) : null,
                rate_value: parseFloat(slabForm.rate_value),
                rate_unit: slabForm.rate_unit
            });
            setSlabForm({ production_min: '', production_max: '', rate_value: '', rate_unit: 'per_100_meter' });
            setShowSlabForm(false);
            fetchCategorySchemes(selectedCategoryForScheme.id);
        } catch (err) {
            console.error('Error creating slab:', err);
            alert('Failed to create slab');
        }
    };

    const handleDeleteSlab = async (slabId) => {
        if (!window.confirm('Delete this slab?')) return;
        try {
            await axios.delete(`/schemes/slab/${slabId}`);
            fetchCategorySchemes(selectedCategoryForScheme.id);
        } catch (err) {
            alert('Failed to delete slab');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setLoading(true);

        try {
            const payload = {
                ...formData,
                category_id: selectedCategories.length > 0 ? selectedCategories[0].id : null,
                subcategory_id: formData.subcategory_id || null,
                size_changeover_incentive: formData.size_changeover_incentive || 0,
                size_changeover_time_hours: formData.size_changeover_time_hours || 0
            };

            let machineId = id;

            if (isEdit) {
                await axios.put(`/master/machines/${id}`, payload);
                setSuccess('Machine updated successfully');
            } else {
                const res = await axios.post('/master/machines', payload);
                machineId = res.data.data.id;
                setSuccess('Machine created successfully');
            }

            // Sync categories to junction table
            if (selectedCategories.length > 0) {
                await axios.put(`/master/machines/${machineId}/categories/sync`, {
                    category_ids: selectedCategories.map(c => c.id)
                });
            }

            setTimeout(() => navigate('/masters/machines'), 1500);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to save machine');
            setLoading(false);
        }
    };

    if (initialLoading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}><CircularProgress /></Box>;
    }

    return (
        <Box>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
                <Link color="inherit" href="/masters" onClick={(e) => { e.preventDefault(); navigate('/masters'); }}>
                    Masters
                </Link>
                <Link color="inherit" href="/masters/machines" onClick={(e) => { e.preventDefault(); navigate('/masters/machines'); }}>
                    Machines
                </Link>
                <Typography color="text.primary">{isEdit ? 'Edit Machine' : 'New Machine'}</Typography>
            </Breadcrumbs>

            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                    {isEdit ? `Edit Machine: ${formData.name}` : 'Add New Machine'}
                </Typography>
                <Typography color="text.secondary">
                    Configure machine details, categorization, and incentive rules.
                </Typography>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 3 }}>{success}</Alert>}

            <form onSubmit={handleSubmit}>
                <Grid container spacing={3}>
                    {/* Location Details */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                            <Typography variant="h6" gutterBottom fontWeight={600}>Location & Classification</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Division"
                                        value={formData.division_id}
                                        onChange={(e) => handleDivisionChange(e.target.value)}
                                        required
                                    >
                                        {divisions.map(d => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Department"
                                        value={formData.department_id}
                                        onChange={(e) => handleDepartmentChange(e.target.value)}
                                        required
                                        disabled={!formData.division_id}
                                    >
                                        {departments.map(d => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Section"
                                        value={formData.section_id}
                                        onChange={(e) => setFormData({ ...formData, section_id: e.target.value })}
                                        required
                                        disabled={!formData.department_id}
                                    >
                                        {sections.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                            </Grid>
                        </Card>
                    </Grid>

                    {/* Machine Details */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                            <Typography variant="h6" gutterBottom fontWeight={600}>Machine Details</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={8}>
                                    <TextField
                                        fullWidth
                                        label="Machine Name"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <TextField
                                        fullWidth
                                        label="Machine Code"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Machine Type / Model"
                                        value={formData.machine_type}
                                        onChange={(e) => setFormData({ ...formData, machine_type: e.target.value })}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <Autocomplete
                                        multiple
                                        options={categories}
                                        getOptionLabel={(option) => option.name}
                                        value={selectedCategories}
                                        onChange={(event, newValue) => {
                                            setSelectedCategories(newValue);
                                        }}
                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                        renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                                <Chip
                                                    variant="outlined"
                                                    label={option.name}
                                                    {...getTagProps({ index })}
                                                    color={index === 0 ? "primary" : "default"}
                                                    size="small"
                                                />
                                            ))
                                        }
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Categories"
                                                placeholder="Select categories..."
                                                helperText="First selected category is the primary. Machine can belong to multiple categories."
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Subcategory"
                                        value={formData.subcategory_id}
                                        onChange={(e) => setFormData({ ...formData, subcategory_id: e.target.value })}
                                        disabled={selectedCategories.length === 0}
                                    >
                                        <MenuItem value=""><em>None</em></MenuItem>
                                        {subcategories.map(sc => <MenuItem key={sc.id} value={sc.id}>{sc.name}</MenuItem>)}
                                    </TextField>
                                </Grid>
                            </Grid>
                        </Card>
                    </Grid>

                    {/* Category Scheme Configuration - Always show after Machine Details */}
                    <Grid item xs={12}>
                        <Card sx={{ p: 3, borderRadius: 3 }}>
                            <Typography variant="h6" gutterBottom fontWeight={600}>
                                <SettingsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                                Category Scheme Configuration
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Select a category to configure incentive schemes, variants, and slabs. The category will be automatically assigned to this machine.
                            </Typography>

                            <Grid container spacing={2} alignItems="center">
                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel>Select Category</InputLabel>
                                        <Select
                                            value={selectedCategoryForScheme?.id || ''}
                                            label="Select Category"
                                            onChange={(e) => handleCategoryForSchemeChange(e.target.value)}
                                        >
                                            {categories.map(cat => (
                                                <MenuItem key={cat.id} value={cat.id}>
                                                    {cat.name}
                                                    {selectedCategories.some(sc => sc.id === cat.id) &&
                                                        <Chip label="Assigned" size="small" color="success" sx={{ ml: 1, height: 18 }} />}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                {selectedCategories.length > 0 && (
                                    <Grid item xs={12} md={8}>
                                        <Typography variant="body2" color="text.secondary">
                                            Assigned categories: {selectedCategories.map(c => (
                                                <Chip
                                                    key={c.id}
                                                    label={c.name}
                                                    size="small"
                                                    sx={{ mr: 0.5 }}
                                                    onClick={() => handleCategoryForSchemeChange(c.id)}
                                                    color={selectedCategoryForScheme?.id === c.id ? 'primary' : 'default'}
                                                />
                                            ))}
                                        </Typography>
                                    </Grid>
                                )}
                            </Grid>

                            {selectedCategoryForScheme && (
                                <Box sx={{ mt: 3 }}>
                                    <Divider sx={{ mb: 2 }} />
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                        <Typography variant="subtitle1" fontWeight={600}>
                                            Schemes for: {selectedCategoryForScheme.name}
                                        </Typography>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            startIcon={<AddIcon />}
                                            onClick={() => setShowSchemeForm(!showSchemeForm)}
                                        >
                                            {showSchemeForm ? 'Cancel' : 'Add Scheme'}
                                        </Button>
                                    </Box>

                                    {/* New Scheme Form */}
                                    <Collapse in={showSchemeForm}>
                                        <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                                            <Grid container spacing={2} alignItems="center">
                                                <Grid item xs={12} md={4}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="Scheme Name"
                                                        value={schemeForm.scheme_name}
                                                        onChange={(e) => setSchemeForm({ ...schemeForm, scheme_name: e.target.value })}
                                                    />
                                                </Grid>
                                                <Grid item xs={12} sm={6} md={2}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel>Mode</InputLabel>
                                                        <Select
                                                            value={schemeForm.calculation_mode}
                                                            label="Mode"
                                                            onChange={(e) => setSchemeForm({ ...schemeForm, calculation_mode: e.target.value })}
                                                        >
                                                            <MenuItem value="FLAT_ON_TOTAL">Flat on Total</MenuItem>
                                                            <MenuItem value="SLAB_DIFFERENTIAL">Slab Differential</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Grid>
                                                <Grid item xs={12} sm={6} md={2}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel>Type</InputLabel>
                                                        <Select
                                                            value={schemeForm.incentive_type}
                                                            label="Type"
                                                            onChange={(e) => setSchemeForm({ ...schemeForm, incentive_type: e.target.value })}
                                                        >
                                                            <MenuItem value="METER_BASED">Meter-Based</MenuItem>
                                                            <MenuItem value="TIME_ADJUSTED">Time-Adjusted</MenuItem>
                                                            <MenuItem value="HOURLY_ONLY">Hourly-Only</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Grid>
                                                <Grid item xs={12} md={2}>
                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        onClick={handleCreateScheme}
                                                        disabled={!schemeForm.scheme_name}
                                                    >
                                                        Save Scheme
                                                    </Button>
                                                </Grid>
                                            </Grid>
                                        </Card>
                                    </Collapse>

                                    {/* Schemes List */}
                                    {loadingSchemes ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                            <CircularProgress size={24} />
                                        </Box>
                                    ) : categorySchemes.length === 0 ? (
                                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                                            No schemes configured. Click "Add Scheme" to create one.
                                        </Typography>
                                    ) : (
                                        categorySchemes.map(scheme => (
                                            <Accordion
                                                key={scheme.id}
                                                expanded={expandedScheme === scheme.id}
                                                onChange={(e, exp) => setExpandedScheme(exp ? scheme.id : null)}
                                                sx={{ mb: 1 }}
                                            >
                                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography fontWeight={500}>{scheme.scheme_name}</Typography>
                                                        <Chip label={scheme.incentive_type} size="small" color="primary" variant="outlined" />
                                                        <Chip label={`${scheme.variants?.length || 0} variants`} size="small" variant="outlined" />
                                                    </Box>
                                                </AccordionSummary>
                                                <AccordionDetails>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Mode: {scheme.calculation_mode}
                                                        </Typography>
                                                        <Button
                                                            size="small"
                                                            startIcon={<AddIcon />}
                                                            onClick={() => {
                                                                setVariantFormSchemeId(scheme.id);
                                                                setShowVariantForm(show => show && variantFormSchemeId === scheme.id ? false : true);
                                                            }}
                                                        >
                                                            Add Variant
                                                        </Button>
                                                    </Box>

                                                    {/* Variant Form */}
                                                    <Collapse in={showVariantForm && variantFormSchemeId === scheme.id}>
                                                        <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                                                            <Grid container spacing={2} alignItems="center">
                                                                <Grid item xs={12} sm={8}>
                                                                    <TextField
                                                                        fullWidth
                                                                        size="small"
                                                                        label="Variant Name (e.g., 0-5mm Diameter)"
                                                                        value={variantForm.variant_name}
                                                                        onChange={(e) => setVariantForm({ variant_name: e.target.value })}
                                                                    />
                                                                </Grid>
                                                                <Grid item xs={12} sm={4}>
                                                                    <Button
                                                                        variant="contained"
                                                                        size="small"
                                                                        onClick={handleCreateVariant}
                                                                        disabled={!variantForm.variant_name}
                                                                    >
                                                                        Save Variant
                                                                    </Button>
                                                                </Grid>
                                                            </Grid>
                                                        </Card>
                                                    </Collapse>

                                                    {/* Variants */}
                                                    {scheme.variants && scheme.variants.length > 0 ? (
                                                        scheme.variants.map(variant => (
                                                            <Card key={variant.id} variant="outlined" sx={{ p: 2, mb: 1 }}>
                                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                                                    <Typography variant="subtitle2">{variant.variant_name}</Typography>
                                                                    <Button
                                                                        size="small"
                                                                        startIcon={<AddIcon />}
                                                                        onClick={() => {
                                                                            setSlabFormVariantId(variant.id);
                                                                            setShowSlabForm(show => show && slabFormVariantId === variant.id ? false : true);
                                                                        }}
                                                                    >
                                                                        Add Slab
                                                                    </Button>
                                                                </Box>

                                                                {/* Slab Form */}
                                                                <Collapse in={showSlabForm && slabFormVariantId === variant.id}>
                                                                    <Card variant="outlined" sx={{ p: 1, mb: 1, bgcolor: 'grey.100' }}>
                                                                        <Grid container spacing={1} alignItems="center">
                                                                            <Grid item xs={4} sm={2}>
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    type="number"
                                                                                    label="From"
                                                                                    value={slabForm.production_min}
                                                                                    onChange={(e) => setSlabForm({ ...slabForm, production_min: e.target.value })}
                                                                                />
                                                                            </Grid>
                                                                            <Grid item xs={4} sm={2}>
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    type="number"
                                                                                    label="To"
                                                                                    value={slabForm.production_max}
                                                                                    onChange={(e) => setSlabForm({ ...slabForm, production_max: e.target.value })}
                                                                                />
                                                                            </Grid>
                                                                            <Grid item xs={4} sm={2}>
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    type="number"
                                                                                    label="Rate ₹"
                                                                                    value={slabForm.rate_value}
                                                                                    onChange={(e) => setSlabForm({ ...slabForm, rate_value: e.target.value })}
                                                                                />
                                                                            </Grid>
                                                                            <Grid item xs={6} sm={3}>
                                                                                <FormControl fullWidth size="small">
                                                                                    <InputLabel>Unit</InputLabel>
                                                                                    <Select
                                                                                        value={slabForm.rate_unit}
                                                                                        label="Unit"
                                                                                        onChange={(e) => setSlabForm({ ...slabForm, rate_unit: e.target.value })}
                                                                                    >
                                                                                        <MenuItem value="per_100_meter">Per 100m</MenuItem>
                                                                                        <MenuItem value="per_kg">Per KG</MenuItem>
                                                                                        <MenuItem value="per_km">Per KM</MenuItem>
                                                                                        <MenuItem value="flat">Flat</MenuItem>
                                                                                    </Select>
                                                                                </FormControl>
                                                                            </Grid>
                                                                            <Grid item xs={6} sm={3}>
                                                                                <Button
                                                                                    variant="contained"
                                                                                    size="small"
                                                                                    fullWidth
                                                                                    onClick={handleCreateSlab}
                                                                                    disabled={!slabForm.rate_value}
                                                                                >
                                                                                    Save
                                                                                </Button>
                                                                            </Grid>
                                                                        </Grid>
                                                                    </Card>
                                                                </Collapse>

                                                                {/* Slabs Table */}
                                                                {variant.slabs && variant.slabs.length > 0 && (
                                                                    <TableContainer sx={{ mt: 1 }}>
                                                                        <Table size="small">
                                                                            <TableHead>
                                                                                <TableRow>
                                                                                    <TableCell>From</TableCell>
                                                                                    <TableCell>To</TableCell>
                                                                                    <TableCell>Rate</TableCell>
                                                                                    <TableCell>Unit</TableCell>
                                                                                    <TableCell align="right">Action</TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            <TableBody>
                                                                                {variant.slabs.map(slab => (
                                                                                    <TableRow key={slab.id}>
                                                                                        <TableCell>{slab.from_qty}</TableCell>
                                                                                        <TableCell>{slab.to_qty ?? '∞'}</TableCell>
                                                                                        <TableCell>₹{slab.rate_value}</TableCell>
                                                                                        <TableCell>{slab.rate_unit}</TableCell>
                                                                                        <TableCell align="right">
                                                                                            <IconButton
                                                                                                size="small"
                                                                                                color="error"
                                                                                                onClick={() => handleDeleteSlab(slab.id)}
                                                                                            >
                                                                                                <DeleteIcon fontSize="small" />
                                                                                            </IconButton>
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                ))}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </TableContainer>
                                                                )}
                                                            </Card>
                                                        ))
                                                    ) : (
                                                        <Typography variant="body2" color="text.secondary">
                                                            No variants. Add a variant to define size/diameter ranges.
                                                        </Typography>
                                                    )}
                                                </AccordionDetails>
                                            </Accordion>
                                        ))
                                    )}
                                </Box>
                            )}
                        </Card>
                    </Grid>

                    {/* Incentive Rules */}
                    <Grid item xs={12}>
                        <Card sx={{ p: 3, borderRadius: 3 }}>
                            <Typography variant="h6" gutterBottom fontWeight={600}>Legacy Incentive Settings</Typography>
                            <Grid container spacing={2} alignItems="center">
                                <Grid item xs={12} md={4}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={formData.size_changeover_applicable}
                                                onChange={(e) => setFormData({ ...formData, size_changeover_applicable: e.target.checked })}
                                            />
                                        }
                                        label="Size Changeover Bonus Applicable"
                                    />
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Incentive Rate (₹)"
                                        value={formData.size_changeover_incentive}
                                        onChange={(e) => setFormData({ ...formData, size_changeover_incentive: e.target.value })}
                                        disabled={!formData.size_changeover_applicable}
                                    />
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Std Time (Hours)"
                                        value={formData.size_changeover_time_hours}
                                        onChange={(e) => setFormData({ ...formData, size_changeover_time_hours: e.target.value })}
                                        disabled={!formData.size_changeover_applicable}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={2}
                                        label="Additional Notes"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    />
                                </Grid>
                            </Grid>
                        </Card>
                    </Grid>

                    {/* Actions */}
                    <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate('/masters/machines')}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            startIcon={<SaveIcon />}
                            disabled={loading}
                            sx={{ minWidth: 120 }}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Save Machine'}
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </Box >
    );
};

export default MachineForm;
