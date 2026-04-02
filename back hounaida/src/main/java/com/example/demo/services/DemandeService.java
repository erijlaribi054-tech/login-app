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

    // ========== MÉTHODES ABSTRAITES ==========

    public abstract T createDemande(T demande, Long userId);
    public abstract T updateDemande(Long id, T demandeDetails);
    public abstract void validateDemande(Long id, String commentaire);
    public abstract void refuseDemande(Long id, String commentaire);

    // ========== MÉTHODES COMMUNES ==========

    // Get by ID
    public Optional<T> getDemandeById(Long id) {
        return (Optional<T>) demandeRepository.findById(id);
    }

    // Get all demandes
    public List<T> getAllDemandes() {
        return (List<T>) demandeRepository.findAll();
    }

    // Get demandes by user
    public List<T> getDemandesByUser(Long userId) {
        return (List<T>) demandeRepository.findByUserId(userId);
    }

    // Get demandes by status
    public List<T> getDemandesByStatus(StatutDemande statut) {
        return (List<T>) demandeRepository.findByStatut(statut);
    }

    // Get demandes by user and status
    public List<T> getDemandesByUserAndStatus(Long userId, StatutDemande statut) {
        return (List<T>) demandeRepository.findByUserIdAndStatut(userId, statut);
    }

    // Get pending demandes
    public List<T> getPendingDemandes() {
        return (List<T>) demandeRepository.findAllPendingDemands();
    }

    // Get demandes by date range
    public List<T> getDemandesByDateRange(LocalDate start, LocalDate end) {
        return (List<T>) demandeRepository.findByDateDebutBetween(start, end);
    }

    // Get demandes by user and date range
    public List<T> getDemandesByUserAndDateRange(Long userId, LocalDate start, LocalDate end) {
        return (List<T>) demandeRepository.findByUserIdAndDateDebutBetween(userId, start, end);
    }

    // Cancel demande
    public void annulerDemande(Long id) {
        T demande = (T) demandeRepository.findById(id)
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
        T demande = (T) demandeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande not found with id: " + id));

        if (demande.getStatut() == StatutDemande.VALIDEE) {
            throw new RuntimeException("Cannot delete a validated request");
        }

        demandeRepository.delete(demande);
    }

    // Check overlapping demandes
    public boolean checkOverlappingDemandes(Long userId, LocalDate start, LocalDate end) {
        List<T> overlapping = (List<T>) demandeRepository.findOverlappingDemands(userId, start, end);
        return !overlapping.isEmpty();
    }

    // Count demandes by status
    public List<Object[]> countDemandesByStatus() {
        return demandeRepository.countByStatut();
    }

    // Count demandes by user
    public long countByUserId(Long userId) {
        return demandeRepository.countByUserId(userId);
    }

    // Count demandes by user and status
    public long countByUserIdAndStatut(Long userId, StatutDemande statut) {
        return demandeRepository.countByUserIdAndStatut(userId, statut);
    }

    // Monthly statistics
    public List<Object[]> getMonthlyStatistics() {
        return demandeRepository.getMonthlyStatistics();
    }

    // Top users by demandes
    public List<Object[]> getTopUsersByDemandes() {
        return demandeRepository.getTopUsersByDemandes();
    }
}