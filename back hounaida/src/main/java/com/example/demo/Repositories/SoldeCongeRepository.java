package com.example.demo.Repositories;

import com.example.demo.Entity.SoldeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SoldeCongeRepository extends JpaRepository<SoldeConge, Long> {

    /** Trouver tous les soldes d'un utilisateur pour une année */
    List<SoldeConge> findByUserIdAndAnnee(Long userId, Integer annee);

    /** Trouver tous les soldes d'un utilisateur (tous ans) */
    List<SoldeConge> findByUserId(Long userId);

    /** Trouver le solde d'un utilisateur pour un type et une année */
    Optional<SoldeConge> findByUserIdAndTypeCongeIdAndAnnee(Long userId, Long typeCongeId, Integer annee);

    /** Trouver tous les soldes pour une année (utile pour le calcul mensuel global) */
    List<SoldeConge> findByAnnee(Integer annee);

    /** Trouver les soldes d'une équipe */
    @Query("SELECT s FROM SoldeConge s WHERE s.user.equipe = :equipe AND s.annee = :annee")
    List<SoldeConge> findByEquipeAndAnnee(@Param("equipe") String equipe, @Param("annee") Integer annee);
}
