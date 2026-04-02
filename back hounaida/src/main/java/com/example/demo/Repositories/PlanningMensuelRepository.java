package com.example.demo.Repositories;

import com.example.demo.Entity.PlanningMensuel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Repository pour l'entité PlanningMensuel
 */
@Repository
public interface PlanningMensuelRepository extends JpaRepository<PlanningMensuel, Long> {

    /**
     * Trouver le planning d'un utilisateur pour un mois et une année spécifiques
     */
    List<PlanningMensuel> findByUserIdAndAnneeAndMois(Long userId, Integer annee, Integer mois);

    /**
     * Trouver le planning d'une équipe pour un mois et une année spécifiques
     */
    List<PlanningMensuel> findByEquipeAndAnneeAndMois(String equipe, Integer annee, Integer mois);

    /**
     * Trouver le planning d'une équipe pour une date spécifique
     */
    List<PlanningMensuel> findByEquipeAndDateJour(String equipe, LocalDate dateJour);

    /**
     * Trouver le planning d'un utilisateur pour une date spécifique
     */
    List<PlanningMensuel> findByUserIdAndDateJour(Long userId, LocalDate dateJour);

    /**
     * Vérifier si un planning existe déjà pour un utilisateur et un mois
     */
    boolean existsByUserIdAndAnneeAndMois(Long userId, Integer annee, Integer mois);

    /**
     * Supprimer le planning d'un utilisateur pour un mois
     */
    void deleteByUserIdAndAnneeAndMois(Long userId, Integer annee, Integer mois);

    /**
     * Trouver tous les plannings pour un mois et une année
     */
    List<PlanningMensuel> findByAnneeAndMois(Integer annee, Integer mois);
}
