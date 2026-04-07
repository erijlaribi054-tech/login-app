package com.example.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

/**
 * Entité représentant le solde de congé d'un employé pour un type de congé et une année donnés.
 * Le système calcule automatiquement l'acquisition mensuelle (cron job).
 */
@Entity
@Table(name = "soldes_conge",
    uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "type_conge_id", "annee"}))
public class SoldeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "type_conge_id", nullable = false)
    private TypeConge typeConge;

    /** Année concernée (ex: 2025) */
    @Column(name = "annee", nullable = false)
    private Integer annee;

    /** Nombre total de jours acquis pour l'année */
    @Column(name = "solde_acquis", nullable = false)
    private Double soldeAcquis = 0.0;

    /** Nombre de jours déjà utilisés (demandes validées) */
    @Column(name = "solde_utilise", nullable = false)
    private Double soldeUtilise = 0.0;

    /** Solde restant = soldeAcquis - soldeUtilise */
    public Double getSoldeRestant() {
        return Math.max(0.0, soldeAcquis - soldeUtilise);
    }

    // ---- Constructeurs ----
    public SoldeConge() {}

    public SoldeConge(User user, TypeConge typeConge, Integer annee) {
        this.user = user;
        this.typeConge = typeConge;
        this.annee = annee;
        this.soldeAcquis = 0.0;
        this.soldeUtilise = 0.0;
    }

    // ---- Getters & Setters ----
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public TypeConge getTypeConge() { return typeConge; }
    public void setTypeConge(TypeConge typeConge) { this.typeConge = typeConge; }

    public Integer getAnnee() { return annee; }
    public void setAnnee(Integer annee) { this.annee = annee; }

    public Double getSoldeAcquis() { return soldeAcquis; }
    public void setSoldeAcquis(Double soldeAcquis) { this.soldeAcquis = soldeAcquis; }

    public Double getSoldeUtilise() { return soldeUtilise; }
    public void setSoldeUtilise(Double soldeUtilise) { this.soldeUtilise = soldeUtilise; }
}
