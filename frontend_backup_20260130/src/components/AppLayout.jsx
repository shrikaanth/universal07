import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Avatar,
    Divider,
    Button,
    Collapse,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    Storage as DatabaseIcon,
    Assignment as ClipboardListIcon,
    People as UsersIcon,
    Logout as LogoutIcon,
    BarChart as BarChartIcon,
    Upload as UploadIcon,
    ListAlt as ListIcon,
    Memory as CpuIcon,
    CheckBox as CheckSquareIcon,
    ExpandLess,
    ExpandMore,
    Person as UserIcon,
    AddCircleOutline as AddIcon,
    Business as BusinessIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DRAWER_WIDTH = 280;

const AppLayout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout, hasRole } = useAuth();
    const [openMenus, setOpenMenus] = useState({});

    const handleMenuClick = (key) => {
        setOpenMenus(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const isActive = (path) => location.pathname === path;

    const menuItems = [
        {
            key: 'dashboard',
            label: 'Dashboard',
            icon: <DashboardIcon fontSize="small" />,
            path: '/dashboard',
            roles: ['all'],
        },

        {
            key: 'masters',
            label: 'Masters',
            icon: <DatabaseIcon fontSize="small" />,
            roles: ['admin'],
            children: [
                { label: 'All Masters', path: '/masters', icon: <DatabaseIcon fontSize="small" /> },
                { label: 'Organization Hierarchy', path: '/masters/hierarchy', icon: <BusinessIcon fontSize="small" /> },
                { label: 'Machine Master', path: '/masters/machines', icon: <CpuIcon fontSize="small" /> },
                { label: 'OC Stages', path: '/masters/oc-stages', icon: <ListIcon fontSize="small" /> },
            ],
        },
        {
            key: 'employees',
            label: 'Employee Management',
            icon: <UsersIcon fontSize="small" />,
            path: '/masters/employees',
            roles: ['admin'],
        },
        {
            key: 'data-inputs',
            label: 'Data Inputs',
            icon: <ClipboardListIcon fontSize="small" />,
            roles: ['admin', 'shift_incharge'],
            children: [

                { label: 'Incentive Calculation', path: '/data-inputs/calculation', icon: <CpuIcon fontSize="small" /> },
                { label: 'Production Uploader', path: '/data-inputs/upload', icon: <UploadIcon fontSize="small" /> },
                { label: 'ShowData Production', path: '/data-inputs/show-data', icon: <ListIcon fontSize="small" /> },
                { label: 'Incentive Verify', path: '/data-inputs/verify', icon: <CheckSquareIcon fontSize="small" /> },
                { label: 'Incentive Process', path: '/data-inputs/process', icon: <CpuIcon fontSize="small" /> },
            ],
        },
        {
            key: 'admin-approvals',
            label: 'Admin Approvals',
            icon: <CheckSquareIcon fontSize="small" />,
            path: '/approvals/admin',
            roles: ['admin'],
        },
        {
            key: 'site-approvals',
            label: 'Site Approvals',
            icon: <CheckSquareIcon fontSize="small" />,
            path: '/approvals/site',
            roles: ['admin', 'site_approver'],
        },
        {
            key: 'hr-approvals',
            label: 'HR Approvals',
            icon: <CheckSquareIcon fontSize="small" />,
            path: '/approvals/hr',
            roles: ['admin', 'hr'],
        },
        {
            key: 'reports',
            label: 'Reports',
            icon: <BarChartIcon fontSize="small" />,
            path: '/reports',
            roles: ['all'],
        },

    ];

    const hasAccess = (item) => {
        if (!item.roles) return true;
        if (item.roles.includes('all')) return true;
        return item.roles.some(role => hasRole(role));
    };

    const renderMenuItem = (item, depth = 0) => {
        if (!hasAccess(item)) return null;

        const active = isActive(item.path);

        if (item.children) {
            const isOpen = openMenus[item.key];
            return (
                <React.Fragment key={item.key}>
                    <ListItemButton
                        onClick={() => handleMenuClick(item.key)}
                        sx={{
                            pl: 2 + (depth * 2),
                            py: 1.5,
                            borderRadius: 2,
                            mb: 0.5,
                            '&:hover': {
                                bgcolor: 'rgba(15, 23, 42, 0.04)',
                            },
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>
                            {item.icon}
                        </ListItemIcon>
                        <ListItemText
                            primary={item.label}
                            primaryTypographyProps={{
                                fontSize: '0.9rem',
                                fontWeight: 500,
                            }}
                        />
                        {isOpen ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                    </ListItemButton>
                    <Collapse in={isOpen} timeout="auto" unmountOnExit>
                        <List component="div" disablePadding>
                            {item.children.map(child => renderMenuItem(child, depth + 1))}
                        </List>
                    </Collapse>
                </React.Fragment>
            );
        }

        return (
            <ListItemButton
                key={item.key || item.label}
                onClick={() => navigate(item.path)}
                sx={{
                    pl: 2 + (depth * 2),
                    py: 1.5,
                    borderRadius: 2,
                    mb: 0.5,
                    bgcolor: active ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                    color: active ? 'primary.main' : 'text.secondary',
                    '&:hover': {
                        bgcolor: active ? 'rgba(99, 102, 241, 0.12)' : 'rgba(15, 23, 42, 0.04)',
                    },
                }}
            >
                <ListItemIcon sx={{ minWidth: 36, color: active ? 'primary.main' : 'inherit' }}>
                    {item.icon}
                </ListItemIcon>
                <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                        fontSize: '0.9rem',
                        fontWeight: active ? 600 : 500,
                    }}
                />
            </ListItemButton>
        );
    };

    const getUserInitials = () => {
        if (!user?.fullName) return 'U';
        return user.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    };

    const formatRole = (roles) => {
        if (!roles || roles.length === 0) return 'User';
        return roles[0].replace(/_/g, ' ').toLowerCase();
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
            <Drawer
                variant="permanent"
                sx={{
                    width: DRAWER_WIDTH,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: DRAWER_WIDTH,
                        boxSizing: 'border-box',
                        borderRight: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.default',
                    },
                }}
            >
                {/* Brand Section */}
                <Box sx={{ p: 3, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 800,
                            background: 'linear-gradient(45deg, #6366f1, #8b5cf6)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            letterSpacing: '-0.5px',
                        }}
                    >
                        Universal Cables
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            letterSpacing: '1.5px',
                            fontWeight: 600,
                            color: 'text.secondary',
                        }}
                    >
                        INCENTIVE SYSTEM
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                {/* Navigation */}
                <Box sx={{ flex: 1, overflowY: 'auto', px: 2 }}>
                    <List>
                        {menuItems.map(item => renderMenuItem(item))}
                    </List>
                </Box>

                {/* User Profile Section */}
                <Box
                    sx={{
                        p: 2,
                        borderRadius: 3,
                        bgcolor: 'rgba(99, 102, 241, 0.05)',
                        border: '1px solid',
                        borderColor: 'divider',
                        m: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Avatar
                            sx={{
                                bgcolor: 'primary.main',
                                width: 40,
                                height: 40,
                                fontSize: '1rem',
                            }}
                        >
                            {getUserInitials()}
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="subtitle2" noWrap fontWeight={600}>
                                {user?.fullName || user?.username}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                                {formatRole(user?.roles)}
                            </Typography>
                        </Box>
                    </Box>
                    <Button
                        fullWidth
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={logout}
                        startIcon={<LogoutIcon fontSize="small" />}
                        sx={{
                            borderRadius: 2,
                            textTransform: 'none',
                        }}
                    >
                        Sign Out
                    </Button>
                </Box>
            </Drawer>

            {/* Main Content */}
            <Box component="main" sx={{ flexGrow: 1, p: 4, overflowY: 'auto' }}>
                {children}
            </Box>
        </Box>
    );
};

export default AppLayout;
