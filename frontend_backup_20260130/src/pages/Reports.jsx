import React, { useState } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    TextField,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Alert,
    CircularProgress,
    Card,
    CardContent
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import axios from '../api/axios';

const Reports = () => {
    const [ocNumber, setOCNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [reportData, setReportData] = useState([]);
    const [searchedOC, setSearchedOC] = useState('');

    const handleSearch = async () => {
        if (!ocNumber.trim()) return;

        setLoading(true);
        setError(null);
        setReportData([]);
        setSearchedOC('');

        try {
            const res = await axios.get(`/analytics/oc-tracking/${ocNumber}`);
            if (res.data.success) {
                if (res.data.data.length === 0) {
                    setError('No production entries found for this OC Number');
                } else {
                    setReportData(res.data.data);
                    setSearchedOC(ocNumber);
                }
            }
        } catch (err) {
            console.error('Error fetching report:', err);
            setError('Failed to fetch data. Please check the OC Number and try again.');
        } finally {
            setLoading(false);
        }
    };

    // Calculate totals
    const totalQty = reportData.reduce((sum, row) => sum + (parseFloat(row.produced_qty) || 0), 0);
    const totalIncentive = reportData.reduce((sum, row) => sum + (parseFloat(row.incentive_amount) || 0), 0);

    return (
        <Box maxWidth="xl" mx="auto" pb={4}>
            <Box mb={3}>
                <Typography variant="h4" fontWeight="bold">
                    OC Production Tracking
                </Typography>
                <Typography variant="body1" color="textSecondary">
                    Track production stages, quality, and incentives by OC Number.
                </Typography>
            </Box>

            {/* Search Section */}
            <Paper sx={{ p: 3, mb: 4 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={4}>
                        <TextField
                            fullWidth
                            label="Enter OC Number"
                            value={ocNumber}
                            onChange={(e) => setOCNumber(e.target.value)}
                            placeholder="e.g. 12345"
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <Button
                            variant="contained"
                            size="large"
                            fullWidth
                            startIcon={<SearchIcon />}
                            onClick={handleSearch}
                            disabled={!ocNumber || loading}
                        >
                            {loading ? 'Searching...' : 'Search'}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Results Section */}
            {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

            {reportData.length > 0 && (
                <>
                    {/* Summary Cards */}
                    <Grid container spacing={3} mb={3}>
                        <Grid item xs={12} sm={6} md={4}>
                            <Card sx={{ bgcolor: '#e3f2fd' }}>
                                <CardContent>
                                    <Typography color="textSecondary" gutterBottom>OC Number</Typography>
                                    <Typography variant="h4">{searchedOC}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Card sx={{ bgcolor: '#e8f5e9' }}>
                                <CardContent>
                                    <Typography color="textSecondary" gutterBottom>Total Production</Typography>
                                    <Typography variant="h4">{totalQty.toFixed(2)} mtr</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} sm={6} md={4}>
                            <Card sx={{ bgcolor: '#fff3e0' }}>
                                <CardContent>
                                    <Typography color="textSecondary" gutterBottom>Total Incentive</Typography>
                                    <Typography variant="h4">₹{totalIncentive.toFixed(2)}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Tables per Stage */}
                    {Object.entries(reportData.reduce((acc, row) => {
                        if (!acc[row.stage_name]) acc[row.stage_name] = [];
                        acc[row.stage_name].push(row);
                        return acc;
                    }, {})).map(([stageName, rows]) => (
                        <Box key={stageName} mb={4}>
                            <Typography variant="h6" gutterBottom color="primary" sx={{ borderLeft: '4px solid #1976d2', pl: 1 }}>
                                {stageName}
                            </Typography>
                            <TableContainer component={Paper} variant="outlined">
                                <Table>
                                    <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                                        <TableRow>
                                            <TableCell><strong>Date</strong></TableCell>
                                            <TableCell><strong>Employees</strong></TableCell>
                                            <TableCell align="right"><strong>Output (mtr)</strong></TableCell>
                                            <TableCell align="right"><strong>Incentive (₹)</strong></TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {rows.map((row) => (
                                            <TableRow key={row.id} hover>
                                                <TableCell>{new Date(row.date).toLocaleDateString()}</TableCell>
                                                <TableCell>{row.employees || 'N/A'}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                                    {parseFloat(row.produced_qty).toFixed(2)}
                                                    {row.cable_diameter && (
                                                        <Typography variant="caption" display="block" color="textSecondary">
                                                            (Dia: {row.cable_diameter}mm)
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                                                    {parseFloat(row.incentive_amount).toFixed(2)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {/* Stage Subtotal */}
                                        <TableRow sx={{ bgcolor: '#fafafa' }}>
                                            <TableCell colSpan={2}><strong>Total for {stageName}</strong></TableCell>
                                            <TableCell align="right">
                                                <strong>{rows.reduce((sum, r) => sum + (parseFloat(r.produced_qty) || 0), 0).toFixed(2)}</strong>
                                            </TableCell>
                                            <TableCell align="right">
                                                <strong>₹{rows.reduce((sum, r) => sum + (parseFloat(r.incentive_amount) || 0), 0).toFixed(2)}</strong>
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    ))}
                </>
            )}
        </Box>
    );
};

export default Reports;
