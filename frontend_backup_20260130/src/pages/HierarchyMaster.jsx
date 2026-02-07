import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    Typography,
    Grid,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    TextField,
    Button,
    Divider,
    Alert,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Tabs,
    Tab
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Business as BusinessIcon,
    Domain as DomainIcon,
    Factory as FactoryIcon,
    Category as CategoryIcon
} from '@mui/icons-material';
import axios from '../api/axios';

const HierarchyMaster = () => {
    const [activeTab, setActiveTab] = useState(0); // 0 = Org Hierarchy, 1 = Categories

    // Org Hierarchy State
    const [divisions, setDivisions] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [sections, setSections] = useState([]);

    const [selectedDivision, setSelectedDivision] = useState(null);
    const [selectedDepartment, setSelectedDepartment] = useState(null);

    const [loadingDivisions, setLoadingDivisions] = useState(false);
    const [loadingDepartments, setLoadingDepartments] = useState(false);
    const [loadingSections, setLoadingSections] = useState(false);

    // Categories State
    const [categories, setCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(false);

    // Dialog & Form State
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogType, setDialogType] = useState(''); // 'division', 'department', 'section', 'category'
    const [formData, setFormData] = useState({ name: '', code: '', description: '' });
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchDivisions();
        fetchCategories();
    }, []);

    const fetchDivisions = async () => {
        setLoadingDivisions(true);
        try {
            const res = await axios.get('/master/divisions');
            if (res.data.success) setDivisions(res.data.data);
        } catch (error) {
            console.error('Error fetching divisions:', error);
        } finally {
            setLoadingDivisions(false);
        }
    };

    const fetchDepartments = async (divisionId) => {
        setLoadingDepartments(true);
        setDepartments([]);
        setSections([]);
        setSelectedDepartment(null);
        try {
            const res = await axios.get(`/master/departments/${divisionId}`);
            if (res.data.success) setDepartments(res.data.data);
        } catch (error) {
            console.error('Error fetching departments:', error);
        } finally {
            setLoadingDepartments(false);
        }
    };

    const fetchSections = async (departmentId) => {
        setLoadingSections(true);
        setSections([]);
        try {
            const res = await axios.get(`/master/sections/${departmentId}`);
            if (res.data.success) setSections(res.data.data);
        } catch (error) {
            console.error('Error fetching sections:', error);
        } finally {
            setLoadingSections(false);
        }
    };

    const fetchCategories = async () => {
        setLoadingCategories(true);
        try {
            const res = await axios.get('/master/categories');
            if (res.data.success) setCategories(res.data.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setLoadingCategories(false);
        }
    };

    const handleDivisionClick = (div) => {
        setSelectedDivision(div);
        fetchDepartments(div.id);
    };

    const handleDepartmentClick = (dept) => {
        setSelectedDepartment(dept);
        fetchSections(dept.id);
    };

    const openAddDialog = (type) => {
        setDialogType(type);
        setFormData({ name: '', code: '', description: '' });
        setEditingId(null);
        setDialogOpen(true);
    };

    const openEditDialog = (item, type) => {
        setDialogType(type);
        setFormData({ name: item.name, code: item.code || '', description: item.description || '' });
        setEditingId(item.id);
        setDialogOpen(true);
    };

    const handleSubmit = async () => {
        if (!formData.name) return;

        try {
            let res;
            const payload = dialogType === 'category'
                ? formData
                : { name: formData.name, code: formData.code };

            if (editingId) {
                // UPDATE
                const endpoint = `/master/${dialogType === 'category' ? 'categories' : dialogType + 's'}/${editingId}`;
                res = await axios.put(endpoint, payload);
            } else {
                // CREATE
                if (dialogType === 'division') {
                    res = await axios.post('/master/divisions', payload);
                } else if (dialogType === 'department') {
                    res = await axios.post('/master/departments', {
                        ...payload,
                        division_id: selectedDivision.id
                    });
                } else if (dialogType === 'section') {
                    res = await axios.post('/master/sections', {
                        ...payload,
                        department_id: selectedDepartment.id
                    });
                } else if (dialogType === 'category') {
                    res = await axios.post('/master/categories', payload);
                }
            }

            if (res.data.success) {
                if (dialogType === 'division') fetchDivisions();
                else if (dialogType === 'department') fetchDepartments(selectedDivision.id);
                else if (dialogType === 'section') fetchSections(selectedDepartment.id);
                else if (dialogType === 'category') fetchCategories();
            }
            setDialogOpen(false);
        } catch (error) {
            console.error('Error saving ' + dialogType, error);
            alert('Failed to save: ' + (error.response?.data?.message || 'Server Error'));
        }
    };

    const handleDelete = async (id, type) => {
        if (!window.confirm(`Are you sure you want to delete this ${type}?`)) return;

        try {
            const endpoint = `/master/${type === 'category' ? 'categories' : type + 's'}/${id}`;
            await axios.delete(endpoint);

            if (type === 'division') {
                fetchDivisions();
                if (selectedDivision?.id === id) {
                    setSelectedDivision(null);
                    setDepartments([]);
                    setSections([]);
                }
            } else if (type === 'department') {
                fetchDepartments(selectedDivision.id);
                if (selectedDepartment?.id === id) {
                    setSelectedDepartment(null);
                    setSections([]);
                }
            } else if (type === 'section') {
                fetchSections(selectedDepartment.id);
            } else if (type === 'category') {
                fetchCategories();
            }
        } catch (error) {
            console.error('Error deleting:', error);
            alert('Failed to delete: ' + (error.response?.data?.message || 'It might be in use.'));
        }
    };

    return (
        <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
                Organization & Categories
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                Manage organizational hierarchy and product categories.
            </Typography>

            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 3 }}>
                <Tab label="Organization Hierarchy" icon={<BusinessIcon />} iconPosition="start" />
                <Tab label="Categories" icon={<CategoryIcon />} iconPosition="start" />
            </Tabs>

            {activeTab === 0 && (
                <Grid container spacing={3} sx={{ height: 'calc(100vh - 280px)' }}>
                    {/* DIVISIONS */}
                    <Grid item xs={12} md={4} sx={{ height: '100%' }}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ p: 2, bgcolor: 'primary.50', borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BusinessIcon color="primary" />
                                    <Typography variant="h6" fontWeight={600}>Divisions</Typography>
                                </Box>
                                <IconButton size="small" onClick={() => openAddDialog('division')} color="primary">
                                    <AddIcon />
                                </IconButton>
                            </Box>
                            <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                                {loadingDivisions ? <Box p={3}><CircularProgress size={20} /></Box> : (
                                    <List>
                                        {divisions.map(div => (
                                            <ListItem
                                                key={div.id}
                                                button
                                                selected={selectedDivision?.id === div.id}
                                                onClick={() => handleDivisionClick(div)}
                                            >
                                                <ListItemText primary={div.name} secondary={div.code} />
                                                <ListItemSecondaryAction>
                                                    <IconButton edge="end" size="small" onClick={() => openEditDialog(div, 'division')} sx={{ mr: 1 }}>
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    <IconButton edge="end" size="small" onClick={() => handleDelete(div.id, 'division')}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </ListItemSecondaryAction>
                                            </ListItem>
                                        ))}
                                        {divisions.length === 0 && <Box p={2}><Typography variant="body2" color="text.secondary">No divisions found.</Typography></Box>}
                                    </List>
                                )}
                            </Box>
                        </Card>
                    </Grid>

                    {/* DEPARTMENTS */}
                    <Grid item xs={12} md={4} sx={{ height: '100%' }}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', opacity: selectedDivision ? 1 : 0.5 }}>
                            <Box sx={{ p: 2, bgcolor: 'info.50', borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <DomainIcon color="info" />
                                    <Typography variant="h6" fontWeight={600}>Departments</Typography>
                                </Box>
                                <IconButton size="small" onClick={() => openAddDialog('department')} disabled={!selectedDivision} color="primary">
                                    <AddIcon />
                                </IconButton>
                            </Box>
                            <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                                {!selectedDivision ? (
                                    <Box p={3}><Typography variant="body2" color="text.secondary">Select a Division first.</Typography></Box>
                                ) : loadingDepartments ? (
                                    <Box p={3}><CircularProgress size={20} /></Box>
                                ) : (
                                    <List>
                                        {departments.map(dept => (
                                            <ListItem
                                                key={dept.id}
                                                button
                                                selected={selectedDepartment?.id === dept.id}
                                                onClick={() => handleDepartmentClick(dept)}
                                            >
                                                <ListItemText primary={dept.name} secondary={dept.code} />
                                                <ListItemSecondaryAction>
                                                    <IconButton edge="end" size="small" onClick={() => openEditDialog(dept, 'department')} sx={{ mr: 1 }}>
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    <IconButton edge="end" size="small" onClick={() => handleDelete(dept.id, 'department')}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </ListItemSecondaryAction>
                                            </ListItem>
                                        ))}
                                        {departments.length === 0 && <Box p={2}><Typography variant="body2" color="text.secondary">No departments found.</Typography></Box>}
                                    </List>
                                )}
                            </Box>
                        </Card>
                    </Grid>

                    {/* SECTIONS */}
                    <Grid item xs={12} md={4} sx={{ height: '100%' }}>
                        <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', opacity: selectedDepartment ? 1 : 0.5 }}>
                            <Box sx={{ p: 2, bgcolor: 'success.50', borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <FactoryIcon color="success" />
                                    <Typography variant="h6" fontWeight={600}>Sections</Typography>
                                </Box>
                                <IconButton size="small" onClick={() => openAddDialog('section')} disabled={!selectedDepartment} color="primary">
                                    <AddIcon />
                                </IconButton>
                            </Box>
                            <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                                {!selectedDepartment ? (
                                    <Box p={3}><Typography variant="body2" color="text.secondary">Select a Department first.</Typography></Box>
                                ) : loadingSections ? (
                                    <Box p={3}><CircularProgress size={20} /></Box>
                                ) : (
                                    <List>
                                        {sections.map(sec => (
                                            <ListItem key={sec.id}>
                                                <ListItemText primary={sec.name} secondary={sec.code} />
                                                <ListItemSecondaryAction>
                                                    <IconButton edge="end" size="small" onClick={() => openEditDialog(sec, 'section')} sx={{ mr: 1 }}>
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    <IconButton edge="end" size="small" onClick={() => handleDelete(sec.id, 'section')}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </ListItemSecondaryAction>
                                            </ListItem>
                                        ))}
                                        {sections.length === 0 && <Box p={2}><Typography variant="body2" color="text.secondary">No sections found.</Typography></Box>}
                                    </List>
                                )}
                            </Box>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {activeTab === 1 && (
                <Card sx={{ maxWidth: 600 }}>
                    <Box sx={{ p: 2, bgcolor: 'warning.50', borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CategoryIcon color="warning" />
                            <Typography variant="h6" fontWeight={600}>Categories</Typography>
                        </Box>
                        <IconButton size="small" onClick={() => openAddDialog('category')} color="primary">
                            <AddIcon />
                        </IconButton>
                    </Box>
                    <Box sx={{ maxHeight: 'calc(100vh - 350px)', overflow: 'auto' }}>
                        {loadingCategories ? <Box p={3}><CircularProgress size={20} /></Box> : (
                            <List>
                                {categories.map(cat => (
                                    <ListItem key={cat.id}>
                                        <ListItemText
                                            primary={cat.name}
                                            secondary={cat.description || cat.code || 'No description'}
                                        />
                                        <ListItemSecondaryAction>
                                            <IconButton edge="end" size="small" onClick={() => openEditDialog(cat, 'category')} sx={{ mr: 1 }}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton edge="end" size="small" onClick={() => handleDelete(cat.id, 'category')}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </ListItemSecondaryAction>
                                    </ListItem>
                                ))}
                                {categories.length === 0 && <Box p={2}><Typography variant="body2" color="text.secondary">No categories found.</Typography></Box>}
                            </List>
                        )}
                    </Box>
                </Card>
            )}

            {/* ADD/EDIT ITEM DIALOG */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingId ? 'Edit' : 'Add New'} {dialogType.charAt(0).toUpperCase() + dialogType.slice(1)}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <TextField
                            label="Name"
                            fullWidth
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                        <TextField
                            label="Code"
                            fullWidth
                            value={formData.code}
                            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                            helperText="Unique uppercase code (e.g., SOL, EXT, L1)"
                        />
                        {dialogType === 'category' && (
                            <TextField
                                label="Description"
                                fullWidth
                                multiline
                                rows={2}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingId ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default HierarchyMaster;
