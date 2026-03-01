package com.example.demo.Entity;

import com.example.demo.Enum.StatutDemande;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "demandes")
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Demande {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "date_debut", nullable = false)
        private LocalDate dateDebut;

        @Column(name = "date_fin", nullable = false)
        private LocalDate dateFin;

        @Enumerated(EnumType.STRING)
        @Column(name = "statut", nullable = false)
        private StatutDemande statut = StatutDemande.En_ATTENTE;

        @Column(name = "commentaire")
        private String commentaire;

        @Column(name = "date_creation")
        private LocalDate dateCreation;

        @ManyToOne
        @JoinColumn(name = "user_id", nullable = false)
        private User user;

        @Column(name = "type_demande", nullable = false)
        private String typeDemande;

        // Nouveaux champs ajoutés
        @Column(name = "raison")
        private String raison;

        @Column(name = "est_demi_journee")
        private Boolean estDemiJournee = false;

        @Column(name = "heure_debut")
        private String heureDebut;

        @Column(name = "heure_fin")
        private String heureFin;

        @Column(name = "certificat_path")
        private String certificatPath;

        @PrePersist
        protected void onCreate() {
                dateCreation = LocalDate.now();
        }

        // Méthode abstraite pour calculer la durée
        public abstract long calculerDuree();

        // Méthodes métier
        public void creer() {
                this.statut = StatutDemande.En_ATTENTE;
                this.dateCreation = LocalDate.now();
        }

        public void modifier() {
                // Logique de modification
        }

        public void annuler() {
                this.statut = StatutDemande.ANNULEE;
        }

        public void valider() {
                this.statut = StatutDemande.VALIDEE;
        }

        public void refuser() {
                this.statut = StatutDemande.REFUSEE;
        }

        // Getters et Setters
        public Long getId() {
                return id;
        }

        public void setId(Long id) {
                this.id = id;
        }

        public LocalDate getDateDebut() {
                return dateDebut;
        }

        public void setDateDebut(LocalDate dateDebut) {
                this.dateDebut = dateDebut;
        }

        public LocalDate getDateFin() {
                return dateFin;
        }

        public void setDateFin(LocalDate dateFin) {
                this.dateFin = dateFin;
        }

        public StatutDemande getStatut() {
                return statut;
        }

        public void setStatut(StatutDemande statut) {
                this.statut = statut;
        }

        public String getCommentaire() {
                return commentaire;
        }

        public void setCommentaire(String commentaire) {
                this.commentaire = commentaire;
        }

        public LocalDate getDateCreation() {
                return dateCreation;
        }

        public void setDateCreation(LocalDate dateCreation) {
                this.dateCreation = dateCreation;
        }

        public User getUser() {
                return user;
        }

        public void setUser(User user) {
                this.user = user;
        }

        public String getTypeDemande() {
                return typeDemande;
        }

        public void setTypeDemande(String typeDemande) {
                this.typeDemande = typeDemande;
        }

        public String getRaison() {
                return raison;
        }

        public void setRaison(String raison) {
                this.raison = raison;
        }

        public Boolean getEstDemiJournee() {
                return estDemiJournee;
        }

        public void setEstDemiJournee(Boolean estDemiJournee) {
                this.estDemiJournee = estDemiJournee;
        }

        public String getHeureDebut() {
                return heureDebut;
        }

        public void setHeureDebut(String heureDebut) {
                this.heureDebut = heureDebut;
        }

        public String getHeureFin() {
                return heureFin;
        }

        public void setHeureFin(String heureFin) {
                this.heureFin = heureFin;
        }

        public String getCertificatPath() {
                return certificatPath;
        }

        public void setCertificatPath(String certificatPath) {
                this.certificatPath = certificatPath;
        }
}
