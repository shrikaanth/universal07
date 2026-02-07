import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    Typography,
    Grid,
    TextField,
    Button,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Alert,
    Divider,
    Paper,
    Stepper,
    Step,
    StepLabel,
    CircularProgress,
    InputAdornment,
    Checkbox,
    FormControlLabel,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Chip
} from '@mui/material';
import {
    Calculate as CalculateIcon,
    Send as SendIcon,
    Refresh as RefreshIcon,
    CheckCircle as CheckCircleIcon,
    Add as AddIcon,
    Remove as RemoveIcon
} from '@mui/icons-material';
import { IconButton } from '@mui/material';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const IncentiveCalculation = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);

    // Master Lists
    const [divisions, setDivisions] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [sections, setSections] = useState([]);
    const [machines, setMachines] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [ocStages, setOcStages] = useState([]);
    const [selectedOcStage, setSelectedOcStage] = useState('');

    // Selections
    const [selectedDivision, setSelectedDivision] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [selectedSection, setSelectedSection] = useState('');
    const [selectedMachine, setSelectedMachine] = useState('');

    // Machine & Scheme Details
    const [machineDetails, setMachineDetails] = useState(null);
    const [activeScheme, setActiveScheme] = useState(null);

    // Form Data
    const [formData, setFormData] = useState({
        productionDate: new Date().toISOString().split('T')[0],
        shift: 'A', // A, B, C, G
        shift: 'A', // A, B, C, G
        oc_number: '', // NEW: OC Number
        operatorIds: [''], // NEW: Array of operator IDs, init with one empty
        quantity: '',
        drumsCompleted: '',
        sizeChangeDone: false,
        faultsRepaired: ''
    });

    // Calculation Result
    const [calculationResult, setCalculationResult] = useState(null);
    const [submitDialogOpen, setSubmitDialogOpen] = useState(false);

    useEffect(() => {
        fetchDivisions();
        fetchEmployees();
        fetchOcStages();
    }, []);

    const fetchDivisions = async () => {
        try {
            const res = await axios.get('/master/divisions');
            if (res.data.success) setDivisions(res.data.data);
        } catch (error) {
            console.error('Error fetching divisions:', error);
        }
    };

    const fetchEmployees = async () => {
        try {
            const res = await axios.get('/master/employees');
            if (res.data.success) setEmployees(res.data.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchOcStages = async () => {
        try {
            const res = await axios.get('/master/oc-stages');
            if (res.data.success) setOcStages(res.data.data);
        } catch (error) {
            console.error('Error fetching OC stages:', error);
        }
    };

    const handleDivisionChange = async (val) => {
        setSelectedDivision(val);
        setSelectedDepartment('');
        setSelectedSection('');
        setSelectedMachine('');
        setDepartments([]);
        setSections([]);
        setMachines([]);

        if (val) {
            const res = await axios.get(`/master/departments/${val}`);
            if (res.data.success) setDepartments(res.data.data);
        }
    };

    const handleDepartmentChange = async (val) => {
        setSelectedDepartment(val);
        setSelectedSection('');
        setSelectedMachine('');
        setSections([]);
        setMachines([]);

        if (val) {
            const res = await axios.get(`/master/sections/${val}`);
            if (res.data.success) setSections(res.data.data);
        }
    };

    const handleSectionChange = async (val) => {
        setSelectedSection(val);
        setSelectedMachine('');
        setMachines([]);

        if (val) {
            const res = await axios.get(`/master/machines/${val}`);
            if (res.data.success) setMachines(res.data.data);
        }
    };

    // Variant State
    const [variants, setVariants] = useState([]);
    const [selectedVariant, setSelectedVariant] = useState('');

    // Machine Categories State (Multi-category support)
    const [machineCategories, setMachineCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');

    const handleMachineChange = async (val) => {
        setSelectedMachine(val);
        setMachineDetails(null);
        setActiveScheme(null);
        setCalculationResult(null);
        setVariants([]);
        setSelectedVariant('');
        setMachineCategories([]);
        setSelectedCategory('');

        if (val) {
            setLoading(true);
            try {
                // Get machine details first
                const res = await axios.get(`/master/machines/details/${val}`);
                if (res.data.success) {
                    setMachineDetails(res.data.data);
                }

                // Fetch machine categories (just for display/info)
                try {
                    const catRes = await axios.get(`/master/machines/${val}/categories`);
                    if (catRes.data.success) {
                        setMachineCategories(catRes.data.data);
                    }
                } catch (e) { console.log('No categories or error fetching them'); }

                // Fetch schemes assigned to this machine (Direct or via Category)
                try {
                    const schemesRes = await axios.get(`/schemes/machine/${val}`);
                    if (schemesRes.data.success) {
                        const schemesList = schemesRes.data.data;
                        let allVariants = [];

                        // For each scheme, fetch full details (variants/slabs)
                        // We use Promise.all to fetch them in parallel
                        await Promise.all(schemesList.map(async (scheme) => {
                            try {
                                const detailRes = await axios.get(`/schemes/${scheme.id}/details`);
                                if (detailRes.data.success) {
                                    const schemeWithDetails = detailRes.data.data;
                                    if (schemeWithDetails.variants) {
                                        schemeWithDetails.variants.forEach(variant => {
                                            allVariants.push({
                                                ...variant,
                                                _scheme: schemeWithDetails
                                            });
                                        });
                                    }
                                }
                            } catch (err) {
                                console.error(`Error fetching details for scheme ${scheme.id}`, err);
                            }
                        }));

                        setVariants(allVariants);
                    }
                } catch (e) {
                    console.error('Error fetching schemes:', e);
                }

            } catch (error) {
                console.error('Error fetching machine details:', error);
                setMachineDetails({ id: val, name: machines.find(m => m.id === val)?.name });
            } finally {
                setLoading(false);
            }
        }
    };

    // When variant is selected, update activeScheme accordingly
    const handleVariantChange = (variantId) => {
        setSelectedVariant(variantId);
        const selectedVar = variants.find(v => v.id === variantId);
        if (selectedVar && selectedVar._scheme) {
            setActiveScheme(selectedVar._scheme);
            // Auto-select category if possible? Optional.
            if (selectedVar._scheme.category_id) {
                setSelectedCategory(selectedVar._scheme.category_id);
            }
        }
    };

    // Handle category selection - fetch schemes and variants for this category
    const handleCategorySelection = async (categoryId) => {
        setSelectedCategory(categoryId);
        setActiveScheme(null);
        setVariants([]);
        setSelectedVariant('');

        if (!categoryId && !selectedMachine) return;

        try {
            setLoading(true);
            let schemeFound = false;

            // First try: Fetch schemes for this category
            if (categoryId) {
                try {
                    const res = await axios.get(`/schemes/category/${categoryId}`);
                    if (res.data.success && res.data.data.length > 0) {
                        const scheme = res.data.data[0]; // Use first active scheme

                        // Fetch full scheme details (with variants and slabs)
                        const detailRes = await axios.get(`/schemes/${scheme.id}/details`);
                        if (detailRes.data.success) {
                            const schemeWithDetails = detailRes.data.data;
                            setActiveScheme(schemeWithDetails);
                            setVariants(schemeWithDetails.variants || []);
                            schemeFound = true;

                            // Auto-select if only one variant
                            if (schemeWithDetails.variants && schemeWithDetails.variants.length === 1) {
                                setSelectedVariant(schemeWithDetails.variants[0].id);
                            }
                        }
                    }
                } catch (e) {
                    console.log('Category scheme fetch failed:', e);
                }
            }

            // Fallback: If no category schemes, try machine-based schemes
            if (!schemeFound && selectedMachine) {
                try {
                    const machineRes = await axios.get(`/schemes/machine/${selectedMachine}`);
                    if (machineRes.data.success && machineRes.data.data.length > 0) {
                        const scheme = machineRes.data.data[0];

                        // Fetch full scheme details
                        const detailRes = await axios.get(`/schemes/${scheme.id}/details`);
                        if (detailRes.data.success) {
                            const schemeWithDetails = detailRes.data.data;
                            setActiveScheme(schemeWithDetails);
                            setVariants(schemeWithDetails.variants || []);

                            // Auto-select if only one variant
                            if (schemeWithDetails.variants && schemeWithDetails.variants.length === 1) {
                                setSelectedVariant(schemeWithDetails.variants[0].id);
                            }
                        }
                    } else {
                        console.log('No schemes found for machine:', selectedMachine);
                    }
                } catch (e) {
                    console.log('Machine scheme fetch failed:', e);
                }
            }
        } catch (error) {
            console.error('Error fetching schemes:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCalculate = async () => {
        if (!selectedMachine || !formData.quantity || (!selectedVariant && !formData.diameter)) return;

        setLoading(true);
        try {
            const payload = {
                machine_id: selectedMachine,
                variant_id: selectedVariant || null,
                category_id: selectedCategory || null,
                produced_qty: formData.quantity,
                drums_completed: formData.drumsCompleted,
                size_changeovers: formData.sizeChangeDone ? 1 : 0,
                faults_repaired: formData.faultsRepaired || 0,
                workers_count: formData.operatorIds.filter(id => id).length || 1,
                oc_number: formData.oc_number,
                oc_stage_id: selectedOcStage || null,
                cable_diameter: null
            };

            const res = await axios.post('/production/calculate-preview', payload);
            setCalculationResult(res.data);
            setActiveStep(2); // Move to results step
        } catch (error) {
            console.error('Calculation error:', error);
            alert('Failed to calculate incentive: ' + (error.response?.data?.message || 'Server Error'));
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const payload = {
                machine_id: selectedMachine,
                variant_id: selectedVariant,
                category_id: selectedCategory || null,
                date: formData.productionDate,
                shift: formData.shift,
                operator_ids: formData.operatorIds.filter(id => id),
                produced_qty: formData.quantity,
                size_changeovers: formData.sizeChangeDone ? 1 : 0,
                faults_repaired: formData.faultsRepaired || 0,
                oc_number: formData.oc_number,
                oc_stage_id: selectedOcStage || null,
                cable_diameter: null
            };

            const res = await axios.post('/production/entry', payload);
            if (res.data.success) {
                setSubmitDialogOpen(false);
                alert(`Production Entry #${res.data.entryId} submitted successfully!`);
                navigate('/dashboard');
            }
        } catch (error) {
            console.error('Submission error:', error);
            alert('Failed to submit production entry: ' + (error.response?.data?.message || 'Unknown error'));
        } finally {
            setLoading(false);
        }
    };

    const steps = ['Select Machine', 'Enter Production & Calculate', 'Review & Submit'];

    return (
        <Box>
            <Typography variant="h4" gutterBottom fontWeight={700}>
                Incentive Calculation
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Calculate and submit incentive entries with real-time preview.
            </Typography>

            <Stepper activeStep={activeStep} sx={{ mb: 5 }}>
                {steps.map((label) => (
                    <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                    </Step>
                ))}
            </Stepper>

            <Grid container spacing={3}>
                {/* Configuration Panel */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, height: 'auto', minHeight: '100%' }}>
                        <Typography variant="h6" gutterBottom fontWeight={600}>
                            Machine Selection
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        {/* Stacked layout for dropdowns - better for narrow card */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <FormControl fullWidth>
                                <InputLabel id="division-label">Division</InputLabel>
                                <Select
                                    labelId="division-label"
                                    value={selectedDivision}
                                    label="Division"
                                    onChange={(e) => handleDivisionChange(e.target.value)}
                                    disabled={activeStep > 0}
                                    sx={{ minHeight: 44 }}
                                >
                                    {divisions.map(d => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth disabled={!selectedDivision || activeStep > 0}>
                                <InputLabel id="department-label">Department</InputLabel>
                                <Select
                                    labelId="department-label"
                                    value={selectedDepartment}
                                    label="Department"
                                    onChange={(e) => handleDepartmentChange(e.target.value)}
                                    sx={{ minHeight: 44 }}
                                >
                                    {departments.map(d => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth disabled={!selectedDepartment || activeStep > 0}>
                                <InputLabel id="section-label">Section</InputLabel>
                                <Select
                                    labelId="section-label"
                                    value={selectedSection}
                                    label="Section"
                                    onChange={(e) => handleSectionChange(e.target.value)}
                                    sx={{ minHeight: 44 }}
                                >
                                    {sections.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                                </Select>
                            </FormControl>

                            <FormControl fullWidth disabled={!selectedSection || activeStep > 0}>
                                <InputLabel id="machine-label">Machine</InputLabel>
                                <Select
                                    labelId="machine-label"
                                    value={selectedMachine}
                                    label="Machine"
                                    onChange={(e) => handleMachineChange(e.target.value)}
                                    sx={{ minHeight: 44 }}
                                >
                                    {machines.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
                                </Select>
                            </FormControl>

                            {/* Category Selection - appears after machine is selected */}
                            {selectedMachine && (
                                <FormControl fullWidth disabled={activeStep > 0}>
                                    <InputLabel id="category-label">Category</InputLabel>
                                    <Select
                                        labelId="category-label"
                                        value={selectedCategory}
                                        label="Category"
                                        onChange={(e) => handleCategorySelection(e.target.value)}
                                        sx={{ minHeight: 44 }}
                                    >
                                        {machineCategories.length === 0 ? (
                                            <MenuItem value="" disabled>No categories available</MenuItem>
                                        ) : (
                                            machineCategories.map(cat => (
                                                <MenuItem key={cat.id} value={cat.id}>
                                                    {cat.name} {cat.is_primary && '(Primary)'}
                                                </MenuItem>
                                            ))
                                        )}
                                    </Select>
                                </FormControl>
                            )}
                        </Box>

                        {/* Proceed button - shows when machine & category selected but not yet proceeded */}
                        {selectedMachine && activeScheme && activeStep === 0 && (
                            <Button
                                variant="contained"
                                color="primary"
                                fullWidth
                                sx={{ mt: 3 }}
                                onClick={() => setActiveStep(1)}
                                disabled={!selectedCategory && machineCategories.length > 0}
                            >
                                Proceed to Enter Data
                            </Button>
                        )}

                        {activeStep > 0 && (
                            <Button
                                variant="outlined"
                                fullWidth
                                sx={{ mt: 3 }}
                                onClick={() => { setActiveStep(0); setCalculationResult(null); }}
                            >
                                Change Selection
                            </Button>
                        )}
                    </Card>
                </Grid>

                {/* Input & Results Panel */}
                <Grid item xs={12} md={8}>
                    {activeStep >= 1 && activeScheme ? (
                        <Card sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="h6" fontWeight={600} color="primary">
                                    {machineDetails?.machine_name}
                                </Typography>
                                <Chip label={activeScheme.scheme_type === 'diameter_based' ? 'Diameter Based' : 'Quantity Based'} size="small" />
                            </Box>

                            <Grid container spacing={2}>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        label="Production Date"
                                        type="date"
                                        fullWidth
                                        size="small"
                                        InputLabelProps={{ shrink: true }}
                                        value={formData.productionDate}
                                        onChange={(e) => setFormData({ ...formData, productionDate: e.target.value })}
                                        disabled={activeStep === 2}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth size="small" disabled={activeStep === 2}>
                                        <InputLabel>Shift</InputLabel>
                                        <Select
                                            value={formData.shift}
                                            label="Shift"
                                            onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                                        >
                                            <MenuItem value="A">Shift A</MenuItem>
                                            <MenuItem value="B">Shift B</MenuItem>
                                            <MenuItem value="C">Shift C</MenuItem>
                                            <MenuItem value="G">General</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <TextField
                                        label="OC Number"
                                        fullWidth
                                        size="small"
                                        value={formData.oc_number}
                                        onChange={(e) => setFormData({ ...formData, oc_number: e.target.value })}
                                        disabled={activeStep === 2}
                                        placeholder="Enter OC Number"
                                    />
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <FormControl fullWidth size="small" disabled={activeStep === 2}>
                                        <InputLabel>OC Stage</InputLabel>
                                        <Select
                                            value={selectedOcStage}
                                            label="OC Stage"
                                            onChange={(e) => setSelectedOcStage(e.target.value)}
                                        >
                                            <MenuItem value=""><em>None</em></MenuItem>
                                            {ocStages.map(stage => (
                                                <MenuItem key={stage.id} value={stage.id}>
                                                    {stage.name}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth size="small" disabled={activeStep === 2 || machineCategories.length === 0}>
                                        <InputLabel>Category</InputLabel>
                                        <Select
                                            value={selectedCategory}
                                            label="Category"
                                            onChange={(e) => handleCategorySelection(e.target.value)}
                                        >
                                            {machineCategories.length === 0 && (
                                                <MenuItem value="" disabled>No categories assigned</MenuItem>
                                            )}
                                            {machineCategories.map(cat => (
                                                <MenuItem key={cat.id} value={cat.id}>
                                                    {cat.name} {cat.is_primary && '(Primary)'}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>Operators / Employees</Typography>
                                    {formData.operatorIds.map((opId, index) => (
                                        <Box key={index} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                                            <FormControl fullWidth size="small" disabled={activeStep === 2}>
                                                <InputLabel>Operator {index + 1}</InputLabel>
                                                <Select
                                                    value={opId}
                                                    label={`Operator ${index + 1}`}
                                                    onChange={(e) => {
                                                        const newOps = [...formData.operatorIds];
                                                        newOps[index] = e.target.value;
                                                        setFormData({ ...formData, operatorIds: newOps });
                                                    }}
                                                >
                                                    {employees.map(emp => (
                                                        <MenuItem key={emp.id} value={emp.id}>
                                                            {emp.full_name} ({emp.employee_code})
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                            <IconButton
                                                color="success"
                                                onClick={() => setFormData({ ...formData, operatorIds: [...formData.operatorIds, ''] })}
                                                disabled={activeStep === 2}
                                                size="small"
                                            >
                                                <AddIcon />
                                            </IconButton>
                                            {formData.operatorIds.length > 1 && (
                                                <IconButton
                                                    color="error"
                                                    onClick={() => {
                                                        const newOps = formData.operatorIds.filter((_, i) => i !== index);
                                                        setFormData({ ...formData, operatorIds: newOps });
                                                    }}
                                                    disabled={activeStep === 2}
                                                    size="small"
                                                >
                                                    <RemoveIcon />
                                                </IconButton>
                                            )}
                                        </Box>
                                    ))}
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        label="Production Quantity"
                                        type="number"
                                        fullWidth
                                        required
                                        InputProps={{ endAdornment: <InputAdornment position="end">mtr</InputAdornment> }}
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                        disabled={activeStep === 2}
                                    />
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth size="small" disabled={activeStep === 2} error={variants.length === 0}>
                                        <InputLabel>Variant / Group</InputLabel>
                                        <Select
                                            value={selectedVariant}
                                            label="Variant / Group"
                                            onChange={(e) => handleVariantChange(e.target.value)}
                                        >
                                            <MenuItem value=""><em>Select Variant</em></MenuItem>
                                            {variants.length === 0 ? (
                                                <MenuItem value="" disabled>No variants found for this machine</MenuItem>
                                            ) : (
                                                variants.map(v => (
                                                    <MenuItem key={v.id} value={v.id}>
                                                        {v.variant_name}
                                                    </MenuItem>
                                                ))
                                            )}
                                        </Select>
                                        {variants.length === 0 && (
                                            <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: 'block' }}>
                                                No schemes/variants configured for this machine
                                            </Typography>
                                        )}
                                    </FormControl>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        label="Drums Completed"
                                        type="number"
                                        fullWidth
                                        value={formData.drumsCompleted}
                                        onChange={(e) => setFormData({ ...formData, drumsCompleted: e.target.value })}
                                        disabled={activeStep === 2}
                                    />
                                </Grid>

                                <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
                                    {activeScheme && activeScheme.size_changeover_applicable ? (
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.sizeChangeDone}
                                                    onChange={(e) => setFormData({ ...formData, sizeChangeDone: e.target.checked })}
                                                    disabled={activeStep === 2}
                                                />
                                            }
                                            label={`Size Change Done (+₹${activeScheme.size_changeover_incentive})`}
                                        />
                                    ) : (
                                        <Typography variant="caption" color="text.secondary">
                                            Size changeover not applicable for this machine
                                        </Typography>
                                    )}
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        label="Faults Repaired"
                                        type="number"
                                        fullWidth
                                        value={formData.faultsRepaired}
                                        onChange={(e) => setFormData({ ...formData, faultsRepaired: e.target.value })}
                                        disabled={activeStep === 2}
                                    />
                                </Grid>
                            </Grid>

                            {/* Actions or Results */}
                            <Box sx={{ mt: 3 }}>
                                {activeStep === 1 && (
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        size="large"
                                        startIcon={<CalculateIcon />}
                                        onClick={handleCalculate}
                                        disabled={!formData.quantity || (!selectedVariant && !formData.diameter) || !formData.operatorIds.some(id => id)}
                                    >
                                        Calculate Incentive
                                    </Button>
                                )}
                            </Box>

                            {/* Calculation Results Display */}
                            {calculationResult && (
                                <Box sx={{ mt: 4, bgcolor: 'slate.50', p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                                    <Typography variant="h6" gutterBottom fontWeight={600}>Calculation Result</Typography>

                                    {calculationResult.success ? (
                                        <>
                                            <Grid container spacing={2} sx={{ mb: 2 }}>
                                                <Grid item xs={6} md={3}>
                                                    <Typography variant="caption" color="text.secondary">Base Incentive</Typography>
                                                    <Typography variant="subtitle1">₹{calculationResult.baseIncentive}</Typography>
                                                </Grid>
                                                <Grid item xs={6} md={3}>
                                                    <Typography variant="caption" color="text.secondary">Size Change</Typography>
                                                    <Typography variant="subtitle1">₹{calculationResult.sizeChangeIncentive}</Typography>
                                                </Grid>
                                                <Grid item xs={12} md={6}>
                                                    <Typography variant="caption" color="text.secondary">Total Incentive</Typography>
                                                    <Typography variant="h5" color="success.main" fontWeight={700}>
                                                        ₹{calculationResult.totalIncentive}
                                                    </Typography>
                                                </Grid>
                                            </Grid>

                                            <Card variant="outlined">
                                                <TableContainer>
                                                    <Table size="small">
                                                        <TableHead sx={{ bgcolor: 'background.paper' }}>
                                                            <TableRow>
                                                                <TableCell>Slab</TableCell>
                                                                <TableCell>Range</TableCell>
                                                                <TableCell align="right">Rate</TableCell>
                                                                <TableCell align="right">Qty Applied</TableCell>
                                                                <TableCell align="right">Amount</TableCell>
                                                            </TableRow>
                                                        </TableHead>
                                                        <TableBody>
                                                            {calculationResult.slabBreakdown.map((breakdown, idx) => (
                                                                <TableRow key={idx}>
                                                                    <TableCell>{breakdown.slabNumber} <Typography variant="caption" display="block">{breakdown.description}</Typography></TableCell>
                                                                    <TableCell>{breakdown.productionRange}</TableCell>
                                                                    <TableCell align="right">₹{breakdown.rate}</TableCell>
                                                                    <TableCell align="right">{breakdown.appliedQuantity}</TableCell>
                                                                    <TableCell align="right" sx={{ fontWeight: 600 }}>₹{breakdown.incentiveAmount.toFixed(2)}</TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </TableContainer>
                                            </Card>

                                            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => { setActiveStep(1); setCalculationResult(null); }}
                                                    fullWidth
                                                >
                                                    Recalculate
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    color="success"
                                                    startIcon={<SendIcon />}
                                                    onClick={() => setSubmitDialogOpen(true)}
                                                    fullWidth
                                                >
                                                    Submit Entry
                                                </Button>
                                            </Box>
                                        </>
                                    ) : (
                                        <Alert severity="warning">{calculationResult.message}</Alert>
                                    )}
                                </Box>
                            )}
                        </Card>
                    ) : (
                        activeStep === 1 && (
                            <Alert severity="info">Please select a machine to begin calculation.</Alert>
                        )
                    )}
                </Grid>
            </Grid>

            {/* Submit Confirmation Dialog */}
            <Dialog open={submitDialogOpen} onClose={() => setSubmitDialogOpen(false)}>
                <DialogTitle>Confirm Submission</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to submit this production entry?
                        <br /><br />
                        <strong>Total Incentive: ₹{calculationResult?.totalIncentive}</strong>
                        <br />
                        Operators: {formData.operatorIds.filter(id => id).map(id => employees.find(e => e.id === id)?.full_name).join(', ')}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setSubmitDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained" color="success" autoFocus>
                        Confirm Submit
                    </Button>
                </DialogActions>
            </Dialog>
        </Box >
    );
};

export default IncentiveCalculation;
