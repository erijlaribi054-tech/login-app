package com.example.demo.Controllers;

import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.services.DemandeTeletravailService;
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
@RequestMapping("/api/demandes-teletravail")
@CrossOrigin(origins = "*")
public class DemandeTeletravailController {

    @Autowired
    private DemandeTeletravailService demandeTeletravailService;

    @Autowired
    private UserService userService;

    // Get all leave requests
    @GetMapping
    public ResponseEntity<List<DemandeTeletravail>> getAllDemandes() {
        List<DemandeTeletravail> demandes = demandeTeletravailService.getAllDemandesTeletravail();
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // Get demande by ID
    @GetMapping("/{id}")
    public ResponseEntity<DemandeTeletravail> getDemandeById(@PathVariable Long id) {
        Optional<DemandeTeletravail> demande = demandeTeletravailService.getDemandeTeletravailById(id);
        return demande.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get pending demandes
    @GetMapping("/pending")
    public ResponseEntity<List<DemandeTeletravail>> getPendingDemandes() {
        List<DemandeTeletravail> demandes = demandeTeletravailService.findDemandesTeletravailByStatus(StatutDemande.En_ATTENTE);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // NEW: Get pending telework requests by chef's team
    @GetMapping("/chef/{chefId}/pending")
    public ResponseEntity<List<DemandeTeletravail>> getPendingDemandesByChef(@PathVariable Long chefId) {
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
        
        List<DemandeTeletravail> allPending = demandeTeletravailService.findDemandesTeletravailByStatus(StatutDemande.En_ATTENTE);
        List<DemandeTeletravail> teamPending = allPending.stream()
            .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
            .collect(Collectors.toList());
        
        return new ResponseEntity<>(teamPending, HttpStatus.OK);
    }

    // Get demandes by date range
    @GetMapping("/date-range")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.getAllDemandesTeletravail().stream()
                .filter(d -> d.getDateDebut() != null && d.getDateDebut().compareTo(start) >= 0)
                .filter(d -> d.getDateDebut() != null && d.getDateDebut().compareTo(end) <= 0)
                .collect(Collectors.toList());
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByUser(@PathVariable Long userId) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.findDemandesTeletravailByUser(userId);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByStatus(@PathVariable StatutDemande statut) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.findDemandesTeletravailByStatus(statut);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/utilisateur/{userId}/statut/{statut}")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByUserAndStatus(
            @PathVariable Long userId,
            @PathVariable StatutDemande statut) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.findDemandesTeletravailByUserAndStatus(userId, statut);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/pending-validation")
    public ResponseEntity<List<DemandeTeletravail>> getPendingValidationDemandes() {
        List<DemandeTeletravail> demandes = demandeTeletravailService.findDemandesTeletravailPendingValidation();
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/search/motif")
    public ResponseEntity<List<DemandeTeletravail>> searchByMotif(@RequestParam String motif) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.searchByMotif(motif);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/search/adresse")
    public ResponseEntity<List<DemandeTeletravail>> searchByAdresse(@RequestParam String adresse) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.searchByAdresse(adresse);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    @GetMapping("/utilisateur/{userId}/date-range")
    public ResponseEntity<List<DemandeTeletravail>> getUserDemandesInDateRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        List<DemandeTeletravail> demandes = demandeTeletravailService.findDemandesTeletravailInDateRange(userId, start, end);
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // POST, PUT, DELETE methods

    @PostMapping("/utilisateur/{userId}")
    public ResponseEntity<?> createDemande(
            @PathVariable Long userId,
            @RequestBody DemandeTeletravail demande) {
        try {
            DemandeTeletravail created = demandeTeletravailService.createDemande(demande, userId);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateDemande(
            @PathVariable Long id,
            @RequestBody DemandeTeletravail demande) {
        try {
            DemandeTeletravail updated = demandeTeletravailService.updateDemande(id, demande);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/valider")
    public ResponseEntity<?> validateDemande(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> request) {
        try {
            String commentaire = request != null ? request.get("commentaire") : "Validated";
            demandeTeletravailService.validateDemande(id, commentaire);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Telework request validated successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/refuser")
    public ResponseEntity<?> refuseDemande(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String commentaire = request.get("commentaire");
            demandeTeletravailService.refuseDemande(id, commentaire);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Telework request refused successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/annuler")
    public ResponseEntity<?> annulerDemande(@PathVariable Long id) {
        try {
            demandeTeletravailService.annulerDemande(id);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Telework request cancelled successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/check-overlap")
    public ResponseEntity<Map<String, Object>> checkOverlappingDemandes(
            @RequestParam Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        boolean hasOverlap = demandeTeletravailService.checkOverlappingDemandes(userId, start, end);
        Map<String, Object> response = new HashMap<>();
        response.put("hasOverlap", hasOverlap);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/statistics/by-status")
    public ResponseEntity<List<Object[]>> countDemandesByStatus() {
        List<Object[]> counts = demandeTeletravailService.countDemandesByStatus();
        return new ResponseEntity<>(counts, HttpStatus.OK);
    }

    @GetMapping("/statistics/count-by-month")
    public ResponseEntity<Map<String, Object>> countByMonthAndYear(
            @RequestParam int month,
            @RequestParam int year) {
        long count = demandeTeletravailService.countDemandesTeletravailByMonthAndYear(month, year);
        Map<String, Object> response = new HashMap<>();
        response.put("month", month);
        response.put("year", year);
        response.put("count", count);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/{id}/duree")
    public ResponseEntity<Map<String, Object>> getDuree(@PathVariable Long id) {
        try {
            Optional<DemandeTeletravail> demande = demandeTeletravailService.getDemandeById(id);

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
