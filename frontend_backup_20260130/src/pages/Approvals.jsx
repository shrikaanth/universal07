import React, { useEffect, useState } from 'react';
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
    Chip,
    Button,
    CircularProgress,
    Alert,
    Tabs,
    Tab,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Visibility as ViewIcon,
    Refresh as RefreshIcon,
} from '@mui/icons-material';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const Approvals = () => {
    const { user, hasRole } = useAuth();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [entries, setEntries] = useState([]);
    const [approvedEntries, setApprovedEntries] = useState([]);
    const [rejectedEntries, setRejectedEntries] = useState([]);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState('');
    const [tabValue, setTabValue] = useState(0);

    // Dialog state
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogAction, setDialogAction] = useState(''); // 'approve' or 'reject'
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [comments, setComments] = useState('');
    const [modifiedQty, setModifiedQty] = useState('');
    const [processing, setProcessing] = useState(false);

    // Determine approval level based on route
    const getApprovalLevel = () => {
        if (location.pathname.includes('/admin') || hasRole('admin')) {
            return 'admin'; // Admin can see all levels
        } else if (location.pathname.includes('/site')) {
            return 'level2';
        } else if (location.pathname.includes('/hr')) {
            return 'hr';
        }
        return 'level1';
    };

    const approvalLevel = getApprovalLevel();

    useEffect(() => {
        fetchPendingEntries();
        fetchApprovedEntries();
        fetchRejectedEntries();
    }, [approvalLevel]);

    const fetchPendingEntries = async () => {
        setLoading(true);
        try {
            let endpoint = '/approvals/level1/pending';

            // Admin sees level1, site_approver sees level2, hr sees hr level
            if (approvalLevel === 'level2') {
                endpoint = '/approvals/level2/pending';
            } else if (approvalLevel === 'hr') {
                endpoint = '/approvals/hr/pending';
            } else if (approvalLevel === 'admin') {
                // Admin can approve at any level - try level1 first
                endpoint = '/approvals/level1/pending';
            }

            const response = await axios.get(endpoint);
            if (response.data.success) {
                setEntries(response.data.data || []);
            }
        } catch (err) {
            console.error('Error fetching pending entries:', err);
            setError('Failed to load pending entries');
        } finally {
            setLoading(false);
        }
    };

    const fetchApprovedEntries = async () => {
        try {
            // Fetch entries that have been approved at any level
            const response = await axios.get('/dashboard/stats');
            if (response.data.success && response.data.data.recentEntries) {
                const approved = response.data.data.recentEntries.filter(e =>
                    e.status === 'hr_approved' ||
                    e.status === 'approved' ||
                    e.status === 'level1_approved' ||
                    e.status === 'level2_approved'
                );
                setApprovedEntries(approved);
            }
        } catch (err) {
            console.error('Error fetching approved entries:', err);
        }
    };

    const fetchRejectedEntries = async () => {
        try {
            const response = await axios.get('/dashboard/stats');
            if (response.data.success && response.data.data.recentEntries) {
                const rejected = response.data.data.recentEntries.filter(e =>
                    e.status === 'rejected'
                );
                setRejectedEntries(rejected);
            }
        } catch (err) {
            console.error('Error fetching rejected entries:', err);
        }
    };

    const handleOpenDialog = (entry, action) => {
        setSelectedEntry(entry);
        setDialogAction(action);
        setComments('');
        setModifiedQty(entry.qty || entry.produced_qty || '');
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedEntry(null);
        setDialogAction('');
        setComments('');
    };

    const handleConfirmAction = async () => {
        if (!selectedEntry) return;

        setProcessing(true);
        setError(null);

        try {
            let endpoint;
            const entryId = selectedEntry.id;

            // Determine the correct endpoint based on current status
            // Entries with 'submitted' or 'pending' status go to level1
            // Entries with 'level1_approved' go to level2
            // Entries with 'level2_approved' go to hr
            const status = selectedEntry.status;

            if (status === 'submitted' || status === 'pending') {
                endpoint = `/approvals/level1/${entryId}/${dialogAction}`;
            } else if (status === 'level1_approved') {
                endpoint = `/approvals/level2/${entryId}/${dialogAction}`;
            } else if (status === 'level2_approved') {
                endpoint = `/approvals/hr/${entryId}/${dialogAction}`;
            } else {
                // Default to level1 for admin
                endpoint = `/approvals/level1/${entryId}/${dialogAction}`;
            }

            const payload = {
                comments,
                ...(dialogAction === 'approve' && modifiedQty ? { modifiedQuantity: modifiedQty } : {})
            };

            const response = await axios.post(endpoint, payload);

            if (response.data.success) {
                setSuccessMsg(`Entry ${dialogAction === 'approve' ? 'approved' : 'rejected'} successfully!`);
                handleCloseDialog();
                // Refresh all lists
                fetchPendingEntries();
                fetchApprovedEntries();
                fetchRejectedEntries();

                setTimeout(() => setSuccessMsg(''), 3000);
            }
        } catch (err) {
            console.error('Error processing action:', err);
            setError(err.response?.data?.message || `Failed to ${dialogAction} entry`);
        } finally {
            setProcessing(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'hr_approved':
            case 'approved': return 'success';
            case 'rejected': return 'error';
            case 'level1_approved':
            case 'level2_approved': return 'info';
            case 'submitted':
            case 'pending': return 'warning';
            default: return 'default';
        }
    };

    const getPageTitle = () => {
        if (approvalLevel === 'admin') return 'Admin Approvals (All Levels)';
        if (approvalLevel === 'level2') return 'Site Approvals (Level 2)';
        if (approvalLevel === 'hr') return 'HR Approvals (Final)';
        return 'Shift Incharge Approvals (Level 1)';
    };

    const renderEntriesTable = (data, showActions = true) => (
        <TableContainer>
            <Table>
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                    <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Entry #</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Employee</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Machine</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>Qty</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>Incentive (₹)</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        {showActions && <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data.length > 0 ? (
                        data.map((entry) => (
                            <TableRow key={entry.id} hover>
                                <TableCell sx={{ fontWeight: 600 }}>
                                    {entry.entry_number || `PE-${entry.id}`}
                                </TableCell>
                                <TableCell>
                                    {new Date(entry.date || entry.production_date).toLocaleDateString()}
                                </TableCell>
                                <TableCell>{entry.employee_name || 'N/A'}</TableCell>
                                <TableCell>{entry.machine_name || 'N/A'}</TableCell>
                                <TableCell align="right">{entry.qty || entry.produced_qty || '-'} mtr</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600, color: 'success.main' }}>
                                    ₹{Number(entry.total_incentive || entry.calculated_amount || 0).toFixed(2)}
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={(entry.status || 'pending').replace(/_/g, ' ').toUpperCase()}
                                        color={getStatusColor(entry.status)}
                                        size="small"
                                        variant="outlined"
                                    />
                                </TableCell>
                                {showActions && (
                                    <TableCell align="center">
                                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                            <Tooltip title="Approve">
                                                <IconButton
                                                    color="success"
                                                    size="small"
                                                    onClick={() => handleOpenDialog(entry, 'approve')}
                                                >
                                                    <ApproveIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Reject">
                                                <IconButton
                                                    color="error"
                                                    size="small"
                                                    onClick={() => handleOpenDialog(entry, 'reject')}
                                                >
                                                    <RejectIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </TableCell>
                                )}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={showActions ? 8 : 7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                No entries found
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        {getPageTitle()}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Review, approve, or reject production entries
                    </Typography>
                </Box>
                <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={() => {
                        fetchPendingEntries();
                        fetchApprovedEntries();
                        fetchRejectedEntries();
                    }}
                >
                    Refresh
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}

            <Card sx={{ border: '1px solid #e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#f8fafc' }}>
                    <Tabs
                        value={tabValue}
                        onChange={(e, newVal) => setTabValue(newVal)}
                        sx={{ px: 2 }}
                    >
                        <Tab
                            label={`Pending (${entries.length})`}
                            sx={{ fontWeight: 600 }}
                        />
                        <Tab
                            label={`Approved (${approvedEntries.length})`}
                            sx={{ fontWeight: 600 }}
                        />
                        <Tab
                            label={`Rejected (${rejectedEntries.length})`}
                            sx={{ fontWeight: 600 }}
                        />
                    </Tabs>
                </Box>

                <Box sx={{ p: 0 }}>
                    {tabValue === 0 && renderEntriesTable(entries, true)}
                    {tabValue === 1 && renderEntriesTable(approvedEntries, false)}
                    {tabValue === 2 && renderEntriesTable(rejectedEntries, false)}
                </Box>
            </Card>

            {/* Approve/Reject Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 700 }}>
                    {dialogAction === 'approve' ? '✅ Approve Entry' : '❌ Reject Entry'}
                </DialogTitle>
                <DialogContent>
                    {selectedEntry && (
                        <Box sx={{ mb: 3, p: 2, bgcolor: '#f8fafc', borderRadius: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                                Entry: <strong>{selectedEntry.entry_number || `PE-${selectedEntry.id}`}</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Employee: <strong>{selectedEntry.employee_name || 'N/A'}</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Machine: <strong>{selectedEntry.machine_name || 'N/A'}</strong>
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Quantity: <strong>{selectedEntry.qty || selectedEntry.produced_qty} mtr</strong>
                            </Typography>
                            <Typography variant="body1" fontWeight={600} color="success.main" sx={{ mt: 1 }}>
                                Incentive: ₹{Number(selectedEntry.total_incentive || selectedEntry.calculated_amount || 0).toFixed(2)}
                            </Typography>
                        </Box>
                    )}

                    {dialogAction === 'approve' && (
                        <TextField
                            label="Modified Quantity (optional)"
                            type="number"
                            fullWidth
                            value={modifiedQty}
                            onChange={(e) => setModifiedQty(e.target.value)}
                            helperText="Leave unchanged if no modification needed"
                            sx={{ mb: 2 }}
                        />
                    )}

                    <TextField
                        label={dialogAction === 'approve' ? 'Comments (optional)' : 'Rejection Reason'}
                        multiline
                        rows={3}
                        fullWidth
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        required={dialogAction === 'reject'}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog} disabled={processing}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        color={dialogAction === 'approve' ? 'success' : 'error'}
                        onClick={handleConfirmAction}
                        disabled={processing || (dialogAction === 'reject' && !comments.trim())}
                        startIcon={processing ? <CircularProgress size={16} /> : null}
                    >
                        {processing ? 'Processing...' : (dialogAction === 'approve' ? 'Approve' : 'Reject')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Approvals;
