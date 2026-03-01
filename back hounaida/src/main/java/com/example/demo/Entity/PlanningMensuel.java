package com.example.demo.Entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "plannings_mensuels")
public class PlanningMensuel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "annee", nullable = false)
    private int annee;

    @Column(name = "mois", nullable = false)
    private int mois;

    // Jours de télétravail (0 = dimanche, 1 = lundi, etc.)
    // Stockés sous forme de chaîne: "LUNDI,MERCREDI" par exemple
    @Column(name = "jours_teletravail", nullable = false)
    private String joursTeletravail;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();

    @Column(name = "est_actif")
    private boolean estActif = true;

    // Constructeurs
    public PlanningMensuel() {}

    public PlanningMensuel(User user, int annee, int mois, String joursTeletravail) {
        this.user = user;
        this.annee = annee;
        this.mois = mois;
        this.joursTeletravail = joursTeletravail;
    }

    // Méthode pour vérifier si un jour est télétravail
    public boolean isTeletravail(LocalDate date) {
        if (date.getYear() != annee || date.getMonthValue() != mois) {
            return false;
        }
        String jourSemaine = date.getDayOfWeek().name();
        return joursTeletravail.contains(jourSemaine);
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public int getAnnee() { return annee; }
    public void setAnnee(int annee) { this.annee = annee; }

    public int getMois() { return mois; }
    public void setMois(int mois) { this.mois = mois; }

    public String getJoursTeletravail() { return joursTeletravail; }
    public void setJoursTeletravail(String joursTeletravail) { this.joursTeletravail = joursTeletravail; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }

    public boolean isEstActif() { return estActif; }
    public void setEstActif(boolean estActif) { this.estActif = estActif; }
}