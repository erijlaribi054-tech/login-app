package com.example.demo.services;


import com.example.demo.Entity.Demande;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.Repositories.DemandeRepository;
import com.example.demo.Repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public abstract class DemandeService<T extends Demande> {

    @Autowired
    protected DemandeRepository demandeRepository;

    @Autowired
    protected UserRepository userRepository;

    @Autowired
    protected NotificationService notificationService;

    // ========== ABSTRACT METHODS ==========
    public abstract T createDemande(T demande, Long userId);
    public abstract T updateDemande(Long id, T demandeDetails);
    public abstract void validateDemande(Long id, String commentaire);
    public abstract void refuseDemande(Long id, String commentaire);

    // ========== COMMON METHODS ==========

    // Get by ID
    public Optional<Demande> getDemandeById(Long id) {
        return demandeRepository.findById(id);
    }

    // Get all
    public List<Demande> getAllDemandes() {
        return demandeRepository.findAll();
    }

    // Get by user
    @SuppressWarnings("unchecked")
    public List<T> getDemandesByUser(Long userId) {
        return (List<T>) demandeRepository.findByUserId(userId);
    }

    // Get by status
    @SuppressWarnings("unchecked")
    public List<T> getDemandesByStatus(StatutDemande statut) {
        return (List<T>) demandeRepository.findByStatut(statut);
    }

    // Get by user and status (returns Demande)
    public List<Demande> getDemandesByUserAndStatus(Long userId, StatutDemande statut) {
        return demandeRepository.findByUserIdAndStatut(userId, statut);
    }

    // Get pending
    @SuppressWarnings("unchecked")
    public List<T> getPendingDemandes() {
        return (List<T>) demandeRepository.findAllPendingDemands();
    }

    // Get by date range
    @SuppressWarnings("unchecked")
    public List<T> getDemandesByDateRange(LocalDate start, LocalDate end) {
        return (List<T>) demandeRepository.findByDateDebutBetween(start, end);
    }

    // ✅ AJOUTER CETTE MÉTHODE (manquante)
    public List<Demande> getDemandesByUserAndDateRange(Long userId, LocalDate start, LocalDate end) {
        return demandeRepository.findByUserIdAndDateDebutBetween(userId, start, end);
    }

    // Get by year and month
    @SuppressWarnings("unchecked")
    public List<T> getDemandesByYearAndMonth(int year, int month) {
        return (List<T>) demandeRepository.findByYearAndMonth(year, month);
    }

    // Get current validated demands
    public List<Demande> getCurrentValidatedDemands() {
        return demandeRepository.findCurrentValidatedDemands();
    }

    // Get past validated demands
    public List<Demande> getPastValidatedDemands() {
        return demandeRepository.findPastValidatedDemands();
    }

    // Search by commentaire
    public List<Demande> searchByCommentaire(String keyword) {
        return demandeRepository.searchByCommentaire(keyword);
    }

    // Cancel demande
    public void annulerDemande(Long id) {
        Demande demande = demandeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande not found with id: " + id));

        if (demande.getStatut() == StatutDemande.VALIDEE) {
            throw new RuntimeException("Cannot cancel a validated request");
        }

        demande.annuler();
        demandeRepository.save(demande);
        notificationService.sendDemandeCancelledNotification(demande);
    }

    // Delete demande
    public void deleteDemande(Long id) {
        Demande demande = demandeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande not found with id: " + id));

        if (demande.getStatut() == StatutDemande.VALIDEE) {
            throw new RuntimeException("Cannot delete a validated request");
        }

        demandeRepository.delete(demande);
    }

    // Check overlapping
    public boolean checkOverlappingDemandes(Long userId, LocalDate start, LocalDate end) {
        List<Demande> overlapping = demandeRepository.findOverlappingDemands(userId, start, end);
        return !overlapping.isEmpty();
    }

    // Count by status
    public List<Object[]> countDemandesByStatus() {
        return demandeRepository.countByStatut();
    }

    // Count by user
    public long countByUserId(Long userId) {
        return demandeRepository.countByUserId(userId);
    }

    // Count by user and status
    public long countByUserIdAndStatut(Long userId, StatutDemande statut) {
        return demandeRepository.countByUserIdAndStatut(userId, statut);
    }

    // Get monthly statistics
    public List<Object[]> getMonthlyStatistics() {
        return demandeRepository.getMonthlyStatistics();
    }

    // Get top users by demandes
    public List<Object[]> getTopUsersByDemandes() {
        return demandeRepository.getTopUsersByDemandes();
    }
}