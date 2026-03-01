package com.example.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.List;

@Entity
@Table(name = "types_conge")
public class TypeConge {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "code", nullable = false, unique = true)
        private String code;

        @Column(name = "libelle", nullable = false)
        private String libelle;

        @Column(name = "description")
        private String description;

        @Column(name = "duree_max", nullable = false)
        private int dureeMax;

        @Column(name = "actif")
        private Boolean actif = true;

        @OneToMany(mappedBy = "typeConge")
        @JsonIgnore  // <-- Ajouté pour ignorer la sérialisation de la collection
        private List<DemandeConge> demandesConge;

        // Getters et Setters
        public Long getId() {
                return id;
        }

        public void setId(Long id) {
                this.id = id;
        }

        public String getCode() {
                return code;
        }

        public void setCode(String code) {
                this.code = code;
        }

        public String getLibelle() {
                return libelle;
        }

        public void setLibelle(String libelle) {
                this.libelle = libelle;
        }

        public String getDescription() {
                return description;
        }

        public void setDescription(String description) {
                this.description = description;
        }

        public int getDureeMax() {
                return dureeMax;
        }

        public void setDureeMax(int dureeMax) {
                this.dureeMax = dureeMax;
        }

        public Boolean getActif() {
                return actif;
        }

        public void setActif(Boolean actif) {
                this.actif = actif;
        }

        public List<DemandeConge> getDemandesConge() {
                return demandesConge;
        }

        public void setDemandesConge(List<DemandeConge> demandesConge) {
                this.demandesConge = demandesConge;
        }
}