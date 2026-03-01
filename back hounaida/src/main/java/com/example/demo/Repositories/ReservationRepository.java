package com.example.demo.Repositories;

import com.example.demo.Entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    
    List<Reservation> findBySalleId(Long salleId);
    
    List<Reservation> findByDemandeurId(Long demandeurId);
    
    List<Reservation> findByStatut(String statut);
    
    List<Reservation> findByDateDemande(java.time.LocalDate date);
}
