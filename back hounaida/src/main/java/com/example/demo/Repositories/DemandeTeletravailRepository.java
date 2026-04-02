package com.example.demo.Repositories;

import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Enum.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DemandeTeletravailRepository extends JpaRepository<DemandeTeletravail, Long> {

    // Find by user ID
    List<DemandeTeletravail> findByUserId(Long userId);

    // Find by status
    List<DemandeTeletravail> findByStatut(StatutDemande statut);

    // Find by user ID and status
    List<DemandeTeletravail> findByUserIdAndStatut(Long userId, StatutDemande statut);

    // Find by motif containing (ignore case)
    List<DemandeTeletravail> findByMotifContainingIgnoreCase(String motif);

    // Find by adresse teletravail containing (ignore case)
    List<DemandeTeletravail> findByAdresseTeletravailContainingIgnoreCase(String adresse);

    // Find by user ID and date range
    @Query("SELECT dt FROM DemandeTeletravail dt WHERE dt.user.id = :userId " +
            "AND dt.dateDebut >= :start AND dt.dateFin <= :end")
    List<DemandeTeletravail> findByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    // Find pending demands for validation (dateDebut in future)
    @Query("SELECT dt FROM DemandeTeletravail dt WHERE dt.statut = 'EN_ATTENTE' AND dt.dateDebut > CURRENT_DATE")
    List<DemandeTeletravail> findPendingDemandsForValidation();

    // Count demandes by month and year
    @Query("SELECT COUNT(dt) FROM DemandeTeletravail dt " +
            "WHERE FUNCTION('MONTH', dt.dateDebut) = :month AND FUNCTION('YEAR', dt.dateDebut) = :year")
    long countByMonthAndYear(@Param("month") int month, @Param("year") int year);
}