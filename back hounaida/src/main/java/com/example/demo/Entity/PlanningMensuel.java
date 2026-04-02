package com.example.demo.Entity;

import com.example.demo.Enum.TypeJour;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.YearMonth;

/**
 * Entité représentant le planning mensuel d'un employé
 */
@Entity
@Table(name = "planning_mensuel")
public class PlanningMensuel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "equipe", nullable = false)
    private String equipe;

    @Column(name = "annee", nullable = false)
    private Integer annee;

    @Column(name = "mois", nullable = false)
    private Integer mois;

    @Column(name = "jour", nullable = false)
    private Integer jour;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_jour", nullable = false)
    private TypeJour typeJour;

    @Column(name = "date_jour", nullable = false)
    private LocalDate dateJour;

    // Constructeur par défaut
    public PlanningMensuel() {}

    // Getters et Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getEquipe() {
        return equipe;
    }

    public void setEquipe(String equipe) {
        this.equipe = equipe;
    }

    public Integer getAnnee() {
        return annee;
    }

    public void setAnnee(Integer annee) {
        this.annee = annee;
    }

    public Integer getMois() {
        return mois;
    }

    public void setMois(Integer mois) {
        this.mois = mois;
    }

    public Integer getJour() {
        return jour;
    }

    public void setJour(Integer jour) {
        this.jour = jour;
    }

    public TypeJour getTypeJour() {
        return typeJour;
    }

    public void setTypeJour(TypeJour typeJour) {
        this.typeJour = typeJour;
    }

    public LocalDate getDateJour() {
        return dateJour;
    }

    public void setDateJour(LocalDate dateJour) {
        this.dateJour = dateJour;
    }
}
