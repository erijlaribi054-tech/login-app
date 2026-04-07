package com.example.demo.Entity;

import jakarta.persistence.*;

/**
 * Poste de travail physique (bureau) dans une salle.
 */
@Entity
@Table(name = "postes_travail")
public class PosteTravail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nom", nullable = false)
    private String nom;

    @Column(name = "numero", nullable = false, unique = true)
    private String numero;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "salle_id")
    private Salle salle;

    @Column(name = "disponible", nullable = false)
    private Boolean disponible = true;

    @Column(name = "description")
    private String description;

    // ---- Getters & Setters ----
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public Salle getSalle() { return salle; }
    public void setSalle(Salle salle) { this.salle = salle; }

    public Boolean getDisponible() { return disponible; }
    public void setDisponible(Boolean disponible) { this.disponible = disponible; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
