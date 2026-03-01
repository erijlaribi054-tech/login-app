package com.example.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "roles")
public class Role {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "nom", nullable = false, unique = true)
        private String nom;

        @Column(name = "description")
        private String description;

        @ManyToMany(mappedBy = "roles")
        @JsonIgnore
        private List<Authentification> authentifications;

        @OneToMany(mappedBy = "role")
        @JsonIgnore
        private List<User> users;

        @ManyToMany
        @JoinTable(
                name = "role_permissions",
                joinColumns = @JoinColumn(name = "role_id"),
                inverseJoinColumns = @JoinColumn(name = "permission_id")
        )
        @JsonIgnore
        private List<Permission> permissions;

        // Getters et Setters
        public Long getId() {
                return id;
        }

        public void setId(Long id) {
                this.id = id;
        }

        public String getNom() {
                return nom;
        }

        public void setNom(String nom) {
                this.nom = nom;
        }

        public String getDescription() {
                return description;
        }

        public void setDescription(String description) {
                this.description = description;
        }

        public List<Authentification> getAuthentifications() {
                return authentifications;
        }

        public void setAuthentifications(List<Authentification> authentifications) {
                this.authentifications = authentifications;
        }

        public List<Permission> getPermissions() {
                return permissions;
        }

        public void setPermissions(List<Permission> permissions) {
                this.permissions = permissions;
        }

        public List<User> getUsers() {
                return users;
        }

        public void setUsers(List<User> users) {
                this.users = users;
        }
}
