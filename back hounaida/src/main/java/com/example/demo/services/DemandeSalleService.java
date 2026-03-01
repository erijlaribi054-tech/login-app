package com.example.demo.services;

import com.example.demo.Entity.DemandeSalle;
import com.example.demo.Entity.Notification;
import com.example.demo.Entity.Salle;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.DemandeSalleRepository;
import com.example.demo.Repositories.NotificationRepository;
import com.example.demo.Repositories.SalleRepository;
import com.example.demo.Repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class DemandeSalleService {

    private final DemandeSalleRepository demandeSalleRepository;
    private final SalleRepository salleRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public List<DemandeSalle> getAllDemandes() {
        return demandeSalleRepository.findAll();
    }

    public List<DemandeSalle> getDemandesByDemandeur(Long demandeurId) {
        return demandeSalleRepository.findByDemandeurId(demandeurId);
    }

    public Optional<DemandeSalle> getDemandeById(Long id) {
        return demandeSalleRepository.findById(id);
    }

    public DemandeSalle createDemande(DemandeSalle demande) {
        // Validate the salle exists
        Optional<Salle> salle = salleRepository.findById(demande.getSalleId());
        if (salle.isEmpty()) {
            throw new RuntimeException("Salle non trouvée");
        }
        
        demande.setSalleNom(salle.get().getNom());
        
        // Check for conflicts
        List<DemandeSalle> conflicts = demandeSalleRepository.findConflictingReservations(
                demande.getSalleId(),
                demande.getDateDemande(),
                demande.getHeureDebut().toString(),
                demande.getHeureFin().toString()
        );
        
        if (!conflicts.isEmpty()) {
            throw new RuntimeException("La salle est déjà réservée pour ce créneau horaire");
        }
        
        // Set default status
        demande.setStatut("EN_ATTENTE");
        
        DemandeSalle savedDemande = demandeSalleRepository.save(demande);
        
        // Send notifications to admin and chefs
        sendReservationNotifications(savedDemande, salle.get());
        
        return savedDemande;
    }

    private void sendReservationNotifications(DemandeSalle demande, Salle salle) {
        // Get all admins and chefs
        List<User> adminsAndChefs = userRepository.findAll().stream()
                .filter(u -> {
                    String role = u.getRole() != null ? u.getRole().getNom() : "";
                    return "ADMIN".equals(role) || "CHEF_DE_PROJET".equals(role);
                })
                .toList();

        String message = String.format(
                "Nouvelle réservation de salle: %s le %s de %s à %s par %s - Motif: %s",
                salle.getNom(),
                demande.getDateDemande().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")),
                demande.getHeureDebut(),
                demande.getHeureFin(),
                demande.getDemandeurNom(),
                demande.getMotif() != null ? demande.getMotif() : "Non spécifié"
        );

        // Create notifications for admins and chefs
        for (User user : adminsAndChefs) {
            Notification notification = new Notification();
            notification.setMessage(message);
            notification.setType("RESERVATION_SALLE");
            notification.setLu(false);
            notification.setUser(user);
            notificationRepository.save(notification);
        }

        // Also notify the requester if they're not admin/chef
        Optional<User> requester = userRepository.findById(demande.getDemandeurId());
        if (requester.isPresent()) {
            String requesterRole = requester.get().getRole() != null ? requester.get().getRole().getNom() : "";
            if (!"ADMIN".equals(requesterRole) && !"CHEF_DE_PROJET".equals(requesterRole)) {
                Notification notif = new Notification();
                notif.setMessage("Votre demande de réservation de salle " + salle.getNom() + " a été enregistrée et est en attente de validation.");
                notif.setType("RESERVATION_SALLE");
                notif.setLu(false);
                notif.setUser(requester.get());
                notificationRepository.save(notif);
            }
        }
    }

    public DemandeSalle updateDemande(Long id, DemandeSalle demandeDetails) {
        DemandeSalle demande = demandeSalleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));

        demande.setDateDemande(demandeDetails.getDateDemande());
        demande.setHeureDebut(demandeDetails.getHeureDebut());
        demande.setHeureFin(demandeDetails.getHeureFin());
        demande.setMotif(demandeDetails.getMotif());

        return demandeSalleRepository.save(demande);
    }

    public void deleteDemande(Long id) {
        demandeSalleRepository.deleteById(id);
    }

    public DemandeSalle approuverDemande(Long id) {
        DemandeSalle demande = demandeSalleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        
        demande.setStatut("VALIDEE");
        DemandeSalle saved = demandeSalleRepository.save(demande);
        
        // Send approval notification to requester
        sendStatusNotification(demande, "approuvée");
        
        return saved;
    }

    public DemandeSalle rejeterDemande(Long id) {
        DemandeSalle demande = demandeSalleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande non trouvée"));
        
        demande.setStatut("REJETEE");
        DemandeSalle saved = demandeSalleRepository.save(demande);
        
        // Send rejection notification to requester
        sendStatusNotification(demande, "rejetée");
        
        return saved;
    }

    private void sendStatusNotification(DemandeSalle demande, String status) {
        Optional<User> requester = userRepository.findById(demande.getDemandeurId());
        if (requester.isPresent()) {
            String message = String.format(
                    "Votre demande de réservation de salle %s pour le %s a été %s.",
                    demande.getSalleNom(),
                    demande.getDateDemande().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")),
                    status
            );
            
            Notification notification = new Notification();
            notification.setMessage(message);
            notification.setType("RESERVATION_SALLE_STATUS");
            notification.setLu(false);
            notification.setUser(requester.get());
            notificationRepository.save(notification);
        }
    }

    public List<DemandeSalle> getDemandesEnAttente() {
        return demandeSalleRepository.findByStatut("EN_ATTENTE");
    }

    public List<DemandeSalle> getReservationsByDate(LocalDate date) {
        return demandeSalleRepository.findByDate(date);
    }

    public List<DemandeSalle> getReservationsBySalleAndDate(Long salleId, LocalDate date) {
        return demandeSalleRepository.findBySalleAndDate(salleId, date);
    }

    // Get room availability status
    public boolean isSalleOccupee(Long salleId, LocalDate date, LocalTime heureDebut, LocalTime heureFin) {
        List<DemandeSalle> reservations = demandeSalleRepository.findBySalleAndDate(salleId, date);
        
        for (DemandeSalle res : reservations) {
            if (!"VALIDEE".equals(res.getStatut())) {
                continue;
            }
            
            // Check if times overlap
            if (!(res.getHeureFin().isBefore(heureDebut) || res.getHeureDebut().isAfter(heureFin))) {
                return true;
            }
        }
        return false;
    }

    // Get all reservations for a specific date
    public List<DemandeSalle> getOccupiedSlots(Long salleId, LocalDate date) {
        return demandeSalleRepository.findBySalleAndDate(salleId, date).stream()
                .filter(d -> "VALIDEE".equals(d.getStatut()))
                .collect(java.util.stream.Collectors.toList());
    }
}
