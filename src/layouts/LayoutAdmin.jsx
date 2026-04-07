import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { 
  Dashboard as DashboardIcon, 
  People as PeopleIcon, 
  SupervisorAccount as SupervisorAccountIcon, 
  AssignmentLate as AssignmentIcon, 
  Groups as GroupsIcon, 
  MeetingRoom as MeetingRoomIcon, 
  Settings as SettingsIcon, 
  Notifications as NotificationsIcon, 
  Assessment as AssessmentIcon,
  Logout as LogoutIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { Avatar, IconButton, Tooltip, Menu, MenuItem, Divider, ListItemIcon } from '@mui/material';
import Logo from '../components/common/Logo';
import NotificationBell from '../components/common/NotificationBell';

import { useAuthStore } from '../store/authStore';

const menuItems = [
  { text: 'Dashboard', path: '/admin/dashboard', icon: <DashboardIcon sx={{ fontSize: 20 }} /> },
  { text: 'Utilisateurs', path: '/admin/gestion-utilisateurs', icon: <PeopleIcon sx={{ fontSize: 20 }} /> },
  { text: 'Chefs', path: '/admin/gestion-chefs', icon: <SupervisorAccountIcon sx={{ fontSize: 20 }} /> },
  { text: 'Demandes', path: '/admin/demandes-a-valider', icon: <AssignmentIcon sx={{ fontSize: 20 }} /> },
  { text: 'Équipes', path: '/admin/gestion-equipes', icon: <GroupsIcon sx={{ fontSize: 20 }} /> },
  { text: 'Salles', path: '/admin/gestion-salles', icon: <MeetingRoomIcon sx={{ fontSize: 20 }} /> },
  { text: 'Configuration', path: '/admin/configuration', icon: <SettingsIcon sx={{ fontSize: 20 }} /> },
  { text: 'Notifications', path: '/admin/notifications', icon: <NotificationsIcon sx={{ fontSize: 20 }} /> },
  { text: 'Statistiques', path: '/admin/statistiques', icon: <AssessmentIcon sx={{ fontSize: 20 }} /> },
];

export const LayoutAdmin = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { utilisateur, logout } = useAuthStore();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const user = utilisateur || {};

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleClose();
    logout();
    navigate('/login');
  };

  return (
    <div className="top-layout">
      <header className="top-navbar">
        <div className="top-navbar-left">
          <Link to="/admin/dashboard" className="logo-link">
            <Logo size={40} showText={true} />
          </Link>
          <div className="role-tag role-admin">PORTAIL ADMINISTRATEUR</div>
        </div>
        
        <nav className="top-navbar-menu" aria-label="Navigation admin">
          <ul className="top-navbar-list">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`top-navbar-link ${location.pathname === item.path ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-text">{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="top-navbar-right">
          <button 
            className="top-navbar-button-logout" 
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
          >
            <LogoutIcon sx={{ fontSize: 18 }} />
            <span>Déconnexion</span>
          </button>

          <NotificationBell role="ADMIN" />

          <Tooltip title="Paramètres du compte">
            <IconButton
              onClick={handleClick}
              size="small"
              sx={{ ml: 1 }}
              aria-controls={open ? 'account-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={open ? 'true' : undefined}
            >
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'var(--color-primary)', fontSize: '0.9rem' }}>
                {user.nom ? user.nom.charAt(0) : 'A'}
              </Avatar>
            </IconButton>
          </Tooltip>
          
          <Menu
            anchorEl={anchorEl}
            id="account-menu"
            open={open}
            onClose={handleClose}
            onClick={handleClose}
            PaperProps={{
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                '& .MuiAvatar-root': {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={() => navigate('/admin/dashboard')}>
              <Avatar /> Mon Dashboard
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Déconnexion
            </MenuItem>
          </Menu>
        </div>
      </header>

      <main className="top-layout-content">
        <Outlet />
      </main>
    </div>
  );
};

export default LayoutAdmin;

