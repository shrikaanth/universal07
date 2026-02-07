import React, { useEffect, useState } from 'react';
import {
    Container,
    Grid,
    Typography,
    Box,
    Card,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Button,
} from '@mui/material';
import {
    Assessment,
    CheckCircle,
    Cancel,
    AttachMoney,
    AccessTime as ClockIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as XCircleIcon,
} from '@mui/icons-material';
import axios from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const response = await axios.get('/dashboard/stats');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'hr_approved': return 'success';
            case 'rejected': return 'error';
            case 'pending': return 'warning';
            default: return 'info';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'hr_approved': return <CheckCircleIcon fontSize="small" />;
            case 'rejected': return <XCircleIcon fontSize="small" />;
            default: return <ClockIcon fontSize="small" />;
        }
    };

    const statCards = [
        {
            title: 'Total Entries',
            value: stats?.totalEntries || 0,
            icon: <Assessment />,
            color: '#6366f1',
            bgColor: '#e0e7ff',
        },
        {
            title: 'Approved',
            value: stats?.approved || 0,
            icon: <CheckCircle />,
            color: '#059669',
            bgColor: '#ecfdf5',
        },
        {
            title: 'Rejected',
            value: stats?.rejected || 0,
            icon: <Cancel />,
            color: '#dc2626',
            bgColor: '#fef2f2',
        },
        {
            title: 'Total Incentive',
            value: `₹${Number(stats?.totalIncentiveApproved || 0).toFixed(2)}`,
            icon: <AttachMoney />,
            color: '#059669',
            bgColor: '#ecfdf5',
        },
    ];

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            {/* Welcome Header */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight={700} color="text.primary" gutterBottom>
                    Welcome, {user?.fullName || user?.username}!
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Role: {user?.roleNames?.join(', ') || 'User'}
                </Typography>
            </Box>

            {/* Stat Cards Grid */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {statCards.map((stat, index) => (
                    <Grid item xs={12} sm={6} lg={3} key={index}>
                        <Card
                            sx={{
                                p: 3,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                border: '1px solid #e2e8f0',
                                borderRadius: 3,
                                boxShadow: 'none',
                                transition: 'all 0.2s',
                                '&:hover': {
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                    transform: 'translateY(-2px)',
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderRadius: 2,
                                    bgcolor: stat.bgColor,
                                    color: stat.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                {React.cloneElement(stat.icon, { sx: { fontSize: 32 } })}
                            </Box>
                            <Box>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    {stat.title}
                                </Typography>
                                <Typography variant="h5" fontWeight={700}>
                                    {stat.value}
                                </Typography>
                            </Box>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* Recent Entries Table */}
            <Card
                sx={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 3,
                    overflow: 'hidden',
                    boxShadow: 'none',
                }}
            >
                <Box sx={{ p: 3, bgcolor: '#f8fafc' }}>
                    <Typography variant="h6" fontWeight={700} color="text.primary">
                        Recent Production Entries
                    </Typography>
                </Box>
                <TableContainer>
                    <Table>
                        <TableHead sx={{ bgcolor: '#f8fafc' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Entry #
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Date
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Employee
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Machine
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Incentive (₹)
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                                    Status
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {stats?.recentEntries && stats.recentEntries.length > 0 ? (
                                stats.recentEntries.map((entry) => (
                                    <TableRow
                                        key={entry.id}
                                        hover
                                        sx={{
                                            cursor: 'pointer',
                                            '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.04)' },
                                        }}
                                    >
                                        <TableCell sx={{ fontWeight: 600 }}>{entry.entry_number}</TableCell>
                                        <TableCell>
                                            {new Date(entry.production_date).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>{entry.employee_name}</TableCell>
                                        <TableCell>{entry.machine_name}</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                                            {Number(entry.total_incentive).toFixed(2)}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={entry.status.replace(/_/g, ' ').toUpperCase()}
                                                color={getStatusColor(entry.status)}
                                                size="small"
                                                variant="outlined"
                                                icon={getStatusIcon(entry.status)}
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            {/* Edit Button for Pending Entries */}
                                            {entry.status === 'pending' && (
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate(`/production/entry/${entry.id}`);
                                                    }}
                                                >
                                                    Edit
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                                        No entries found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </Box>
    );
};

export default Dashboard;
