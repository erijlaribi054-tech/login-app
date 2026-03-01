package com.example.demo.Repositories;

import com.example.demo.Entity.TypeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TypeCongeRepository extends JpaRepository<TypeConge, Long> {

    // ========== BASIC FIND METHODS ==========

    Optional<TypeConge> findByCode(String code);
    Optional<TypeConge> findByLibelle(String libelle);

    // ========== DURATION BASED QUERIES ==========

    // Déjà existantes
    List<TypeConge> findByDureeMaxGreaterThan(int duree);
    List<TypeConge> findByDureeMaxBetween(int min, int max);

    // ✅ AJOUTER CES MÉTHODES (manquantes)
    List<TypeConge> findByDureeMaxGreaterThanEqual(int duree);
    List<TypeConge> findByDureeMaxLessThanEqual(int duree);
    List<TypeConge> findByDureeMaxLessThan(int duree);

    // ========== ACTIVE STATUS QUERIES ==========

    @Query("SELECT tc FROM TypeConge tc WHERE tc.actif = true")
    List<TypeConge> findAllActive();

    @Query("SELECT tc FROM TypeConge tc WHERE tc.actif = false")
    List<TypeConge> findAllInactive();

    // ========== SEARCH METHODS ==========

    @Query("SELECT tc FROM TypeConge tc WHERE tc.code LIKE %:keyword% OR tc.libelle LIKE %:keyword%")
    List<TypeConge> searchByKeyword(@Param("keyword") String keyword);

    List<TypeConge> findByCodeContainingIgnoreCase(String code);
    List<TypeConge> findByLibelleContainingIgnoreCase(String libelle);

    // ========== AVAILABILITY METHODS ==========

    @Query("SELECT tc FROM TypeConge tc WHERE tc.actif = true")
    List<TypeConge> findAvailableTypes();

    // ========== STATISTICS METHODS ==========

    @Query("SELECT tc, COUNT(dc) FROM TypeConge tc LEFT JOIN tc.demandesConge dc GROUP BY tc.id")
    List<Object[]> findMostUsedLeaveTypes();

    // ========== EXISTENCE CHECKS ==========

    boolean existsByCode(String code);
    boolean existsByLibelle(String libelle);

    @Query("SELECT CASE WHEN COUNT(tc) > 0 THEN true ELSE false END FROM TypeConge tc " +
            "WHERE tc.code = :code AND tc.id != :id")
    boolean existsByCodeAndIdNot(@Param("code") String code, @Param("id") Long id);

    @Query("SELECT CASE WHEN COUNT(tc) > 0 THEN true ELSE false END FROM TypeConge tc " +
            "WHERE tc.libelle = :libelle AND tc.id != :id")
    boolean existsByLibelleAndIdNot(@Param("libelle") String libelle, @Param("id") Long id);

    // ========== COUNT METHODS ==========

    long countByActif(boolean actif);
}