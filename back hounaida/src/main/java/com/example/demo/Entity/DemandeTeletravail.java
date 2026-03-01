package com.example.demo.Entity;

import jakarta.persistence.*;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "demandes_teletravail")
public class DemandeTeletravail extends Demande {

    @Column(name = "motif")
    private String motif;

    @Column(name = "adresse_teletravail")
    private String adresseTeletravail;

    @Column(name = "materiel_utilise")
    private String materielUtilise;

    @Override
    public long calculerDuree() {
        return ChronoUnit.DAYS.between(this.getDateDebut(), this.getDateFin()) + 1;
    }

    // Getters et Setters
    public String getMotif() {
        return motif;
    }

    public void setMotif(String motif) {
        this.motif = motif;
    }

    public String getAdresseTeletravail() {
        return adresseTeletravail;
    }

    public void setAdresseTeletravail(String adresseTeletravail) {
        this.adresseTeletravail = adresseTeletravail;
    }

    public String getMaterielUtilise() {
        return materielUtilise;
    }

    public void setMaterielUtilise(String materielUtilise) {
        this.materielUtilise = materielUtilise;
    }
}