package com.example.demo.Entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "soldes_conge")
public class SoldeConge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "type_conge_id", nullable = false)
    private TypeConge typeConge;

    @Column(name = "jours_restants", nullable = false)
    private double joursRestants;

    @Column(name = "jours_consommes", nullable = false)
    private double joursConsommes = 0;

    @Column(name = "annee", nullable = false)
    private int annee;

    @Column(name = "derniere_mise_a_jour")
    private LocalDateTime derniereMiseAJour = LocalDateTime.now();

    // Constructeurs
    public SoldeConge() {}

    public SoldeConge(User user, TypeConge typeConge, double joursRestants, int annee) {
        this.user = user;
        this.typeConge = typeConge;
        this.joursRestants = joursRestants;
        this.annee = annee;
    }

    // Méthodes métier
    public void utiliserJour(double jours) {
        this.joursConsommes += jours;
        this.joursRestants -= jours;
        this.derniereMiseAJour = LocalDateTime.now();
    }

    public void reintegrerJour(double jours) {
        this.joursConsommes -= jours;
        this.joursRestants += jours;
        this.derniereMiseAJour = LocalDateTime.now();
    }

    public void reinitialiser(double nouveauxJours) {
        this.joursRestants = nouveauxJours;
        this.joursConsommes = 0;
        this.derniereMiseAJour = LocalDateTime.now();
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public TypeConge getTypeConge() { return typeConge; }
    public void setTypeConge(TypeConge typeConge) { this.typeConge = typeConge; }

    public double getJoursRestants() { return joursRestants; }
    public void setJoursRestants(double joursRestants) { this.joursRestants = joursRestants; }

    public double getJoursConsommes() { return joursConsommes; }
    public void setJoursConsommes(double joursConsommes) { this.joursConsommes = joursConsommes; }

    public int getAnnee() { return annee; }
    public void setAnnee(int annee) { this.annee = annee; }

    public LocalDateTime getDerniereMiseAJour() { return derniereMiseAJour; }
    public void setDerniereMiseAJour(LocalDateTime derniereMiseAJour) { this.derniereMiseAJour = derniereMiseAJour; }
}
