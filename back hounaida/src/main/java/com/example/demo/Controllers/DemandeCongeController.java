package com.example.demo.Controllers;

import com.example.demo.Controllers.dto.CreateDemandeCongeRequest;
import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.TypeConge;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.services.DemandeCongeService;
import com.example.demo.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/demandes-conge")
@CrossOrigin(origins = "*")
public class DemandeCongeController {

    @Autowired
    private DemandeCongeService demandeCongeService;

    @Autowired
    private UserService userService;

    // ==================== GET METHODS ====================

    // Get all leave requests
    @GetMapping
    public ResponseEntity<List<DemandeConge>> getAllDemandes() {
        List<DemandeConge> demandes = demandeCongeService.getAllDemandesConge();
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get leave request by ID
    @GetMapping("/{id}")
    public ResponseEntity<DemandeConge> getDemandeById(@PathVariable Long id) {
        Optional<DemandeConge> demande = demandeCongeService.getDemandeCongeById(id);
        return demande.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get leave requests by user (using specific service method)
    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<List<DemandeConge>> getDemandesByUser(@PathVariable Long userId) {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeByUser(userId);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get leave requests by status (using specific service method)
    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<DemandeConge>> getDemandesByStatus(@PathVariable StatutDemande statut) {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeByStatus(statut);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get leave requests by user and status
    @GetMapping("/utilisateur/{userId}/statut/{statut}")
    public ResponseEntity<List<DemandeConge>> getDemandesByUserAndStatus(
            @PathVariable Long userId,
            @PathVariable StatutDemande statut) {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeByUserAndStatus(userId, statut);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get pending leave requests (from parent service with conversion)
    @GetMapping("/pending")
    public ResponseEntity<List<DemandeConge>> getPendingDemandes() {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeByStatus(StatutDemande.En_ATTENTE);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // NEW: Get pending leave requests by chef's team
    @GetMapping("/chef/{chefId}/pending")
    public ResponseEntity<List<DemandeConge>> getPendingDemandesByChef(@PathVariable Long chefId) {
        Optional<User> chefOpt = userService.getUserById(chefId);
        if (!chefOpt.isPresent()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        
        User chef = chefOpt.get();
        List<User> teamMembers;
        String equipeName = chef.getEquipe();
        
        if (equipeName == null || equipeName.isBlank()) {
            // If no equipe, get all employees
            teamMembers = userService.getAllUsers().stream()
                .filter(u -> u.getRole() == null || 
                            u.getRole().getNom() == null ||
                            u.getRole().getNom().equals("EMPLOYE"))
                .collect(Collectors.toList());
        } else {
            teamMembers = userService.getUsersByEquipe(equipeName);
        }
        
        Set<Long> teamMemberIds = new HashSet<>();
        for (User member : teamMembers) {
            teamMemberIds.add(member.getId());
        }
        
        List<DemandeConge> allPending = demandeCongeService.findDemandesCongeByStatus(StatutDemande.En_ATTENTE);
        List<DemandeConge> teamPending = allPending.stream()
            .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
            .collect(Collectors.toList());
        
        return new ResponseEntity<>(teamPending, HttpStatus.OK);
    }

    // Get leave requests by date range (from parent service with conversion)
    @GetMapping("/date-range")
    public ResponseEntity<List<DemandeConge>> getDemandesByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        List<DemandeConge> demandes = demandeCongeService.getAllDemandesConge().stream()
                .filter(d -> d.getDateDebut() != null && d.getDateDebut().compareTo(start) >= 0)
                .filter(d -> d.getDateDebut() != null && d.getDateDebut().compareTo(end) <= 0)
                .collect(Collectors.toList());
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get user leave requests in date range (specific method)
    @GetMapping("/utilisateur/{userId}/date-range")
    public ResponseEntity<List<DemandeConge>> getUserDemandesInDateRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeInDateRange(userId, start, end);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get leave requests by type
    @GetMapping("/type/{typeId}")
    public ResponseEntity<List<DemandeConge>> getDemandesByType(@PathVariable Long typeId) {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeByType(typeId);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get leave requests by month and year
    @GetMapping("/month/{month}/year/{year}")
    public ResponseEntity<List<DemandeConge>> getDemandesByMonthAndYear(
            @PathVariable int month,
            @PathVariable int year) {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongeByMonthAndYear(month, year);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get pending validation requests
    @GetMapping("/pending-validation")
    public ResponseEntity<List<DemandeConge>> getPendingValidationDemandes() {
        List<DemandeConge> demandes = demandeCongeService.findDemandesCongePendingValidation();
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== POST METHODS ====================

    // Create new leave request
    @PostMapping("/utilisateur/{userId}")
    public ResponseEntity<?> createDemande(
            @PathVariable Long userId,
            @RequestBody CreateDemandeCongeRequest request) {
        try {
            Long typeCongeId = request.getTypeCongeId();
            if (typeCongeId == null && request.getTypeConge() != null) {
                typeCongeId = request.getTypeConge().getId();
            }

            DemandeConge demande = new DemandeConge();
            demande.setDateDebut(request.getDateDebut());
            demande.setDateFin(request.getDateFin());
            demande.setCommentaire(request.getCommentaire());
            if (typeCongeId != null) {
                TypeConge typeConge = new TypeConge();
                typeConge.setId(typeCongeId);
                demande.setTypeConge(typeConge);
            }

            DemandeConge created = demandeCongeService.createDemande(demande, userId);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== PUT METHODS ====================

    // Update leave request
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDemande(
            @PathVariable Long id,
            @RequestBody DemandeConge demande) {
        try {
            DemandeConge updated = demandeCongeService.updateDemande(id, demande);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // Validate leave request
    @PutMapping("/{id}/valider")
    public ResponseEntity<?> validateDemande(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> request) {
        try {
            String commentaire = request != null ? request.get("commentaire") : "Validated";
            demandeCongeService.validateDemande(id, commentaire);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Leave request validated successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // Refuse leave request
    @PutMapping("/{id}/refuser")
    public ResponseEntity<?> refuseDemande(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String commentaire = request.get("commentaire");
            if (commentaire == null || commentaire.isEmpty()) {
                throw new RuntimeException("Commentaire is required for refusal");
            }
            demandeCongeService.refuseDemande(id, commentaire);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Leave request refused successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // Cancel leave request
    @PutMapping("/{id}/annuler")
    public ResponseEntity<?> annulerDemande(@PathVariable Long id) {
        try {
            demandeCongeService.annulerDemande(id);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Leave request cancelled successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== DELETE METHODS ====================

    // Delete leave request
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDemande(@PathVariable Long id) {
        try {
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Leave request deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== UTILITY METHODS ====================

    // Get total days by user and year
    @GetMapping("/utilisateur/{userId}/total-days/{year}")
    public ResponseEntity<Map<String, Object>> getTotalDaysByUserAndYear(
            @PathVariable Long userId,
            @PathVariable int year) {
        Long totalDays = demandeCongeService.calculateTotalDaysByUserAndYear(userId, year);
        Map<String, Object> response = new HashMap<>();
        response.put("userId", userId);
        response.put("year", year);
        response.put("totalDays", totalDays != null ? totalDays : 0L);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Check for overlapping requests
    @GetMapping("/check-overlap")
    public ResponseEntity<Map<String, Object>> checkOverlappingDemandes(
            @RequestParam Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        boolean hasOverlap = demandeCongeService.checkOverlappingDemandes(userId, start, end);
        Map<String, Object> response = new HashMap<>();
        response.put("hasOverlap", hasOverlap);
        response.put("userId", userId);
        response.put("startDate", start.toString());
        response.put("endDate", end.toString());
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Get statistics by type
    @GetMapping("/statistics/by-type")
    public ResponseEntity<List<Object[]>> getStatisticsByType() {
        List<Object[]> statistics = demandeCongeService.getStatisticsByTypeConge();
        return new ResponseEntity<>(statistics, HttpStatus.OK);
    }

    // Count requests by status
    @GetMapping("/statistics/by-status")
    public ResponseEntity<List<Object[]>> countDemandesByStatus() {
        List<Object[]> counts = demandeCongeService.countDemandesByStatus();
        return new ResponseEntity<>(counts, HttpStatus.OK);
    }

    // Get demande duration
    @GetMapping("/{id}/duree")
    public ResponseEntity<Map<String, Object>> getDuree(@PathVariable Long id) {
        try {
            Optional<DemandeConge> demande = demandeCongeService.getDemandeCongeById(id);

            if (demande.isPresent()) {
                long duree = demande.get().calculerDuree();
                Map<String, Object> response = new HashMap<>();
                response.put("id", id);
                response.put("duree", duree);
                response.put("unite", "jours");
                return new ResponseEntity<>(response, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }
}
