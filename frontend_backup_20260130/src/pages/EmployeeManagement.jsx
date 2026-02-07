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
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Switch,
    FormControlLabel
} from '@mui/material';
import {
    Search as SearchIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Person as PersonIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    UploadFile as UploadIcon
} from '@mui/icons-material';
import axios from '../api/axios';

const EmployeeManagement = () => {
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('active'); // 'active', 'inactive', 'all'

    // Dialog State
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [formData, setFormData] = useState({
        full_name: '',
        designation: '',
        is_active: true
    });

    useEffect(() => {
        fetchEmployees();
    }, [statusFilter]);

    useEffect(() => {
        filterEmployees();
    }, [employees, searchTerm]);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/master/employees?status=${statusFilter === 'all' ? '' : statusFilter}`);
            if (response.data.success) {
                setEmployees(response.data.data);
                setFilteredEmployees(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterEmployees = () => {
        let result = [...employees];
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(e =>
                e.full_name.toLowerCase().includes(term) ||
                e.employee_code.toLowerCase().includes(term) ||
                (e.designation && e.designation.toLowerCase().includes(term))
            );
        }
        setFilteredEmployees(result);
    };

    const handleEditClick = (employee) => {
        setSelectedEmployee(employee);
        setFormData({
            full_name: employee.full_name,
            designation: employee.designation,
            is_active: Boolean(employee.is_active)
        });
        setOpenDialog(true);
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm('Are you sure you want to deactivate this employee?')) {
            try {
                const response = await axios.delete(`/master/employees/${id}`);
                if (response.data.success) {
                    fetchEmployees();
                }
            } catch (error) {
                console.error('Error deleting employee:', error);
                alert('Failed to delete employee');
            }
        }
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            setLoading(true);
            const response = await axios.post('/upload/employees', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                alert(response.data.message);
                fetchEmployees();
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to upload file');
        } finally {
            setLoading(false);
            // Reset input
            event.target.value = null;
        }
    };

    const handleSave = async () => {
        try {
            const response = await axios.put(`/master/employees/${selectedEmployee.id}`, formData);
            if (response.data.success) {
                setOpenDialog(false);
                fetchEmployees();
            }
        } catch (error) {
            console.error('Error updating employee:', error);
            alert('Failed to update employee');
        }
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
                        Employee Management
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Manage active and inactive employees
                    </Typography>
                </Box>
                <Box>
                    <input
                        accept=".xlsx, .xls"
                        style={{ display: 'none' }}
                        id="excel-upload-file"
                        type="file"
                        onChange={handleFileUpload}
                    />
                    <label htmlFor="excel-upload-file">
                        <Button
                            variant="outlined"
                            component="span"
                            startIcon={<UploadIcon />}
                            sx={{ mr: 2 }}
                        >
                            Upload Excel
                        </Button>
                    </label>
                </Box>
            </Box>

            <Card sx={{ p: 3, mb: 4, borderRadius: 3 }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            placeholder="Search employees..."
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
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={statusFilter}
                                label="Status"
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <MenuItem value="active">Active Only</MenuItem>
                                <MenuItem value="inactive">Inactive Only</MenuItem>
                                <MenuItem value="all">All Employees</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={5} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Chip
                            icon={<PersonIcon />}
                            label={`${filteredEmployees.length} Employees`}
                            color="primary"
                            variant="outlined"
                            sx={{ fontWeight: 600 }}
                        />
                    </Grid>
                </Grid>
            </Card>

            <TableContainer component={Card} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'slate.50' }}>
                        <TableRow>
                            <TableCell>Employee Info</TableCell>
                            <TableCell>Designation</TableCell>
                            <TableCell>Department</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredEmployees.length > 0 ? (
                            filteredEmployees.map((employee) => (
                                <TableRow key={employee.id} hover>
                                    <TableCell>
                                        <Box>
                                            <Typography variant="subtitle2" fontWeight={600}>
                                                {employee.full_name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {employee.employee_code}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>{employee.designation || '-'}</TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{employee.department || '-'}</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {employee.section}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={employee.is_active ? 'Active' : 'Inactive'}
                                            size="small"
                                            color={employee.is_active ? 'success' : 'default'}
                                            variant={employee.is_active ? 'filled' : 'outlined'}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit">
                                            <IconButton size="small" color="primary" onClick={() => handleEditClick(employee)}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete (Deactivate)">
                                            <IconButton size="small" color="error" onClick={() => handleDeleteClick(employee.id)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                    <Typography color="text.secondary">
                                        No employees found.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Edit Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Edit Employee</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Full Name"
                            fullWidth
                            value={formData.full_name}
                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        />
                        <TextField
                            label="Designation"
                            fullWidth
                            value={formData.designation}
                            onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        />
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.is_active}
                                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                />
                            }
                            label="Active Status"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)} startIcon={<CancelIcon />}>Cancel</Button>
                    <Button onClick={handleSave} variant="contained" startIcon={<SaveIcon />}>Save Changes</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default EmployeeManagement;
