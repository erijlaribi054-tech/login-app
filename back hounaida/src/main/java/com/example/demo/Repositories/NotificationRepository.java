package com.example.demo.Repositories;

import com.example.demo.Entity.Notification;
import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Find by user
    List<Notification> findByUser(User user);

    // Find by user ID
    List<Notification> findByUserId(Long userId);

    // Find by read status
    List<Notification> findByLu(Boolean lu);

    // Find by type
    List<Notification> findByType(String type);

    // Find by user and read status
    List<Notification> findByUserAndLu(User user, Boolean lu);

    // Find recent notifications by user (ordered by date)
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId ORDER BY n.dateEnvoi DESC")
    List<Notification> findRecentByUserId(@Param("userId") Long userId);

    // Find unread notifications by user
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId AND n.lu = false ORDER BY n.dateEnvoi DESC")
    List<Notification> findUnreadByUserId(@Param("userId") Long userId);

    // Count unread notifications by user
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId AND n.lu = false")
    long countUnreadByUserId(@Param("userId") Long userId);

    // Mark all as read for a user
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.lu = true WHERE n.user.id = :userId")
    int markAllAsReadByUserId(@Param("userId") Long userId);

    // Delete old read notifications
    @Modifying
    @Transactional
    @Query("DELETE FROM Notification n WHERE n.lu = true AND n.dateEnvoi < :date")
    int deleteOldReadNotifications(@Param("date") LocalDateTime date);

    // Archive old notifications (mark as read)
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.lu = true WHERE n.dateEnvoi < :date")
    int archiveOldNotifications(@Param("date") LocalDateTime date);

    // Find by date range
    List<Notification> findByDateEnvoiBetween(LocalDateTime start, LocalDateTime end);

    // Count by type
    @Query("SELECT n.type, COUNT(n) FROM Notification n GROUP BY n.type")
    List<Object[]> countByType();

    // Count unread for multiple users
    @Query("SELECT n.user.id, COUNT(n) FROM Notification n WHERE n.user.id IN :userIds AND n.lu = false GROUP BY n.user.id")
    List<Object[]> countUnreadForMultipleUsers(@Param("userIds") List<Long> userIds);
}