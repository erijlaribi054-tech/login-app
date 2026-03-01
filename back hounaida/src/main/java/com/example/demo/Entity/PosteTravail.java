package com.example.demo.Entity;

import jakarta.persistence.*;

@Entity
@Table(name = "postes_travail")
public class PosteTravail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_poste", nullable = false, unique = true)
    private String numeroPoste;

    @Column(name = "batiment")
    private String batiment;

    @Column(name = "etage")
    private int etage;

    @Column(name = "est_reserve")
    private boolean estReserve = false;

    @Column(name = "est_disponible")
    private boolean estDisponible = true;

    @Column(name = "type_poste")
    private String typePoste; // STANDARD, ERGONOMIQUE, EXECUTIF

    // Constructeurs
    public PosteTravail() {}

    public PosteTravail(String numeroPoste, String batiment, int etage) {
        this.numeroPoste = numeroPoste;
        this.batiment = batiment;
        this.etage = etage;
        this.estDisponible = true;
    }

    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumeroPoste() { return numeroPoste; }
    public void setNumeroPoste(String numeroPoste) { this.numeroPoste = numeroPoste; }

    public String getBatiment() { return batiment; }
    public void setBatiment(String batiment) { this.batiment = batiment; }

    public int getEtage() { return etage; }
    public void setEtage(int etage) { this.etage = etage; }

    public boolean isEstReserve() { return estReserve; }
    public void setEstReserve(boolean estReserve) { this.estReserve = estReserve; }

    public boolean isEstDisponible() { return estDisponible; }
    public void setEstDisponible(boolean estDisponible) { this.estDisponible = estDisponible; }

    public String getTypePoste() { return typePoste; }
    public void setTypePoste(String typePoste) { this.typePoste = typePoste; }
}