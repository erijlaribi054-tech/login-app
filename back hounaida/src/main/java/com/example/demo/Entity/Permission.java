package com.example.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "permissions")
public class Permission {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "nom", nullable = false, unique = true)
        private String nom;

        @Column(name = "description")
        private String description;

        @ManyToMany(mappedBy = "permissions")
        @JsonIgnore
        private List<Authentification> authentifications;

        @ManyToMany(mappedBy = "permissions")
        @JsonIgnore
        private List<Role> roles;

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

        public List<Role> getRoles() {
                return roles;
        }

        public void setRoles(List<Role> roles) {
                this.roles = roles;
        }
}


