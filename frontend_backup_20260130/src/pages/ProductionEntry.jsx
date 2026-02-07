import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    Typography,
    TextField,
    Button,
    Grid,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Alert,
    Divider,
    Paper,
    CircularProgress
} from '@mui/material';
import {
    Calculate as CalculateIcon,
    Save as SaveIcon,
    Refresh as RefreshIcon
} from '@mui/icons-material';
import axios from '../api/axios';
import { useParams, useNavigate } from 'react-router-dom';

const ProductionEntry = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    // Form State
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        shift: 'A',
        machine_id: '',
        variant_id: '',
        cable_diameter: '',
        produced_qty: '',
        hours_run: 8,
        workers_count: 1,
        size_changeovers: 0,
        faults_repaired: 0,
        oc_number: ''
    });

    // Data State
    const [machines, setMachines] = useState([]);
    const [schemes, setSchemes] = useState([]);
    const [variants, setVariants] = useState([]);

    // UI State
    const [loading, setLoading] = useState(false);
    const [calculating, setCalculating] = useState(false);
    const [previewResult, setPreviewResult] = useState(null);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        const init = async () => {
            await fetchMachines();
            if (isEditMode) {
                fetchEntryDetails(id);
            }
        };
        init();
    }, [id]);

    const fetchEntryDetails = async (entryId) => {
        try {
            setLoading(true);
            const response = await axios.get(`/production/entry/${entryId}`);
            if (response.data.success) {
                const data = response.data.data;

                // Ensure IDs are integers for consistent comparison
                const machineId = parseInt(data.machine_id);
                const variantId = data.variant_id ? parseInt(data.variant_id) : '';

                // Fetch machine details and get variants directly (don't rely on state)
                const loadedVariants = await loadMachineDetails(machineId);

                // Format date to YYYY-MM-DD
                const dateStr = data.date ? new Date(data.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];

                // Verify the variant exists in loaded variants (use parseInt for consistent comparison)
                const variantExists = loadedVariants.some(v => parseInt(v.id) === variantId);

                console.log('Edit mode - Loading entry:', {
                    machineId,
                    variantId,
                    variantExists,
                    loadedVariantsCount: loadedVariants.length,
                    qty: data.qty || data.produced_qty
                });

                setFormData({
                    date: dateStr,
                    shift: data.shift || 'A',
                    machine_id: machineId,
                    variant_id: variantExists ? variantId : '',
                    cable_diameter: data.cable_diameter || '',
                    produced_qty: data.qty || data.produced_qty || '',
                    hours_run: data.hours_run || 8,
                    workers_count: data.workers_count || 1,
                    size_changeovers: data.size_changeovers || 0,
                    faults_repaired: data.faults_repaired || 0,
                    oc_number: data.oc_number || ''
                });
            }
        } catch (err) {
            console.error('Error fetching entry:', err);
            setError('Failed to load entry details');
        } finally {
            setLoading(false);
        }
    };

    const fetchMachines = async () => {
        try {
            const response = await axios.get('/master/machines/all');
            if (response.data.success) {
                setMachines(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching machines:', err);
            setError('Failed to load machines');
        }
    };

    // Helper function that loads machine details and returns variants directly
    const loadMachineDetails = async (machineId) => {
        if (!machineId) return [];

        try {
            const response = await axios.get(`/master/machines/details/${machineId}`);
            if (response.data.success) {
                const machineData = response.data.data;
                setSchemes(machineData.schemes || []);

                const allVariants = [];
                (machineData.schemes || []).forEach(scheme => {
                    if (scheme.is_active && scheme.variants) {
                        scheme.variants.forEach(v => {
                            if (v.is_active) {
                                allVariants.push({
                                    ...v,
                                    scheme_name: scheme.scheme_name
                                });
                            }
                        });
                    }
                });
                setVariants(allVariants);
                return allVariants; // Return for immediate use
            }
        } catch (err) {
            console.error('Error fetching schemes:', err);
        }
        return [];
    };

    const handleMachineChange = async (machineId, resetForm = true) => {
        if (resetForm) {
            setFormData(prev => ({ ...prev, machine_id: machineId, variant_id: '' }));
            setPreviewResult(null);
        }

        setSchemes([]);
        setVariants([]);

        await loadMachineDetails(machineId);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (['produced_qty', 'hours_run', 'workers_count', 'size_changeovers', 'variant_id', 'cable_diameter'].includes(name)) {
            setPreviewResult(null);
        }
    };

    const handleCalculatePreview = async () => {
        const hasVariant = formData.variant_id;
        const hasDiameter = formData.cable_diameter && !isNaN(parseFloat(formData.cable_diameter));

        if (!formData.machine_id || (!hasVariant && !hasDiameter) || !formData.produced_qty) {
            setError('Please select Machine, Variant (or enter Cable Diameter) and enter Quantity');
            return;
        }
        setError(null);
        setCalculating(true);
        try {
            const response = await axios.post('/production/calculate-preview', formData);
            if (response.data.success) {
                setPreviewResult(response.data);
            }
        } catch (err) {
            console.error('Calculation Error:', err);
            setError(err.response?.data?.message || 'Calculation failed');
            setPreviewResult(null);
        } finally {
            setCalculating(false);
        }
    };

    const handleSubmit = async () => {
        if (!previewResult) {
            setError('Please calculate preview first');
            return;
        }
        if (!window.confirm(`Are you sure you want to ${isEditMode ? 'update' : 'submit'} this entry?`)) return;

        setLoading(true);
        try {
            let response;
            if (isEditMode) {
                response = await axios.put(`/production/entry/${id}`, formData);
            } else {
                response = await axios.post('/production/entry', formData);
            }

            if (response.data.success) {
                setSuccessMsg(`Production entry ${isEditMode ? 'updated' : 'submitted'} successfully!`);
                if (!isEditMode) {
                    setFormData(prev => ({
                        ...prev,
                        produced_qty: '',
                        size_changeovers: 0,
                        faults_repaired: 0,
                        variant_id: '',
                        cable_diameter: '',
                        oc_number: ''
                    }));
                }
                setPreviewResult(null);
                setTimeout(() => {
                    setSuccessMsg('');
                    if (isEditMode) navigate('/dashboard');
                }, 1500);
            }
        } catch (err) {
            console.error('Submission Error:', err);
            setError(err.response?.data?.message || 'Submission failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box maxWidth="lg" mx="auto">
            <Typography variant="h4" gutterBottom>
                {isEditMode ? 'Edit Production Entry' : 'Daily Production Entry'}
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} md={7}>
                    <Card sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom color="primary">
                            Production Details
                        </Typography>

                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                        {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}

                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <TextField
                                    label="Date"
                                    type="date"
                                    fullWidth
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Shift</InputLabel>
                                    <Select
                                        name="shift"
                                        value={formData.shift}
                                        label="Shift"
                                        onChange={handleInputChange}
                                    >
                                        <MenuItem value="A">Shift A (Morning)</MenuItem>
                                        <MenuItem value="B">Shift B (Evening)</MenuItem>
                                        <MenuItem value="C">Shift C (Night)</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>Machine</InputLabel>
                                    <Select
                                        name="machine_id"
                                        value={formData.machine_id}
                                        label="Machine"
                                        onChange={(e) => handleMachineChange(e.target.value)}
                                        disabled={isEditMode} // Disable machine change in edit to avoid complexity
                                    >
                                        {machines.map(m => (
                                            <MenuItem key={m.id} value={m.id}>
                                                {m.name} ({m.code})
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth disabled={!formData.machine_id}>
                                    <InputLabel>Product / Variant</InputLabel>
                                    <Select
                                        name="variant_id"
                                        value={formData.variant_id}
                                        label="Product / Variant"
                                        onChange={handleInputChange}
                                    >
                                        <MenuItem value="">
                                            <em>None (Use Diameter)</em>
                                        </MenuItem>
                                        {variants.map(v => (
                                            <MenuItem key={v.id} value={v.id}>
                                                {v.variant_name} ({v.scheme_name})
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="OC Number"
                                    fullWidth
                                    name="oc_number"
                                    value={formData.oc_number}
                                    onChange={handleInputChange}
                                    placeholder="Enter OC Number"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    label="Cable Diameter (mm)"
                                    type="number"
                                    fullWidth
                                    name="cable_diameter"
                                    value={formData.cable_diameter}
                                    onChange={handleInputChange}
                                    placeholder="Enter diameter"
                                    helperText="Leave empty if selecting Variant above"
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Divider sx={{ my: 1 }} />
                            </Grid>

                            <Grid item xs={6}>
                                <TextField
                                    label="Produced Qty"
                                    type="number"
                                    fullWidth
                                    name="produced_qty"
                                    value={formData.produced_qty}
                                    onChange={handleInputChange}
                                    placeholder="e.g. 5000"
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    label="Run Hours"
                                    type="number"
                                    fullWidth
                                    name="hours_run"
                                    value={formData.hours_run}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    label="Workers Count"
                                    type="number"
                                    fullWidth
                                    name="workers_count"
                                    value={formData.workers_count}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    label="Size Changeovers"
                                    type="number"
                                    fullWidth
                                    name="size_changeovers"
                                    value={formData.size_changeovers}
                                    onChange={handleInputChange}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <TextField
                                    label="Faults Repaired"
                                    type="number"
                                    fullWidth
                                    name="faults_repaired"
                                    value={formData.faults_repaired}
                                    onChange={handleInputChange}
                                />
                            </Grid>

                            <Grid item xs={12} sx={{ mt: 2 }}>
                                <Button
                                    variant="contained"
                                    startIcon={calculating ? <CircularProgress size={20} color="inherit" /> : <CalculateIcon />}
                                    onClick={() => handleCalculatePreview()}
                                    disabled={calculating || (!formData.variant_id && !formData.cable_diameter)}
                                    fullWidth
                                    size="large"
                                >
                                    {isEditMode ? 'Recalculate Incentive' : 'Calculate Incentive'}
                                </Button>
                            </Grid>
                        </Grid>
                    </Card>
                </Grid>

                <Grid item xs={12} md={5}>
                    <Paper sx={{ p: 3, height: '100%', bgcolor: 'grey.50' }}>
                        <Typography variant="h6" gutterBottom>
                            Calculation Preview
                        </Typography>

                        {!previewResult ? (
                            <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                                <Typography>
                                    {isEditMode ? 'Click Recalculate to see updated incentive.' : 'Enter details and click Calculate to see incentive breakdown.'}
                                </Typography>
                            </Box>
                        ) : (
                            <Box>
                                <Card sx={{ p: 2, mb: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                                    <Typography variant="subtitle2">Total Incentive</Typography>
                                    <Typography variant="h3" fontWeight="bold">
                                        ₹ {previewResult.totalIncentive?.toFixed(2)}
                                    </Typography>
                                    {/* Show Incentive Type Badge */}
                                    {previewResult.incentiveType && (
                                        <Typography variant="caption" sx={{
                                            bgcolor: previewResult.incentiveType === 'TIME_ADJUSTED' ? 'warning.main' :
                                                previewResult.incentiveType === 'HOURLY_ONLY' ? 'info.main' : 'success.main',
                                            color: 'white',
                                            px: 1, py: 0.5, borderRadius: 1, mt: 1, display: 'inline-block'
                                        }}>
                                            {previewResult.incentiveType.replace('_', ' ')}
                                        </Typography>
                                    )}
                                </Card>

                                {/* Show Formula for Time-Adjusted/Hourly calculations */}
                                {previewResult.formula && (
                                    <Card variant="outlined" sx={{ p: 1.5, mb: 2, bgcolor: 'info.50' }}>
                                        <Typography variant="caption" color="text.secondary">Calculation Formula:</Typography>
                                        <Typography variant="body2" fontWeight="medium" sx={{ fontFamily: 'monospace' }}>
                                            {previewResult.formula}
                                        </Typography>
                                        {previewResult.adjustedQty && (
                                            <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                                                Adjusted Qty: {previewResult.adjustedQty.toFixed(2)} meters
                                            </Typography>
                                        )}
                                    </Card>
                                )}

                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" color="text.secondary">Breakdown</Typography>
                                    <Grid container justifyContent="space-between" sx={{ mt: 1 }}>
                                        <Typography>Base Production:</Typography>
                                        <Typography fontWeight="bold">₹ {previewResult.baseIncentive?.toFixed(2)}</Typography>
                                    </Grid>
                                    <Grid container justifyContent="space-between">
                                        <Typography>Size Change Bonus:</Typography>
                                        <Typography fontWeight="bold">₹ {previewResult.sizeChangeIncentive?.toFixed(2)}</Typography>
                                    </Grid>
                                    {previewResult.faultsRepairedIncentive !== undefined && previewResult.faultsRepairedIncentive > 0 && (
                                        <Grid container justifyContent="space-between">
                                            <Typography>Faults Repaired Bonus:</Typography>
                                            <Typography fontWeight="bold">₹ {previewResult.faultsRepairedIncentive?.toFixed(2)}</Typography>
                                        </Grid>
                                    )}
                                </Box>

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle2" gutterBottom>Slabs Applied:</Typography>
                                {previewResult.slabBreakdown?.map((slab, i) => (
                                    <Box key={i} sx={{ mb: 1, p: 1, border: '1px dashed grey', borderRadius: 1 }}>
                                        <Typography variant="caption" display="block">
                                            {slab.productionRange} @ {slab.rate}/{slab.description}
                                        </Typography>
                                        <Typography variant="body2" fontWeight="bold" align="right">
                                            ₹ {slab.incentiveAmount?.toFixed(2)}
                                        </Typography>
                                    </Box>
                                ))}

                                <Button
                                    variant="contained"
                                    color="success"
                                    startIcon={<SaveIcon />}
                                    fullWidth
                                    size="large"
                                    sx={{ mt: 3 }}
                                    onClick={handleSubmit}
                                    disabled={loading}
                                >
                                    {loading ? (isEditMode ? 'Updating...' : 'Submitting...') : (isEditMode ? 'Update Entry' : 'Submit Entry')}
                                </Button>
                            </Box>
                        )}
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ProductionEntry;
