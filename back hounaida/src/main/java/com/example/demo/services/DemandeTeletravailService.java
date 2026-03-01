package com.example.demo.services;
import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.Repositories.DemandeTeletravailRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class DemandeTeletravailService extends DemandeService<DemandeTeletravail> {

    @Autowired
    private DemandeTeletravailRepository demandeTeletravailRepository;

    // ========== MÉTHODES OVERRIDE OBLIGATOIRES ==========

    @Override
    public DemandeTeletravail createDemande(DemandeTeletravail demande, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check overlapping
        if (checkOverlappingDemandes(userId, demande.getDateDebut(), demande.getDateFin())) {
            throw new RuntimeException("Overlapping telework request detected");
        }

        demande.setUser(user);
        demande.setTypeDemande("TELETRAVAIL");
        demande.creer();

        DemandeTeletravail saved = demandeTeletravailRepository.save(demande);
        notificationService.sendNewDemandeNotification(saved);
        return saved;
    }

    @Override
    public DemandeTeletravail updateDemande(Long id, DemandeTeletravail demandeDetails) {
        DemandeTeletravail demande = demandeTeletravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Telework request not found"));

        if (demande.getStatut() != StatutDemande.En_ATTENTE) {
            throw new RuntimeException("Cannot modify a request that is not pending");
        }

        // Check overlapping
        if (checkOverlappingDemandes(demande.getUser().getId(),
                demandeDetails.getDateDebut(), demandeDetails.getDateFin())) {
            throw new RuntimeException("Overlapping telework request detected");
        }

        demande.setDateDebut(demandeDetails.getDateDebut());
        demande.setDateFin(demandeDetails.getDateFin());
        demande.setCommentaire(demandeDetails.getCommentaire());
        demande.setMotif(demandeDetails.getMotif());
        demande.setAdresseTeletravail(demandeDetails.getAdresseTeletravail());
        demande.setMaterielUtilise(demandeDetails.getMaterielUtilise());
        demande.modifier();

        return demandeTeletravailRepository.save(demande);
    }

    @Override
    public void validateDemande(Long id, String commentaire) {
        DemandeTeletravail demande = demandeTeletravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Telework request not found"));

        demande.setCommentaire(commentaire);
        demande.valider();
        demandeTeletravailRepository.save(demande);
        notificationService.sendDemandeValidatedNotification(demande);
    }

    @Override
    public void refuseDemande(Long id, String commentaire) {
        DemandeTeletravail demande = demandeTeletravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Telework request not found"));

        demande.setCommentaire(commentaire);
        demande.refuser();
        demandeTeletravailRepository.save(demande);
        notificationService.sendDemandeRefusedNotification(demande);
    }

    // ========== MÉTHODES SPÉCIFIQUES (sans @Override) ==========

    public List<DemandeTeletravail> findDemandesTeletravailByUser(Long userId) {
        return demandeTeletravailRepository.findByUserId(userId);
    }

    public List<DemandeTeletravail> findDemandesTeletravailByStatus(StatutDemande statut) {
        return demandeTeletravailRepository.findByStatut(statut);
    }

    public List<DemandeTeletravail> findDemandesTeletravailByUserAndStatus(Long userId, StatutDemande statut) {
        return demandeTeletravailRepository.findByUserIdAndStatut(userId, statut);
    }

    public List<DemandeTeletravail> searchByMotif(String motif) {
        return demandeTeletravailRepository.findByMotifContainingIgnoreCase(motif);
    }

    public List<DemandeTeletravail> searchByAdresse(String adresse) {
        return demandeTeletravailRepository.findByAdresseTeletravailContainingIgnoreCase(adresse);
    }

    public List<DemandeTeletravail> findDemandesTeletravailInDateRange(Long userId, LocalDate start, LocalDate end) {
        return demandeTeletravailRepository.findByUserIdAndDateRange(userId, start, end);
    }

    public List<DemandeTeletravail> findDemandesTeletravailPendingValidation() {
        return demandeTeletravailRepository.findPendingDemandsForValidation();
    }

    public long countDemandesTeletravailByMonthAndYear(int month, int year) {
        return demandeTeletravailRepository.countByMonthAndYear(month, year);
    }

    public List<DemandeTeletravail> getAllDemandesTeletravail() {
        return demandeTeletravailRepository.findAll();
    }

    public Optional<DemandeTeletravail> getDemandeTeletravailById(Long id) {
        return demandeTeletravailRepository.findById(id);
    }
}
