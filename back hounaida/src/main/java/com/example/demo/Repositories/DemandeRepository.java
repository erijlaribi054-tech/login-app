package com.example.demo.Repositories;
import com.example.demo.Entity.Demande;
import com.example.demo.Enum.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DemandeRepository extends JpaRepository<Demande, Long> {

    // ========== EXISTING METHODS ==========

    List<Demande> findByUserId(Long userId);
    List<Demande> findByStatut(StatutDemande statut);
    List<Demande> findByUserIdAndStatut(Long userId, StatutDemande statut);
    List<Demande> findByDateDebutBetween(LocalDate start, LocalDate end);

    // ✅ AJOUTER CETTE MÉTHODE SI ELLE N'EXISTE PAS
    List<Demande> findByUserIdAndDateDebutBetween(Long userId, LocalDate start, LocalDate end);

    @Query("SELECT d FROM Demande d WHERE d.statut = 'EN_ATTENTE' ORDER BY d.dateCreation DESC")
    List<Demande> findAllPendingDemands();

    @Query("SELECT d FROM Demande d WHERE d.user.id = :userId AND " +
            "((d.dateDebut BETWEEN :start AND :end) OR (d.dateFin BETWEEN :start AND :end) " +
            "OR (:start BETWEEN d.dateDebut AND d.dateFin)) AND d.statut NOT IN ('REFUSEE', 'ANNULEE')")
    List<Demande> findOverlappingDemands(
            @Param("userId") Long userId,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    @Query("SELECT d FROM Demande d WHERE YEAR(d.dateDebut) = :year AND MONTH(d.dateDebut) = :month")
    List<Demande> findByYearAndMonth(@Param("year") int year, @Param("month") int month);

    @Query("SELECT d FROM Demande d WHERE d.statut = 'VALIDEE' AND d.dateFin >= CURRENT_DATE")
    List<Demande> findCurrentValidatedDemands();

    @Query("SELECT d FROM Demande d WHERE d.statut = 'VALIDEE' AND d.dateFin < CURRENT_DATE")
    List<Demande> findPastValidatedDemands();

    @Query("SELECT d FROM Demande d WHERE LOWER(d.commentaire) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Demande> searchByCommentaire(@Param("keyword") String keyword);

    @Query("SELECT d.statut, COUNT(d) FROM Demande d GROUP BY d.statut")
    List<Object[]> countByStatut();

    @Query("SELECT COUNT(d) FROM Demande d WHERE d.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(d) FROM Demande d WHERE d.user.id = :userId AND d.statut = :statut")
    long countByUserIdAndStatut(@Param("userId") Long userId, @Param("statut") StatutDemande statut);

    @Query("SELECT YEAR(d.dateDebut) as annee, MONTH(d.dateDebut) as mois, COUNT(d) as total " +
            "FROM Demande d GROUP BY YEAR(d.dateDebut), MONTH(d.dateDebut) ORDER BY annee DESC, mois DESC")
    List<Object[]> getMonthlyStatistics();

    @Query("SELECT d.user.id, COUNT(d) as total FROM Demande d GROUP BY d.user.id ORDER BY total DESC")
    List<Object[]> getTopUsersByDemandes();
}