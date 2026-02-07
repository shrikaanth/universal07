import React, { useState, useEffect } from 'react';
import {
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Chip,
    TextField,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Card,
    Divider,
    Alert,
    CircularProgress,
    Tooltip,
    Collapse,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';
import {
    ExpandMore as ExpandMoreIcon,
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Settings as SettingsIcon,
    CheckCircle as CheckCircleIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import axios from '../api/axios';

const MachineSchemeManager = ({ open, onClose, machine }) => {
    const [loading, setLoading] = useState(true);
    const [categorySchemes, setCategorySchemes] = useState([]);
    const [expandedCategory, setExpandedCategory] = useState(null);
    const [expandedScheme, setExpandedScheme] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // New Scheme Form
    const [showSchemeForm, setShowSchemeForm] = useState(false);
    const [schemeFormCategoryId, setSchemeFormCategoryId] = useState(null);
    const [schemeForm, setSchemeForm] = useState({
        scheme_name: '',
        calculation_mode: 'FLAT_ON_TOTAL',
        incentive_type: 'METER_BASED',
        standard_shift_hours: 8
    });

    // New Variant Form
    const [showVariantForm, setShowVariantForm] = useState(false);
    const [variantFormSchemeId, setVariantFormSchemeId] = useState(null);
    const [variantForm, setVariantForm] = useState({
        variant_name: '',
        param_json: {}
    });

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
        if (open && machine?.id) {
            fetchCategorySchemes();
        }
    }, [open, machine]);

    const fetchCategorySchemes = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await axios.get(`/schemes/machine/${machine.id}/by-category`);
            if (response.data.success) {
                setCategorySchemes(response.data.data);
                // Auto-expand first category if exists
                if (response.data.data.length > 0) {
                    setExpandedCategory(response.data.data[0].category.id);
                }
            }
        } catch (err) {
            console.error('Error fetching category schemes:', err);
            setError('Failed to load category schemes. Make sure categories are assigned to this machine.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateScheme = async () => {
        try {
            setError(null);
            await axios.post('/schemes', {
                category_id: schemeFormCategoryId,
                scheme_name: schemeForm.scheme_name,
                calculation_mode: schemeForm.calculation_mode,
                incentive_type: schemeForm.incentive_type,
                standard_shift_hours: schemeForm.standard_shift_hours,
                is_active: true
            });
            setSuccess('Scheme created successfully!');
            setShowSchemeForm(false);
            setSchemeForm({
                scheme_name: '',
                calculation_mode: 'FLAT_ON_TOTAL',
                incentive_type: 'METER_BASED',
                standard_shift_hours: 8
            });
            fetchCategorySchemes();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error creating scheme:', err);
            setError(err.response?.data?.message || 'Failed to create scheme');
        }
    };

    const handleCreateVariant = async () => {
        try {
            setError(null);
            await axios.post('/schemes/variant', {
                scheme_id: variantFormSchemeId,
                variant_name: variantForm.variant_name,
                param_json: variantForm.param_json
            });
            setSuccess('Variant created successfully!');
            setShowVariantForm(false);
            setVariantForm({ variant_name: '', param_json: {} });
            fetchCategorySchemes();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error creating variant:', err);
            setError(err.response?.data?.message || 'Failed to create variant');
        }
    };

    const handleCreateSlab = async () => {
        try {
            setError(null);
            await axios.post('/schemes/slab', {
                variant_id: slabFormVariantId,
                production_min: parseFloat(slabForm.production_min) || 0,
                production_max: slabForm.production_max ? parseFloat(slabForm.production_max) : null,
                rate_value: parseFloat(slabForm.rate_value),
                rate_unit: slabForm.rate_unit
            });
            setSuccess('Slab added successfully!');
            setShowSlabForm(false);
            setSlabForm({ production_min: '', production_max: '', rate_value: '', rate_unit: 'per_100_meter' });
            fetchCategorySchemes();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error creating slab:', err);
            setError(err.response?.data?.message || 'Failed to create slab');
        }
    };

    const handleDeleteSlab = async (slabId) => {
        if (!window.confirm('Are you sure you want to delete this slab?')) return;
        try {
            await axios.delete(`/schemes/slab/${slabId}`);
            setSuccess('Slab deleted successfully!');
            fetchCategorySchemes();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError('Failed to delete slab');
        }
    };

    const openSchemeForm = (categoryId) => {
        setSchemeFormCategoryId(categoryId);
        setShowSchemeForm(true);
    };

    const openVariantForm = (schemeId) => {
        setVariantFormSchemeId(schemeId);
        setShowVariantForm(true);
    };

    const openSlabForm = (variantId) => {
        setSlabFormVariantId(variantId);
        setShowSlabForm(true);
    };

    const handleCategoryAccordionChange = (categoryId) => (event, isExpanded) => {
        setExpandedCategory(isExpanded ? categoryId : null);
    };

    const handleSchemeAccordionChange = (schemeId) => (event, isExpanded) => {
        setExpandedScheme(isExpanded ? schemeId : null);
    };

    if (!machine) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h6">Configure Schemes for: {machine.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                        {machine.code} • {machine.department_name} / {machine.section_name}
                    </Typography>
                </Box>
                <IconButton onClick={onClose}><CloseIcon /></IconButton>
            </DialogTitle>

            <DialogContent dividers>
                {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
                {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>{success}</Alert>}

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : categorySchemes.length === 0 ? (
                    <Alert severity="info">
                        No categories assigned to this machine. Please add categories in the Machine Edit form first.
                    </Alert>
                ) : (
                    <Box>
                        {categorySchemes.map((item) => (
                            <Accordion
                                key={item.category.id}
                                expanded={expandedCategory === item.category.id}
                                onChange={handleCategoryAccordionChange(item.category.id)}
                                sx={{ mb: 1 }}
                            >
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                                        <Typography variant="subtitle1" fontWeight={600}>
                                            {item.category.name}
                                        </Typography>
                                        {item.category.is_primary && (
                                            <Chip label="Primary" size="small" color="primary" />
                                        )}
                                        <Chip
                                            label={`${item.schemes.length} Scheme${item.schemes.length !== 1 ? 's' : ''}`}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </Box>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            {item.category.description || 'No description'}
                                        </Typography>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            startIcon={<AddIcon />}
                                            onClick={() => openSchemeForm(item.category.id)}
                                        >
                                            Add Scheme
                                        </Button>
                                    </Box>

                                    {/* Scheme Form */}
                                    <Collapse in={showSchemeForm && schemeFormCategoryId === item.category.id}>
                                        <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                                            <Typography variant="subtitle2" gutterBottom>New Scheme</Typography>
                                            <Grid container spacing={2}>
                                                <Grid item xs={12} md={4}>
                                                    <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="Scheme Name"
                                                        value={schemeForm.scheme_name}
                                                        onChange={(e) => setSchemeForm({ ...schemeForm, scheme_name: e.target.value })}
                                                        placeholder="e.g., Standard Production Scheme"
                                                    />
                                                </Grid>
                                                <Grid item xs={12} sm={6} md={3}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel>Calculation Mode</InputLabel>
                                                        <Select
                                                            value={schemeForm.calculation_mode}
                                                            label="Calculation Mode"
                                                            onChange={(e) => setSchemeForm({ ...schemeForm, calculation_mode: e.target.value })}
                                                        >
                                                            <MenuItem value="FLAT_ON_TOTAL">Flat on Total</MenuItem>
                                                            <MenuItem value="INCREMENTAL_TIERS">Incremental Tiers</MenuItem>
                                                            <MenuItem value="HOURLY_ONLY">Hourly Rate</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Grid>
                                                <Grid item xs={12} sm={6} md={3}>
                                                    <FormControl fullWidth size="small">
                                                        <InputLabel>Incentive Type</InputLabel>
                                                        <Select
                                                            value={schemeForm.incentive_type}
                                                            label="Incentive Type"
                                                            onChange={(e) => setSchemeForm({ ...schemeForm, incentive_type: e.target.value })}
                                                        >
                                                            <MenuItem value="METER_BASED">Meter-Based</MenuItem>
                                                            <MenuItem value="TIME_ADJUSTED">Time-Adjusted</MenuItem>
                                                            <MenuItem value="HOURLY_ONLY">Hourly-Only</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                </Grid>
                                                <Grid item xs={12} md={2}>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            onClick={handleCreateScheme}
                                                            disabled={!schemeForm.scheme_name}
                                                        >
                                                            Save
                                                        </Button>
                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            onClick={() => setShowSchemeForm(false)}
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Card>
                                    </Collapse>

                                    {/* Schemes List */}
                                    {item.schemes.length === 0 ? (
                                        <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                                            No schemes configured for this category yet.
                                        </Typography>
                                    ) : (
                                        item.schemes.map((scheme) => (
                                            <Accordion
                                                key={scheme.id}
                                                expanded={expandedScheme === scheme.id}
                                                onChange={handleSchemeAccordionChange(scheme.id)}
                                                sx={{ mb: 1, bgcolor: 'background.paper' }}
                                            >
                                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                        <SettingsIcon fontSize="small" color="action" />
                                                        <Typography fontWeight={500}>{scheme.scheme_name}</Typography>
                                                        <Chip
                                                            label={scheme.incentive_type}
                                                            size="small"
                                                            sx={{ bgcolor: 'blue.50', color: 'blue.700' }}
                                                        />
                                                        <Chip
                                                            label={`${scheme.variants?.length || 0} Variant${scheme.variants?.length !== 1 ? 's' : ''}`}
                                                            size="small"
                                                            variant="outlined"
                                                        />
                                                    </Box>
                                                </AccordionSummary>
                                                <AccordionDetails>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                                        <Typography variant="body2" color="text.secondary">
                                                            Mode: {scheme.calculation_mode} • Shift Hours: {scheme.standard_shift_hours}
                                                        </Typography>
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            startIcon={<AddIcon />}
                                                            onClick={() => openVariantForm(scheme.id)}
                                                        >
                                                            Add Variant
                                                        </Button>
                                                    </Box>

                                                    {/* Variant Form */}
                                                    <Collapse in={showVariantForm && variantFormSchemeId === scheme.id}>
                                                        <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                                                            <Typography variant="subtitle2" gutterBottom>New Variant</Typography>
                                                            <Grid container spacing={2} alignItems="center">
                                                                <Grid item xs={12} md={8}>
                                                                    <TextField
                                                                        fullWidth
                                                                        size="small"
                                                                        label="Variant Name"
                                                                        value={variantForm.variant_name}
                                                                        onChange={(e) => setVariantForm({ ...variantForm, variant_name: e.target.value })}
                                                                        placeholder="e.g., 0-5mm Diameter"
                                                                    />
                                                                </Grid>
                                                                <Grid item xs={12} md={4}>
                                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                                        <Button
                                                                            variant="contained"
                                                                            size="small"
                                                                            onClick={handleCreateVariant}
                                                                            disabled={!variantForm.variant_name}
                                                                        >
                                                                            Save
                                                                        </Button>
                                                                        <Button
                                                                            variant="outlined"
                                                                            size="small"
                                                                            onClick={() => setShowVariantForm(false)}
                                                                        >
                                                                            Cancel
                                                                        </Button>
                                                                    </Box>
                                                                </Grid>
                                                            </Grid>
                                                        </Card>
                                                    </Collapse>

                                                    {/* Variants List */}
                                                    {scheme.variants && scheme.variants.length > 0 ? (
                                                        scheme.variants.map((variant) => (
                                                            <Card key={variant.id} variant="outlined" sx={{ mb: 2, p: 2 }}>
                                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                                                    <Typography variant="subtitle2" fontWeight={600}>
                                                                        {variant.variant_name}
                                                                    </Typography>
                                                                    <Button
                                                                        size="small"
                                                                        startIcon={<AddIcon />}
                                                                        onClick={() => openSlabForm(variant.id)}
                                                                    >
                                                                        Add Slab
                                                                    </Button>
                                                                </Box>

                                                                {/* Slab Form */}
                                                                <Collapse in={showSlabForm && slabFormVariantId === variant.id}>
                                                                    <Card variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'grey.100' }}>
                                                                        <Typography variant="caption" gutterBottom>New Slab</Typography>
                                                                        <Grid container spacing={2} alignItems="center">
                                                                            <Grid item xs={12} sm={6} md={2}>
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    type="number"
                                                                                    label="From (Min)"
                                                                                    value={slabForm.production_min}
                                                                                    onChange={(e) => setSlabForm({ ...slabForm, production_min: e.target.value })}
                                                                                />
                                                                            </Grid>
                                                                            <Grid item xs={12} sm={6} md={2}>
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    type="number"
                                                                                    label="To (Max)"
                                                                                    value={slabForm.production_max}
                                                                                    onChange={(e) => setSlabForm({ ...slabForm, production_max: e.target.value })}
                                                                                    placeholder="Leave empty for no limit"
                                                                                />
                                                                            </Grid>
                                                                            <Grid item xs={12} sm={6} md={2}>
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    type="number"
                                                                                    label="Rate (₹)"
                                                                                    value={slabForm.rate_value}
                                                                                    onChange={(e) => setSlabForm({ ...slabForm, rate_value: e.target.value })}
                                                                                />
                                                                            </Grid>
                                                                            <Grid item xs={12} sm={6} md={3}>
                                                                                <FormControl fullWidth size="small">
                                                                                    <InputLabel>Unit</InputLabel>
                                                                                    <Select
                                                                                        value={slabForm.rate_unit}
                                                                                        label="Unit"
                                                                                        onChange={(e) => setSlabForm({ ...slabForm, rate_unit: e.target.value })}
                                                                                    >
                                                                                        <MenuItem value="per_100_meter">Per 100 Meter</MenuItem>
                                                                                        <MenuItem value="per_kg">Per KG</MenuItem>
                                                                                        <MenuItem value="per_km">Per KM</MenuItem>
                                                                                        <MenuItem value="flat">Flat</MenuItem>
                                                                                    </Select>
                                                                                </FormControl>
                                                                            </Grid>
                                                                            <Grid item xs={12} md={3}>
                                                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                                                    <Button
                                                                                        variant="contained"
                                                                                        size="small"
                                                                                        onClick={handleCreateSlab}
                                                                                        disabled={!slabForm.rate_value}
                                                                                    >
                                                                                        Save
                                                                                    </Button>
                                                                                    <Button
                                                                                        variant="outlined"
                                                                                        size="small"
                                                                                        onClick={() => setShowSlabForm(false)}
                                                                                    >
                                                                                        Cancel
                                                                                    </Button>
                                                                                </Box>
                                                                            </Grid>
                                                                        </Grid>
                                                                    </Card>
                                                                </Collapse>

                                                                {/* Slabs Table */}
                                                                {variant.slabs && variant.slabs.length > 0 ? (
                                                                    <TableContainer>
                                                                        <Table size="small">
                                                                            <TableHead>
                                                                                <TableRow>
                                                                                    <TableCell>#</TableCell>
                                                                                    <TableCell>From</TableCell>
                                                                                    <TableCell>To</TableCell>
                                                                                    <TableCell>Rate (₹)</TableCell>
                                                                                    <TableCell>Unit</TableCell>
                                                                                    <TableCell align="right">Actions</TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            <TableBody>
                                                                                {variant.slabs.map((slab, idx) => (
                                                                                    <TableRow key={slab.id}>
                                                                                        <TableCell>{slab.slab_order || idx + 1}</TableCell>
                                                                                        <TableCell>{slab.from_qty}</TableCell>
                                                                                        <TableCell>{slab.to_qty ?? '∞'}</TableCell>
                                                                                        <TableCell>{slab.rate_value}</TableCell>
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
                                                                ) : (
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        No slabs configured. Add slabs to define incentive rates.
                                                                    </Typography>
                                                                )}
                                                            </Card>
                                                        ))
                                                    ) : (
                                                        <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                                                            No variants configured. Add variants to define different size/diameter ranges.
                                                        </Typography>
                                                    )}
                                                </AccordionDetails>
                                            </Accordion>
                                        ))
                                    )}
                                </AccordionDetails>
                            </Accordion>
                        ))}
                    </Box>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default MachineSchemeManager;
