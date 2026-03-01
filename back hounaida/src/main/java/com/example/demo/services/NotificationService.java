package com.example.demo.services;
import com.example.demo.Entity.Demande;
import com.example.demo.Entity.Notification;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.NotificationRepository;
import com.example.demo.Repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    // ==================== CRUD METHODS ====================

    // Create a new notification
    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    // Create notification for a specific user
    public Notification createNotificationForUser(Long userId, String message, String type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notification.setLu(false);
        notification.setDateEnvoi(LocalDateTime.now());

        return notificationRepository.save(notification);
    }

    // Get notification by ID
    public Optional<Notification> getNotificationById(Long id) {
        return notificationRepository.findById(id);
    }

    // Get all notifications
    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }

    // Get notifications by user
    public List<Notification> getNotificationsByUser(Long userId) {
        return notificationRepository.findByUserId(userId);
    }

    // Get recent notifications by user (ordered by date)
    public List<Notification> getRecentNotificationsByUser(Long userId) {
        return notificationRepository.findRecentByUserId(userId);
    }

    // Get unread notifications by user
    public List<Notification> getUnreadNotificationsByUser(Long userId) {
        return notificationRepository.findUnreadByUserId(userId);
    }

    // Get notifications by type
    public List<Notification> getNotificationsByType(String type) {
        return notificationRepository.findByType(type);
    }

    // Get notifications by read status
    public List<Notification> getNotificationsByReadStatus(Boolean lu) {
        return notificationRepository.findByLu(lu);
    }

    // Get notifications by user and read status
    public List<Notification> getNotificationsByUserAndReadStatus(Long userId, Boolean lu) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        return notificationRepository.findByUserAndLu(user, lu);
    }

    // Get notifications by date range
    public List<Notification> getNotificationsByDateRange(LocalDateTime start, LocalDateTime end) {
        return notificationRepository.findByDateEnvoiBetween(start, end);
    }

    // Mark notification as read
    public Notification markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        notification.setLu(true);
        return notificationRepository.save(notification);
    }

    // Mark multiple notifications as read
    public List<Notification> markMultipleAsRead(List<Long> ids) {
        List<Notification> notifications = notificationRepository.findAllById(ids);
        notifications.forEach(n -> n.setLu(true));
        return notificationRepository.saveAll(notifications);
    }

    // Mark all notifications as read for a user
    public int markAllAsReadForUser(Long userId) {
        return notificationRepository.markAllAsReadByUserId(userId);
    }

    // Count unread notifications for a user
    public long countUnreadNotifications(Long userId) {
        return notificationRepository.countUnreadByUserId(userId);
    }

    // Check if user has unread notifications
    public boolean hasUnreadNotifications(Long userId) {
        return countUnreadNotifications(userId) > 0;
    }

    // Delete notification
    public void deleteNotification(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        notificationRepository.delete(notification);
    }

    // Delete all notifications for a user
    public void deleteAllForUser(Long userId) {
        List<Notification> notifications = notificationRepository.findByUserId(userId);
        notificationRepository.deleteAll(notifications);
    }

    // Clean old read notifications
    public int cleanOldReadNotifications(int daysOld) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysOld);
        return notificationRepository.deleteOldReadNotifications(cutoffDate);
    }

    // Get notification statistics by type
    public List<Object[]> getNotificationStatistics() {
        return notificationRepository.countByType();
    }

    // ==================== DEMANDE NOTIFICATION METHODS ====================

    // Send notification for new demande
    public void sendNewDemandeNotification(Demande demande) {
        String message = String.format("Nouvelle demande de %s créée du %s au %s",
                demande.getTypeDemande(),
                demande.getDateDebut(),
                demande.getDateFin());
        createNotificationForUser(demande.getUser().getId(), message, "DEMANDE_CREEE");
    }

    // Send notification for validated demande
    public void sendDemandeValidatedNotification(Demande demande) {
        String message = String.format("Votre demande de %s a été validée",
                demande.getTypeDemande());
        createNotificationForUser(demande.getUser().getId(), message, "DEMANDE_VALIDEE");
    }

    // Send notification for refused demande
    public void sendDemandeRefusedNotification(Demande demande) {
        String message = String.format("Votre demande de %s a été refusée",
                demande.getTypeDemande());
        createNotificationForUser(demande.getUser().getId(), message, "DEMANDE_REFUSEE");
    }

    // Send notification for cancelled demande
    public void sendDemandeCancelledNotification(Demande demande) {
        String message = String.format("Votre demande de %s a été annulée",
                demande.getTypeDemande());
        createNotificationForUser(demande.getUser().getId(), message, "DEMANDE_ANNULEE");
    }

    // Send notification for demande update
    public void sendDemandeUpdatedNotification(Demande demande) {
        String message = String.format("Votre demande de %s a été modifiée",
                demande.getTypeDemande());
        createNotificationForUser(demande.getUser().getId(), message, "DEMANDE_MODIFIEE");
    }

    // ==================== SPECIFIC NOTIFICATION METHODS ====================

    // Send notification to multiple users
    public void sendNotificationToMultipleUsers(List<Long> userIds, String message, String type) {
        for (Long userId : userIds) {
            createNotificationForUser(userId, message, type);
        }
    }

    // Send system notification to all users
    public void sendSystemNotificationToAllUsers(String message, String type) {
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            createNotificationForUser(user.getId(), message, type);
        }
    }

    // Get unread notifications count for multiple users
    public List<Object[]> getUnreadCountForMultipleUsers(List<Long> userIds) {
        return notificationRepository.countUnreadForMultipleUsers(userIds);
    }

    // Archive old notifications (mark as read)
    public int archiveOldNotifications(int daysOld) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysOld);
        return notificationRepository.archiveOldNotifications(cutoffDate);
    }
}