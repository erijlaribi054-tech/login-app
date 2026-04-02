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
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/demandes-teletravail")
@CrossOrigin(origins = "*")
public class DemandeTeletravailController {

    @Autowired
    private DemandeTeletravailService demandeTeletravailService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<DemandeTeletravail>> getAllDemandes() {
        return new ResponseEntity<>(demandeTeletravailService.getAllDemandesTeletravail(), HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DemandeTeletravail> getDemandeById(@PathVariable Long id) {
        return demandeTeletravailService.getDemandeTeletravailById(id)
                .map(d -> new ResponseEntity<>(d, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<DemandeTeletravail>> getPendingDemandes() {
        return new ResponseEntity<>(demandeTeletravailService.findDemandesTeletravailByStatus(StatutDemande.En_ATTENTE), HttpStatus.OK);
    }

    @GetMapping("/chef/{chefId}/pending")
    public ResponseEntity<List<DemandeTeletravail>> getPendingDemandesByChef(@PathVariable Long chefId) {
        Optional<User> chefOpt = userService.getUserById(chefId);
        if (!chefOpt.isPresent()) return new ResponseEntity<>(HttpStatus.NOT_FOUND);

        User chef = chefOpt.get();
        List<User> teamMembers = (chef.getEquipe() == null || chef.getEquipe().isBlank())
                ? userService.getAllUsers().stream()
                        .filter(u -> u.getRole() == null || "EMPLOYE".equals(u.getRole().getNom()))
                        .collect(Collectors.toList())
                : userService.getUsersByEquipe(chef.getEquipe());

        Set<Long> teamIds = teamMembers.stream().map(User::getId).collect(Collectors.toSet());
        List<DemandeTeletravail> teamPending = demandeTeletravailService.findDemandesTeletravailByStatus(StatutDemande.En_ATTENTE).stream()
                .filter(d -> d.getUser() != null && teamIds.contains(d.getUser().getId()))
                .collect(Collectors.toList());

        return new ResponseEntity<>(teamPending, HttpStatus.OK);
    }

    @GetMapping("/date-range")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {

        List<DemandeTeletravail> filtered = demandeTeletravailService.getAllDemandesTeletravail().stream()
                .filter(d -> d.getDateDebut() != null && !d.getDateDebut().isBefore(start) && !d.getDateDebut().isAfter(end))
                .collect(Collectors.toList());

        return new ResponseEntity<>(filtered, HttpStatus.OK);
    }

    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByUser(@PathVariable Long userId) {
        return new ResponseEntity<>(demandeTeletravailService.findDemandesTeletravailByUser(userId), HttpStatus.OK);
    }

    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByStatus(@PathVariable StatutDemande statut) {
        return new ResponseEntity<>(demandeTeletravailService.findDemandesTeletravailByStatus(statut), HttpStatus.OK);
    }

    @GetMapping("/utilisateur/{userId}/statut/{statut}")
    public ResponseEntity<List<DemandeTeletravail>> getDemandesByUserAndStatus(@PathVariable Long userId, @PathVariable StatutDemande statut) {
        return new ResponseEntity<>(demandeTeletravailService.findDemandesTeletravailByUserAndStatus(userId, statut), HttpStatus.OK);
    }

    @GetMapping("/pending-validation")
    public ResponseEntity<List<DemandeTeletravail>> getPendingValidationDemandes() {
        return new ResponseEntity<>(demandeTeletravailService.findDemandesTeletravailPendingValidation(), HttpStatus.OK);
    }

    @GetMapping("/search/motif")
    public ResponseEntity<List<DemandeTeletravail>> searchByMotif(@RequestParam String motif) {
        return new ResponseEntity<>(demandeTeletravailService.searchByMotif(motif), HttpStatus.OK);
    }

    @GetMapping("/search/adresse")
    public ResponseEntity<List<DemandeTeletravail>> searchByAdresse(@RequestParam String adresse) {
        return new ResponseEntity<>(demandeTeletravailService.searchByAdresse(adresse), HttpStatus.OK);
    }

    @GetMapping("/utilisateur/{userId}/date-range")
    public ResponseEntity<List<DemandeTeletravail>> getUserDemandesInDateRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        return new ResponseEntity<>(demandeTeletravailService.findDemandesTeletravailInDateRange(userId, start, end), HttpStatus.OK);
    }

    @PostMapping("/utilisateur/{userId}")
    public ResponseEntity<?> createDemande(@PathVariable Long userId, @RequestBody DemandeTeletravail demande) {
        try {
            return new ResponseEntity<>(demandeTeletravailService.createDemande(demande, userId), HttpStatus.CREATED);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(Map.of("error", e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateDemande(@PathVariable Long id, @RequestBody DemandeTeletravail demande) {
        try {
            return new ResponseEntity<>(demandeTeletravailService.updateDemande(id, demande), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(Map.of("error", e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/valider")
    public ResponseEntity<?> validateDemande(@PathVariable Long id, @RequestBody(required = false) Map<String, String> request) {
        try {
            String commentaire = request != null ? request.get("commentaire") : "Validated";
            demandeTeletravailService.validateDemande(id, commentaire);
            return new ResponseEntity<>(Map.of("message", "Telework request validated successfully"), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(Map.of("error", e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/refuser")
    public ResponseEntity<?> refuseDemande(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            demandeTeletravailService.refuseDemande(id, request.get("commentaire"));
            return new ResponseEntity<>(Map.of("message", "Telework request refused successfully"), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(Map.of("error", e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{id}/annuler")
    public ResponseEntity<?> annulerDemande(@PathVariable Long id) {
        try {
            demandeTeletravailService.annulerDemande(id);
            return new ResponseEntity<>(Map.of("message", "Telework request cancelled successfully"), HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(Map.of("error", e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/check-overlap")
    public ResponseEntity<Map<String, Object>> checkOverlappingDemandes(
            @RequestParam Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        boolean hasOverlap = demandeTeletravailService.checkOverlappingDemandes(userId, start, end);
        return new ResponseEntity<>(Map.of("hasOverlap", hasOverlap), HttpStatus.OK);
    }

    @GetMapping("/statistics/by-status")
    public ResponseEntity<List<Object[]>> countDemandesByStatus() {
        return new ResponseEntity<>(demandeTeletravailService.countDemandesByStatus(), HttpStatus.OK);
    }

    @GetMapping("/statistics/count-by-month")
    public ResponseEntity<Map<String, Object>> countByMonthAndYear(@RequestParam int month, @RequestParam int year) {
        long count = demandeTeletravailService.countDemandesTeletravailByMonthAndYear(month, year);
        return new ResponseEntity<>(Map.of("month", month, "year", year, "count", count), HttpStatus.OK);
    }

    @GetMapping("/{id}/duree")
    public ResponseEntity<Map<String, Object>> getDuree(@PathVariable Long id) {
        try {
            Optional<DemandeTeletravail> demandeOpt = demandeTeletravailService.getDemandeTeletravailById(id);
            if (demandeOpt.isEmpty()) return new ResponseEntity<>(HttpStatus.NOT_FOUND);

            long duree = demandeOpt.get().calculerDuree();
            return new ResponseEntity<>(Map.of("id", id, "duree", duree, "unite", "jours"), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(Map.of("error", e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }
}
