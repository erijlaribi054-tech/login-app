package com.example.demo.Repositories;

import com.example.demo.Entity.DemandeSalle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DemandeSalleRepository extends JpaRepository<DemandeSalle, Long> {

    List<DemandeSalle> findByDemandeurId(Long demandeurId);

    List<DemandeSalle> findByStatut(String statut);

    @Query("SELECT d FROM DemandeSalle d WHERE d.salleId = :salleId AND d.dateDemande = :dateDemande AND d.statut = 'VALIDEE' AND " +
           "((d.heureDebut <= :heureDebut AND d.heureFin > :heureDebut) OR " +
           "(d.heureDebut < :heureFin AND d.heureFin >= :heureFin) OR " +
           "(d.heureDebut >= :heureDebut AND d.heureFin <= :heureFin))")
    List<DemandeSalle> findConflictingReservations(
            @Param("salleId") Long salleId,
            @Param("dateDemande") LocalDate dateDemande,
            @Param("heureDebut") String heureDebut,
            @Param("heureFin") String heureFin
    );

    @Query("SELECT d FROM DemandeSalle d WHERE d.salleId = :salleId AND d.dateDemande = :dateDemande AND d.statut = 'VALIDEE'")
    List<DemandeSalle> findBySalleAndDate(
            @Param("salleId") Long salleId,
            @Param("dateDemande") LocalDate dateDemande
    );

    @Query("SELECT d FROM DemandeSalle d WHERE d.dateDemande = :dateDemande AND d.statut = 'VALIDEE'")
    List<DemandeSalle> findByDate(@Param("dateDemande") LocalDate dateDemande);
}
