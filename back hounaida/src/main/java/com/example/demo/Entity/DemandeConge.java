package com.example.demo.Entity;

import jakarta.persistence.*;
import java.time.temporal.ChronoUnit;
@Entity
@Table(name = "demandes_conge")
public class DemandeConge extends Demande {

    @ManyToOne
    @JoinColumn(name = "type_conge_id", nullable = false)
    private TypeConge typeConge;

    @Override
    public long calculerDuree() {
        return ChronoUnit.DAYS.between(this.getDateDebut(), this.getDateFin()) + 1;
    }

    // Getters et Setters
    public TypeConge getTypeConge() {
        return typeConge;
    }

    public void setTypeConge(TypeConge typeConge) {
        this.typeConge = typeConge;
    }
}
