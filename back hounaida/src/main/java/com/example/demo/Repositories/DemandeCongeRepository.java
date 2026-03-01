package com.example.demo.Repositories;

import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.TypeConge;
import com.example.demo.Enum.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DemandeCongeRepository extends JpaRepository<DemandeConge, Long> {

    // Find by user ID
    List<DemandeConge> findByUserId(Long userId);

    // ✅ AJOUTER CETTE MÉTHODE
    List<DemandeConge> findByStatut(StatutDemande statut);

    // Find by user ID and statut
    List<DemandeConge> findByUserIdAndStatut(Long userId, StatutDemande statut);

    // Find by type conge
    List<DemandeConge> findByTypeConge(TypeConge typeConge);

    // Find by type conge ID
    List<DemandeConge> findByTypeCongeId(Long typeCongeId);

    // Find by type conge and statut
    List<DemandeConge> findByTypeCongeAndStatut(TypeConge typeConge, StatutDemande statut);

    // Find by user ID and date range
    @Query("SELECT dc FROM DemandeConge dc WHERE dc.user.id = :userId " +
            "AND dc.dateDebut >= :start AND dc.dateFin <= :end")
    List<DemandeConge> findByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    // Calculate total days by user and year
    @Query("SELECT SUM(dc.calculerDuree()) FROM DemandeConge dc " +
            "WHERE dc.user.id = :userId AND YEAR(dc.dateDebut) = :year AND dc.statut = 'VALIDEE'")
    Long calculateTotalDaysByUserAndYear(@Param("userId") Long userId, @Param("year") int year);

    // Find by month and year
    @Query("SELECT dc FROM DemandeConge dc WHERE MONTH(dc.dateDebut) = :month AND YEAR(dc.dateDebut) = :year")
    List<DemandeConge> findByMonthAndYear(@Param("month") int month, @Param("year") int year);

    // Find pending demands for validation
    @Query("SELECT dc FROM DemandeConge dc WHERE dc.statut = 'EN_ATTENTE' AND dc.dateDebut > CURRENT_DATE")
    List<DemandeConge> findPendingDemandsForValidation();

    // Get statistics by type conge
    @Query("SELECT tc.libelle, COUNT(dc), SUM(dc.calculerDuree()) FROM DemandeConge dc " +
            "JOIN dc.typeConge tc GROUP BY tc.id")
    List<Object[]> getStatisticsByTypeConge();
}
