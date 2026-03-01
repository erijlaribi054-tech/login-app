package com.example.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "authentifications")
public class Authentification {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "provider", nullable = false)
        private String provider;

        @Column(name = "provider_id")
        private String providerId;

        @Column(name = "code_2fa")
        private String code2fa;

        @Column(name = "expiration_code")
        private LocalDateTime expirationCode;

        @OneToOne(mappedBy = "authentification")
        @JsonIgnore
        private User user;

        @ManyToMany
        @JoinTable(
                name = "authentification_roles",
                joinColumns = @JoinColumn(name = "authentification_id"),
                inverseJoinColumns = @JoinColumn(name = "role_id")
        )
        private List<Role> roles;

        @ManyToMany
        @JoinTable(
                name = "authentification_permissions",
                joinColumns = @JoinColumn(name = "authentification_id"),
                inverseJoinColumns = @JoinColumn(name = "permission_id")
        )
        private List<Permission> permissions;

        // Getters et Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getProvider() { return provider; }
        public void setProvider(String provider) { this.provider = provider; }

        public String getProviderId() { return providerId; }
        public void setProviderId(String providerId) { this.providerId = providerId; }

        public String getCode2fa() { return code2fa; }
        public void setCode2fa(String code2fa) { this.code2fa = code2fa; }

        public LocalDateTime getExpirationCode() { return expirationCode; }
        public void setExpirationCode(LocalDateTime expirationCode) { this.expirationCode = expirationCode; }

        public User getUser() { return user; }
        public void setUser(User user) { this.user = user; }

        public List<Role> getRoles() { return roles; }
        public void setRoles(List<Role> roles) { this.roles = roles; }

        public List<Permission> getPermissions() { return permissions; }
        public void setPermissions(List<Permission> permissions) { this.permissions = permissions; }
}