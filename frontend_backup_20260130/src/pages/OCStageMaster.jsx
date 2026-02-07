import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Card,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    Snackbar,
    Chip
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import axios from '../api/axios';

const OCStageMaster = () => {
    const [stages, setStages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingStage, setEditingStage] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', display_order: 0 });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        fetchStages();
    }, []);

    const fetchStages = async () => {
        try {
            const res = await axios.get('/master/oc-stages');
            if (res.data.success) {
                setStages(res.data.data);
            }
        } catch (error) {
            console.error('Error fetching stages:', error);
            showSnackbar('Failed to fetch stages', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showSnackbar = (message, severity = 'success') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleOpenDialog = (stage = null) => {
        if (stage) {
            setEditingStage(stage);
            setFormData({
                name: stage.name,
                description: stage.description || '',
                display_order: stage.display_order || 0
            });
        } else {
            setEditingStage(null);
            setFormData({ name: '', description: '', display_order: stages.length + 1 });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingStage(null);
        setFormData({ name: '', description: '', display_order: 0 });
    };

    const handleSubmit = async () => {
        if (!formData.name.trim()) {
            showSnackbar('Stage name is required', 'error');
            return;
        }

        try {
            if (editingStage) {
                await axios.put(`/master/oc-stages/${editingStage.id}`, formData);
                showSnackbar('Stage updated successfully');
            } else {
                await axios.post('/master/oc-stages', formData);
                showSnackbar('Stage created successfully');
            }
            handleCloseDialog();
            fetchStages();
        } catch (error) {
            console.error('Error saving stage:', error);
            showSnackbar('Failed to save stage', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this stage?')) return;

        try {
            await axios.delete(`/master/oc-stages/${id}`);
            showSnackbar('Stage deleted successfully');
            fetchStages();
        } catch (error) {
            console.error('Error deleting stage:', error);
            showSnackbar('Failed to delete stage', 'error');
        }
    };

    return (
        <Box maxWidth="lg" mx="auto">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" fontWeight="bold">
                    OC Stages Master
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add Stage
                </Button>
            </Box>

            <Card>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: 'grey.100' }}>
                                <TableCell sx={{ fontWeight: 'bold' }}>Order</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Stage Name</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Description</TableCell>
                                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">Loading...</TableCell>
                                </TableRow>
                            ) : stages.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">No stages found</TableCell>
                                </TableRow>
                            ) : (
                                stages.map((stage) => (
                                    <TableRow key={stage.id} hover>
                                        <TableCell>{stage.display_order}</TableCell>
                                        <TableCell sx={{ fontWeight: 500 }}>{stage.name}</TableCell>
                                        <TableCell>{stage.description || '-'}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={stage.is_active ? 'Active' : 'Inactive'}
                                                color={stage.is_active ? 'success' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                onClick={() => handleOpenDialog(stage)}
                                            >
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => handleDelete(stage.id)}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>

            {/* Add/Edit Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingStage ? 'Edit Stage' : 'Add New Stage'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Stage Name"
                            fullWidth
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <TextField
                            label="Description"
                            fullWidth
                            multiline
                            rows={2}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                        <TextField
                            label="Display Order"
                            type="number"
                            fullWidth
                            value={formData.display_order}
                            onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button variant="contained" onClick={handleSubmit}>
                        {editingStage ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default OCStageMaster;
