import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconButton, Badge, Tooltip } from '@mui/material';
import { Notifications as NotificationsIcon } from '@mui/icons-material';
import { useNotificationStore } from '../../store/notificationStore';
import { useAuthStore } from '../../store/authStore';

const NotificationBell = ({ role }) => {
  const navigate = useNavigate();
  const { utilisateur } = useAuthStore();
  const { unreadCount, fetchUnreadCount } = useNotificationStore();

  const userId = utilisateur?.id;

  useEffect(() => {
    if (userId && role) {
      fetchUnreadCount(userId, role);
      
      // Auto-refresh every 60 seconds
      const interval = setInterval(() => {
        fetchUnreadCount(userId, role);
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, [userId, role, fetchUnreadCount]);

  const handleClick = () => {
    const basePath = role?.toLowerCase() === 'admin' ? '/admin' : 
                     role?.toLowerCase() === 'chef' ? '/chef' : '/employe';
    navigate(`${basePath}/notifications`);
  };

  return (
    <Tooltip title={`Notifications (${unreadCount} non lues)`}>
      <IconButton color="inherit" onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error" overlap="circular">
          <NotificationsIcon sx={{ fontSize: 24, color: 'var(--text-secondary)' }} />
        </Badge>
      </IconButton>
    </Tooltip>
  );
};

export default NotificationBell;
