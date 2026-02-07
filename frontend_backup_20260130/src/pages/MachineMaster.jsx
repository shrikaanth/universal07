import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    TextField,
    InputAdornment,
    Chip,
    IconButton,
    Tooltip,
    Grid,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Divider,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    CircularProgress
} from '@mui/material';
import {
    Search as SearchIcon,
    Add as AddIcon,
    Visibility as ViewIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    FilterList as FilterIcon,
    Settings as SettingsIcon,
    CheckCircle as CheckCircleIcon,
    Category as CategoryIcon,
    ExpandMore as ExpandMoreIcon,
    Tune as TuneIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import MachineSchemeManager from '../components/MachineSchemeManager';

const MachineMaster = () => {
    const navigate = useNavigate();
    const [machines, setMachines] = useState([]);
    const [filteredMachines, setFilteredMachines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Filters
    const [divisions, setDivisions] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [sections, setSections] = useState([]);

    // Category Management
    const [categories, setCategories] = useState([]);
    const [openCategoryDialog, setOpenCategoryDialog] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [categorySchemes, setCategorySchemes] = useState([]);
    const [openSchemeForm, setOpenSchemeForm] = useState(false);
    const [schemeForm, setSchemeForm] = useState({
        scheme_name: '',
        calculation_mode: 'FLAT_ON_TOTAL',
        incentive_type: 'METER_BASED',
        standard_shift_hours: 8
    });

    // Machine Scheme Manager
    const [openSchemeManager, setOpenSchemeManager] = useState(false);
    const [selectedMachineForSchemes, setSelectedMachineForSchemes] = useState(null);

    const handleOpenSchemeManager = (machine) => {
        setSelectedMachineForSchemes(machine);
        setOpenSchemeManager(true);
    };

    const handleCloseSchemeManager = () => {
        setOpenSchemeManager(false);
        setSelectedMachineForSchemes(null);
        fetchMachines(); // Refresh to update scheme counts
    };

    const [filters, setFilters] = useState({
        division: '',
        department: '',
        section: ''
    });

    useEffect(() => {
        fetchMachines();
        fetchDivisions();
        fetchCategories();
    }, []);

    useEffect(() => {
        filterMachines();
    }, [machines, searchTerm, filters]);

    const fetchMachines = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/master/machines/all');
            if (response.data.success) {
                setMachines(response.data.data);
                setFilteredMachines(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching machines:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteMachine = async (machineId, machineName) => {
        if (!window.confirm(`Are you sure you want to delete machine "${machineName}"?\n\nThis will also delete all associated schemes, variants, and slabs.`)) {
            return;
        }
        try {
            await axios.delete(`/master/machines/${machineId}`);
            fetchMachines();
            alert('Machine deleted successfully');
        } catch (error) {
            console.error('Error deleting machine:', error);
            alert('Failed to delete machine: ' + (error.response?.data?.message || error.message));
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get('/master/categories');
            if (response.data.success) {
                setCategories(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleCategorySelect = async (categoryId) => {
        const category = categories.find(c => c.id === categoryId);
        setSelectedCategory(category);
        setOpenSchemeForm(false);
        if (categoryId) {
            try {
                const response = await axios.get(`/schemes/category/${categoryId}`);
                if (response.data.success) {
                    setCategorySchemes(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching category schemes:', error);
            }
        } else {
            setCategorySchemes([]);
        }
    };

    const handleSaveCategoryScheme = async () => {
        try {
            await axios.post('/schemes', {
                category_id: selectedCategory.id,
                scheme_name: schemeForm.scheme_name,
                calculation_mode: schemeForm.calculation_mode,
                incentive_type: schemeForm.incentive_type,
                standard_shift_hours: schemeForm.standard_shift_hours,
                is_active: true
            });
            // Refresh
            handleCategorySelect(selectedCategory.id);
            setOpenSchemeForm(false);
            setSchemeForm({
                scheme_name: '',
                calculation_mode: 'FLAT_ON_TOTAL',
                incentive_type: 'METER_BASED',
                standard_shift_hours: 8
            });
        } catch (error) {
            console.error('Error saving scheme:', error);
            alert('Failed to save scheme: ' + (error.response?.data?.message || error.message));
        }
    };

    const fetchDivisions = async () => {
        try {
            const response = await axios.get('/master/divisions');
            if (response.data.success) {
                setDivisions(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching divisions:', error);
        }
    };

    const handleDivisionChange = async (divisionId) => {
        setFilters(prev => ({ ...prev, division: divisionId, department: '', section: '' }));
        setDepartments([]);
        setSections([]);

        if (divisionId) {
            try {
                const response = await axios.get(`/master/departments/${divisionId}`);
                if (response.data.success) {
                    setDepartments(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching departments:', error);
            }
        }
    };

    const handleDepartmentChange = async (departmentId) => {
        setFilters(prev => ({ ...prev, department: departmentId, section: '' }));
        setSections([]);

        if (departmentId) {
            try {
                const response = await axios.get(`/master/sections/${departmentId}`);
                if (response.data.success) {
                    setSections(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching sections:', error);
            }
        }
    };

    const filterMachines = () => {
        let result = [...machines];

        // Search text
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(m =>
                m.name.toLowerCase().includes(term) ||
                m.code.toLowerCase().includes(term) ||
                (m.machine_type && m.machine_type.toLowerCase().includes(term))
            );
        }

        // Dropdown filters
        if (filters.division) {
            result = result.filter(m => m.division_id === filters.division);
        }
        if (filters.department) {
            result = result.filter(m => m.department_id === filters.department);
        }
        if (filters.section) {
            result = result.filter(m => m.section_id === filters.section);
        }

        setFilteredMachines(result);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Typography variant="h4" color="text.primary" gutterBottom>
                        Machine Master
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Manage machines, specifications, and incentive settings
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Chip
                        label={`${filteredMachines.length} Machines`}
                        color="primary"
                        variant="outlined"
                        sx={{ fontWeight: 600, mr: 1 }}
                    />
                    <Button
                        variant="outlined"
                        startIcon={<CategoryIcon />}
                        onClick={() => setOpenCategoryDialog(true)}
                    >
                        Manage Categories
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/masters/machines/new')}
                        sx={{ bgcolor: 'primary.main', '&:hover': { bgcolor: 'primary.dark' } }}
                    >
                        Add Machine
                    </Button>
                </Box>
            </Box>

            {/* Filters Card */}
            <Card sx={{ p: 3, mb: 4, borderRadius: 3 }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} sm={6} md={4} lg={3}>
                        <TextField
                            fullWidth
                            placeholder="Search machines..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                            size="small"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5} lg={2.5} sx={{ minWidth: 160 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Division</InputLabel>
                            <Select
                                value={filters.division}
                                label="Division"
                                onChange={(e) => handleDivisionChange(e.target.value)}
                            >
                                <MenuItem value=""><em>All</em></MenuItem>
                                {divisions.map(d => (
                                    <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5} lg={2.5} sx={{ minWidth: 160 }}>
                        <FormControl fullWidth size="small" disabled={!filters.division}>
                            <InputLabel>Department</InputLabel>
                            <Select
                                value={filters.department}
                                label="Department"
                                onChange={(e) => handleDepartmentChange(e.target.value)}
                            >
                                <MenuItem value=""><em>All</em></MenuItem>
                                {departments.map(d => (
                                    <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5} lg={2.5} sx={{ minWidth: 160 }}>
                        <FormControl fullWidth size="small" disabled={!filters.department}>
                            <InputLabel>Section</InputLabel>
                            <Select
                                value={filters.section}
                                label="Section"
                                onChange={(e) => setFilters({ ...filters, section: e.target.value })}
                            >
                                <MenuItem value=""><em>All</em></MenuItem>
                                {sections.map(s => (
                                    <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                </Grid>
            </Card>

            {/* Machines Table */}
            <TableContainer component={Card} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'slate.50' }}>
                        <TableRow>
                            <TableCell>Machine Info</TableCell>
                            <TableCell>Category</TableCell>
                            <TableCell>Department / Section</TableCell>
                            <TableCell>Schemes</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredMachines.length > 0 ? (
                            filteredMachines.map((machine) => (
                                <TableRow key={machine.id} hover>
                                    <TableCell>
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={600}>
                                                {machine.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {machine.code} • {machine.machine_type || 'General'}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        {machine.categories && machine.categories.length > 0 ? (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {machine.categories.map((cat, idx) => (
                                                    <Chip
                                                        key={cat.id}
                                                        label={cat.name}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: idx === 0 ? 'primary.100' : 'grey.100',
                                                            color: idx === 0 ? 'primary.700' : 'grey.700',
                                                            fontWeight: idx === 0 ? 600 : 400
                                                        }}
                                                    />
                                                ))}
                                            </Box>
                                        ) : machine.category_name ? (
                                            <Chip
                                                label={machine.category_name}
                                                size="small"
                                                sx={{
                                                    bgcolor: 'indigo.50',
                                                    color: 'indigo.700',
                                                    fontWeight: 500
                                                }}
                                            />
                                        ) : (
                                            <Typography variant="caption" color="text.disabled">
                                                -
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{machine.department_name}</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {machine.section_name}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        {machine.scheme_count > 0 ? (
                                            <Chip
                                                icon={<CheckCircleIcon sx={{ fontSize: '1rem !important' }} />}
                                                label={`${machine.scheme_count} Active`}
                                                size="small"
                                                color="success"
                                                variant="outlined"
                                            />
                                        ) : (
                                            <Chip
                                                label="No Schemes"
                                                size="small"
                                                color="warning"
                                                variant="outlined"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label="Active"
                                            size="small"
                                            color="success"
                                            sx={{ height: 24 }}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Configure Schemes">
                                            <IconButton
                                                size="small"
                                                color="secondary"
                                                onClick={() => handleOpenSchemeManager(machine)}
                                                sx={{ mr: 1 }}
                                            >
                                                <TuneIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="View Details & Slabs">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => navigate(`/masters/machines/details/${machine.id}`)}
                                                sx={{ mr: 1 }}
                                            >
                                                <ViewIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Edit Machine">
                                            <IconButton
                                                size="small"
                                                color="default"
                                                onClick={() => navigate(`/masters/machines/edit/${machine.id}`)}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete Machine">
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => handleDeleteMachine(machine.id, machine.name)}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                    <Typography color="text.secondary">
                                        No machines found matching your filters.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Category Management Dialog */}
            <Dialog open={openCategoryDialog} onClose={() => setOpenCategoryDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>Manage Category Schemes</DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Select Category</InputLabel>
                                <Select
                                    value={selectedCategory?.id || ''}
                                    label="Select Category"
                                    onChange={(e) => handleCategorySelect(e.target.value)}
                                >
                                    {categories.map((cat) => (
                                        <MenuItem key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {selectedCategory && (
                            <Grid item xs={12}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6">Incentive Schemes</Typography>
                                    <Button
                                        startIcon={<AddIcon />}
                                        variant="contained"
                                        size="small"
                                        onClick={() => setOpenSchemeForm(!openSchemeForm)}
                                    >
                                        {openSchemeForm ? 'Cancel Creation' : 'Add Scheme'}
                                    </Button>
                                </Box>

                                {openSchemeForm && (
                                    <Card variant="outlined" sx={{ p: 2, mb: 3, bgcolor: 'slate.50' }}>
                                        <Typography variant="subtitle2" gutterBottom>New Scheme Details</Typography>
                                        <Grid container spacing={2}>
                                            <Grid item xs={12}>
                                                <TextField
                                                    label="Scheme Name"
                                                    fullWidth
                                                    size="small"
                                                    value={schemeForm.scheme_name}
                                                    onChange={(e) => setSchemeForm({ ...schemeForm, scheme_name: e.target.value })}
                                                    placeholder="e.g., Category Standard Scheme"
                                                />
                                            </Grid>
                                            <Grid item xs={6}>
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
                                            <Grid item xs={6}>
                                                <Button
                                                    fullWidth
                                                    variant="contained"
                                                    onClick={handleSaveCategoryScheme}
                                                    disabled={!schemeForm.scheme_name}
                                                    sx={{ height: '100%' }}
                                                >
                                                    Save Scheme
                                                </Button>
                                            </Grid>
                                        </Grid>
                                    </Card>
                                )}

                                <List sx={{ bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                                    {categorySchemes.map((scheme) => (
                                        <React.Fragment key={scheme.id}>
                                            <ListItem>
                                                <ListItemText
                                                    primary={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            {scheme.scheme_name}
                                                            {scheme.is_active && <Chip label="Active" size="small" color="success" sx={{ height: 20 }} />}
                                                        </Box>
                                                    }
                                                    secondary={`${scheme.incentive_type} • ${scheme.calculation_mode}`}
                                                />
                                            </ListItem>
                                            <Divider component="li" />
                                        </React.Fragment>
                                    ))}
                                    {categorySchemes.length === 0 && (
                                        <ListItem>
                                            <ListItemText primary="No schemes found for this category." sx={{ color: 'text.secondary', textAlign: 'center' }} />
                                        </ListItem>
                                    )}
                                </List>
                            </Grid>
                        )}
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenCategoryDialog(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Machine Scheme Manager Dialog */}
            <MachineSchemeManager
                open={openSchemeManager}
                onClose={handleCloseSchemeManager}
                machine={selectedMachineForSchemes}
            />
        </Box>
    );
};

export default MachineMaster;
