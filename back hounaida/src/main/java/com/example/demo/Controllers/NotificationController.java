package com.example.demo.Controllers;


import com.example.demo.Entity.Notification;
import com.example.demo.services.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    // Get all notifications
    @GetMapping
    public ResponseEntity<List<Notification>> getAllNotifications() {
        List<Notification> notifications = notificationService.getAllNotifications();
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Get notification by ID
    @GetMapping("/{id}")
    public ResponseEntity<Notification> getNotificationById(@PathVariable Long id) {
        Optional<Notification> notification = notificationService.getNotificationById(id);
        return notification.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get notifications by user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getNotificationsByUser(@PathVariable Long userId) {
        List<Notification> notifications = notificationService.getNotificationsByUser(userId);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Get unread notifications by user
    @GetMapping("/user/{userId}/unread")
    public ResponseEntity<List<Notification>> getUnreadNotificationsByUser(@PathVariable Long userId) {
        List<Notification> notifications = notificationService.getUnreadNotificationsByUser(userId);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Get recent notifications by user
    @GetMapping("/user/{userId}/recent")
    public ResponseEntity<List<Notification>> getRecentNotificationsByUser(@PathVariable Long userId) {
        List<Notification> notifications = notificationService.getRecentNotificationsByUser(userId);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Get notifications by type
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Notification>> getNotificationsByType(@PathVariable String type) {
        List<Notification> notifications = notificationService.getNotificationsByType(type);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Get notifications by read status
    @GetMapping("/read-status")
    public ResponseEntity<List<Notification>> getNotificationsByReadStatus(@RequestParam Boolean lu) {
        List<Notification> notifications = notificationService.getNotificationsByReadStatus(lu);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Get notifications by user and read status
    @GetMapping("/user/{userId}/read-status")
    public ResponseEntity<List<Notification>> getNotificationsByUserAndReadStatus(
            @PathVariable Long userId,
            @RequestParam Boolean lu) {
        List<Notification> notifications = notificationService.getNotificationsByUserAndReadStatus(userId, lu);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Create a new notification
    @PostMapping
    public ResponseEntity<Notification> createNotification(@RequestBody Notification notification) {
        Notification created = notificationService.createNotification(notification);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // Create notification for a user
    @PostMapping("/user/{userId}")
    public ResponseEntity<?> createNotificationForUser(
            @PathVariable Long userId,
            @RequestBody Map<String, String> request) {
        try {
            String message = request.get("message");
            String type = request.get("type");
            Notification created = notificationService.createNotificationForUser(userId, message, type);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Mark notification as read
    @PutMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id) {
        try {
            Notification notification = notificationService.markAsRead(id);
            return new ResponseEntity<>(notification, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Mark multiple notifications as read
    @PutMapping("/read-multiple")
    public ResponseEntity<List<Notification>> markMultipleAsRead(@RequestBody List<Long> ids) {
        List<Notification> notifications = notificationService.markMultipleAsRead(ids);
        return new ResponseEntity<>(notifications, HttpStatus.OK);
    }

    // Mark all notifications as read for a user
    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsReadForUser(@PathVariable Long userId) {
        int count = notificationService.markAllAsReadForUser(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Notifications marked as read");
        response.put("count", count);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Count unread notifications for a user
    @GetMapping("/user/{userId}/unread/count")
    public ResponseEntity<Map<String, Long>> countUnreadNotifications(@PathVariable Long userId) {
        long count = notificationService.countUnreadNotifications(userId);
        Map<String, Long> response = new HashMap<>();
        response.put("count", count);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Check if user has unread notifications
    @GetMapping("/user/{userId}/has-unread")
    public ResponseEntity<Map<String, Boolean>> hasUnreadNotifications(@PathVariable Long userId) {
        boolean hasUnread = notificationService.hasUnreadNotifications(userId);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasUnread", hasUnread);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Delete notification
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotification(@PathVariable Long id) {
        try {
            notificationService.deleteNotification(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Notification deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Delete all notifications for a user
    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Map<String, String>> deleteAllForUser(@PathVariable Long userId) {
        notificationService.deleteAllForUser(userId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "All notifications deleted for user");
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Clean old read notifications
    @DeleteMapping("/clean-old")
    public ResponseEntity<Map<String, Object>> cleanOldReadNotifications(@RequestParam(defaultValue = "30") int daysOld) {
        int count = notificationService.cleanOldReadNotifications(daysOld);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Old read notifications cleaned");
        response.put("count", count);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Get notification statistics
    @GetMapping("/statistics")
    public ResponseEntity<List<Object[]>> getNotificationStatistics() {
        List<Object[]> statistics = notificationService.getNotificationStatistics();
        return new ResponseEntity<>(statistics, HttpStatus.OK);
    }
}
