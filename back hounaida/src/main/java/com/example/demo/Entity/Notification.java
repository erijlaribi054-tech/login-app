package com.example.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "message", nullable = false)
        private String message;

        @Column(name = "type", nullable = false)
        private String type;

        @Column(name = "lu", nullable = false)
        private Boolean lu = false;

        @Column(name = "date_envoi")
        private LocalDateTime dateEnvoi;

        @ManyToOne
        @JoinColumn(name = "user_id", nullable = false)
        @JsonIgnore
        private User user;

        @PrePersist
        protected void onCreate() {
                dateEnvoi = LocalDateTime.now();
        }

        // Getters et Setters
        public Long getId() {
                return id;
        }

        public void setId(Long id) {
                this.id = id;
        }

        public String getMessage() {
                return message;
        }

        public void setMessage(String message) {
                this.message = message;
        }

        public String getType() {
                return type;
        }

        public void setType(String type) {
                this.type = type;
        }

        public Boolean getLu() {
                return lu;
        }

        public void setLu(Boolean lu) {
                this.lu = lu;
        }

        public LocalDateTime getDateEnvoi() {
                return dateEnvoi;
        }

        public void setDateEnvoi(LocalDateTime dateEnvoi) {
                this.dateEnvoi = dateEnvoi;
        }

        public User getUser() {
                return user;
        }

        public void setUser(User user) {
                this.user = user;
        }
}
