package com.example.demo.services;

import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.TypeConge;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.Repositories.DemandeCongeRepository;
import com.example.demo.Repositories.TypeCongeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class DemandeCongeService extends DemandeService<DemandeConge> {

    @Autowired
    private DemandeCongeRepository demandeCongeRepository;

    @Autowired
    private TypeCongeRepository typeCongeRepository;

    @Autowired
    private SoldeCongeService soldeCongeService;

    @Override
    public DemandeConge createDemande(DemandeConge demande, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (demande.getDateDebut() == null || demande.getDateFin() == null) {
            throw new RuntimeException("Les dates de debut et de fin sont obligatoires");
        }

        if (demande.getDateFin().isBefore(demande.getDateDebut())) {
            throw new RuntimeException("La date de fin doit etre superieure ou egale a la date de debut");
        }

        Long typeCongeId = null;
        if (demande.getTypeConge() != null) {
            typeCongeId = demande.getTypeConge().getId();
        }
        if (typeCongeId == null) {
            throw new RuntimeException("Type de conge non specifie");
        }

        TypeConge typeConge = typeCongeRepository.findById(typeCongeId)
                .orElseThrow(() -> new RuntimeException("Type de conge non trouve"));

        long requestedDays = demande.calculerDuree();
        if (requestedDays > typeConge.getDureeMax()) {
            throw new RuntimeException("Requested days exceed maximum allowed");
        }

        if (hasOverlappingLeaveRequest(userId, demande.getDateDebut(), demande.getDateFin(), null)) {
            throw new RuntimeException("Demande de congé chevauchante détectée");
        }

        // Vérification du solde
        double soldeRestant = soldeCongeService.getSoldeRestant(userId, typeCongeId);
        if (requestedDays > soldeRestant) {
            throw new RuntimeException("Solde insuffisant (" + soldeRestant + " jours restants) pour cette demande de " + requestedDays + " jours.");
        }

        demande.setUser(user);
        demande.setTypeConge(typeConge);
        demande.setTypeDemande("CONGE");
        demande.creer();

        DemandeConge saved = demandeCongeRepository.save(demande);
        notificationService.sendNewDemandeNotification(saved);
        return saved;
    }

    @Override
    public DemandeConge updateDemande(Long id, DemandeConge demandeDetails) {
        DemandeConge demande = demandeCongeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        if (demande.getStatut() != StatutDemande.En_ATTENTE) {
            throw new RuntimeException("Cannot modify a request that is not pending");
        }

        if (demandeDetails.getDateDebut() == null || demandeDetails.getDateFin() == null) {
            throw new RuntimeException("Les dates de debut et de fin sont obligatoires");
        }

        if (demandeDetails.getDateFin().isBefore(demandeDetails.getDateDebut())) {
            throw new RuntimeException("La date de fin doit etre superieure ou egale a la date de debut");
        }

        if (hasOverlappingLeaveRequest(
                demande.getUser().getId(),
                demandeDetails.getDateDebut(),
                demandeDetails.getDateFin(),
                demande.getId())) {
            throw new RuntimeException("Demande de congé chevauchante détectée");
        }

        demande.setDateDebut(demandeDetails.getDateDebut());
        demande.setDateFin(demandeDetails.getDateFin());
        demande.setCommentaire(demandeDetails.getCommentaire());

        if (demandeDetails.getTypeConge() != null && demandeDetails.getTypeConge().getId() != null) {
            TypeConge typeConge = typeCongeRepository.findById(demandeDetails.getTypeConge().getId())
                    .orElseThrow(() -> new RuntimeException("Type de conge non trouve"));
            demande.setTypeConge(typeConge);
        }

        demande.modifier();

        return demandeCongeRepository.save(demande);
    }

    @Override
    public void validateDemande(Long id, String commentaire) {
        DemandeConge demande = demandeCongeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        demande.setCommentaire(commentaire);
        demande.valider();
        
        // Déduction du solde
        soldeCongeService.deduireSolde(
            demande.getUser().getId(), 
            demande.getTypeConge().getId(), 
            demande.calculerDuree()
        );

        demandeCongeRepository.save(demande);
        notificationService.sendDemandeValidatedNotification(demande);
    }

    @Override
    public void refuseDemande(Long id, String commentaire) {
        DemandeConge demande = demandeCongeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));

        demande.setCommentaire(commentaire);
        demande.refuser();
        demandeCongeRepository.save(demande);
        notificationService.sendDemandeRefusedNotification(demande);
    }

    public List<DemandeConge> findDemandesCongeByUser(Long userId) {
        return demandeCongeRepository.findByUserId(userId);
    }

    public List<DemandeConge> findDemandesCongeByStatus(StatutDemande statut) {
        return demandeCongeRepository.findByStatut(statut);
    }

    public List<DemandeConge> findDemandesCongeByUserAndStatus(Long userId, StatutDemande statut) {
        return demandeCongeRepository.findByUserIdAndStatut(userId, statut);
    }

    public List<DemandeConge> findDemandesCongeByType(Long typeId) {
        return demandeCongeRepository.findByTypeCongeId(typeId);
    }

    public List<DemandeConge> findDemandesCongeInDateRange(Long userId, LocalDate start, LocalDate end) {
        return demandeCongeRepository.findByUserIdAndDateRange(userId, start, end);
    }

    public Long calculateTotalDaysByUserAndYear(Long userId, int year) {
        return demandeCongeRepository.calculateTotalDaysByUserAndYear(userId, year);
    }

    public List<DemandeConge> findDemandesCongeByMonthAndYear(int month, int year) {
        return demandeCongeRepository.findByMonthAndYear(month, year);
    }

    public List<DemandeConge> findDemandesCongePendingValidation() {
        return demandeCongeRepository.findPendingDemandsForValidation();
    }

    public List<Object[]> getStatisticsByTypeConge() {
        return demandeCongeRepository.getStatisticsByTypeConge();
    }

    public List<DemandeConge> getDemandesByYearAndMonth(int year, int month) {
        return demandeCongeRepository.findByMonthAndYear(month, year);
    }

    public List<DemandeConge> getCurrentValidatedDemands() {
        LocalDate today = LocalDate.now();
        return demandeCongeRepository.findByStatut(StatutDemande.VALIDEE).stream()
                .filter(d -> d.getDateFin() != null && !d.getDateFin().isBefore(today))
                .collect(Collectors.toList());
    }

    public List<DemandeConge> getPastValidatedDemands() {
        LocalDate today = LocalDate.now();
        return demandeCongeRepository.findByStatut(StatutDemande.VALIDEE).stream()
                .filter(d -> d.getDateFin() != null && d.getDateFin().isBefore(today))
                .collect(Collectors.toList());
    }

    public List<DemandeConge> searchByCommentaire(String keyword) {
        String normalized = keyword == null ? "" : keyword.toLowerCase();
        return demandeCongeRepository.findAll().stream()
                .filter(d -> d.getCommentaire() != null && d.getCommentaire().toLowerCase().contains(normalized))
                .collect(Collectors.toList());
    }

    public List<DemandeConge> getAllDemandesConge() {
        return demandeCongeRepository.findAll();
    }

    public Optional<DemandeConge> getDemandeCongeById(Long id) {
        return demandeCongeRepository.findById(id);
    }

    @Override
    public List<Object[]> countDemandesByStatus() {
        Map<StatutDemande, Long> counts = demandeCongeRepository.findAll().stream()
                .collect(Collectors.groupingBy(DemandeConge::getStatut, Collectors.counting()));
        return counts.entrySet().stream()
                .map(e -> new Object[]{e.getKey(), e.getValue()})
                .collect(Collectors.toList());
    }

    @Override
    public long countByUserId(Long userId) {
        return demandeCongeRepository.findByUserId(userId).size();
    }

    private boolean hasOverlappingLeaveRequest(Long userId, LocalDate start, LocalDate end, Long excludedDemandeId) {
        return demandeCongeRepository.findByUserId(userId).stream()
                .filter(d -> excludedDemandeId == null || !excludedDemandeId.equals(d.getId()))
                .filter(d -> d.getDateDebut() != null && d.getDateFin() != null)
                .filter(d -> d.getStatut() != StatutDemande.REFUSEE && d.getStatut() != StatutDemande.ANNULEE)
                .anyMatch(existing -> !(existing.getDateFin().isBefore(start) || existing.getDateDebut().isAfter(end)));
    }
}
