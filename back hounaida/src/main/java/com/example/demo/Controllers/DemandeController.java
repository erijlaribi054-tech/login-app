package com.example.demo.Controllers;

import com.example.demo.Entity.Demande;
import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.services.DemandeCongeService;
import com.example.demo.services.DemandeTeletravailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/demandes")
@CrossOrigin(origins = "*")
public class DemandeController {

    @Autowired
    private DemandeCongeService demandeCongeService;

    @Autowired
    private DemandeTeletravailService demandeTeletravailService;

    // ==================== GET ALL DEMANDES ====================
    @GetMapping
    public ResponseEntity<List<Demande>> getAllDemandes() {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getAllDemandesConge());
        demandes.addAll(demandeTeletravailService.getAllDemandesTeletravail());
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET BY ID ====================
    @GetMapping("/{id}")
    public ResponseEntity<Demande> getDemandeById(@PathVariable Long id) {
        Optional<DemandeConge> demandeConge = demandeCongeService.getDemandeCongeById(id);
        if (demandeConge.isPresent()) {
            return new ResponseEntity<>(demandeConge.get(), HttpStatus.OK);
        }

        Optional<DemandeTeletravail> demandeTeletravail = demandeTeletravailService.getDemandeTeletravailById(id);
        if (demandeTeletravail.isPresent()) {
            return new ResponseEntity<>(demandeTeletravail.get(), HttpStatus.OK);
        }

        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    // ==================== GET BY USER ====================
    @GetMapping("/utilisateur/{userId}")
    public ResponseEntity<List<Demande>> getDemandesByUser(@PathVariable Long userId) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.findDemandesCongeByUser(userId));
        demandes.addAll(demandeTeletravailService.findDemandesTeletravailByUser(userId));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET BY STATUS ====================
    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<Demande>> getDemandesByStatus(@PathVariable StatutDemande statut) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.findDemandesCongeByStatus(statut));
        demandes.addAll(demandeTeletravailService.findDemandesTeletravailByStatus(statut));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET BY USER AND STATUS ====================
    @GetMapping("/utilisateur/{userId}/statut/{statut}")
    public ResponseEntity<List<Demande>> getDemandesByUserAndStatus(
            @PathVariable Long userId,
            @PathVariable StatutDemande statut) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getDemandesByUserAndStatus(userId, statut));
        demandes.addAll(demandeTeletravailService.getDemandesByUserAndStatus(userId, statut));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET PENDING DEMANDES ====================
    @GetMapping("/pending")
    public ResponseEntity<List<Demande>> getPendingDemandes() {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.findDemandesCongeByStatus(StatutDemande.En_ATTENTE));
        demandes.addAll(demandeTeletravailService.findDemandesTeletravailByStatus(StatutDemande.En_ATTENTE));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET BY DATE RANGE ====================
    @GetMapping("/date-range")
    public ResponseEntity<List<Demande>> getDemandesByDateRange(
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getDemandesByDateRange(start, end));
        demandes.addAll(demandeTeletravailService.getDemandesByDateRange(start, end));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET BY USER AND DATE RANGE ====================
    @GetMapping("/utilisateur/{userId}/date-range")
    public ResponseEntity<List<Demande>> getDemandesByUserAndDateRange(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getDemandesByUserAndDateRange(userId, start, end));
        demandes.addAll(demandeTeletravailService.getDemandesByUserAndDateRange(userId, start, end));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET BY YEAR AND MONTH ====================
    @GetMapping("/year/{year}/month/{month}")
    public ResponseEntity<List<Demande>> getDemandesByYearAndMonth(
            @PathVariable int year,
            @PathVariable int month) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getDemandesByYearAndMonth(year, month));
        demandes.addAll(demandeTeletravailService.getDemandesByYearAndMonth(year, month));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET CURRENT VALIDATED ====================
    @GetMapping("/validated/current")
    public ResponseEntity<List<Demande>> getCurrentValidatedDemandes() {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getCurrentValidatedDemands());
        demandes.addAll(demandeTeletravailService.getCurrentValidatedDemands());
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== GET PAST VALIDATED ====================
    @GetMapping("/validated/past")
    public ResponseEntity<List<Demande>> getPastValidatedDemandes() {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.getPastValidatedDemands());
        demandes.addAll(demandeTeletravailService.getPastValidatedDemands());
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== SEARCH BY COMMENTAIRE ====================
    @GetMapping("/search")
    public ResponseEntity<List<Demande>> searchByCommentaire(@RequestParam String keyword) {
        List<Demande> demandes = new ArrayList<>();
        demandes.addAll(demandeCongeService.searchByCommentaire(keyword));
        demandes.addAll(demandeTeletravailService.searchByCommentaire(keyword));
        return new ResponseEntity<>(demandes, HttpStatus.OK);
    }

    // ==================== ANNULER DEMANDE ====================
    @PutMapping("/{id}/annuler")
    public ResponseEntity<?> annulerDemande(@PathVariable Long id) {
        try {
            // Essayer d'annuler dans congé d'abord
            try {
                demandeCongeService.annulerDemande(id);
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Demande annulée avec succès");
                return new ResponseEntity<>(response, HttpStatus.OK);
            } catch (RuntimeException e) {
                // Si pas trouvé dans congé, essayer dans télétravail
                demandeTeletravailService.annulerDemande(id);
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Demande annulée avec succès");
                return new ResponseEntity<>(response, HttpStatus.OK);
            }
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Demande non trouvée");
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ==================== DELETE DEMANDE ====================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDemande(@PathVariable Long id) {
        try {
            // Essayer de supprimer dans congé d'abord
            try {
                demandeCongeService.deleteDemande(id);
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Demande supprimée avec succès");
                return new ResponseEntity<>(response, HttpStatus.OK);
            } catch (RuntimeException e) {
                // Si pas trouvé dans congé, essayer dans télétravail
                demandeTeletravailService.deleteDemande(id);
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Demande supprimée avec succès");
                return new ResponseEntity<>(response, HttpStatus.OK);
            }
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Demande non trouvée");
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ==================== CHECK OVERLAP ====================
    @GetMapping("/check-overlap")
    public ResponseEntity<Map<String, Object>> checkOverlappingDemandes(
            @RequestParam Long userId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate start,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate end) {

        boolean hasOverlapConge = demandeCongeService.checkOverlappingDemandes(userId, start, end);
        boolean hasOverlapTeletravail = demandeTeletravailService.checkOverlappingDemandes(userId, start, end);

        Map<String, Object> response = new HashMap<>();
        response.put("hasOverlap", hasOverlapConge || hasOverlapTeletravail);
        response.put("hasOverlapConge", hasOverlapConge);
        response.put("hasOverlapTeletravail", hasOverlapTeletravail);
        response.put("userId", userId);
        response.put("startDate", start.toString());
        response.put("endDate", end.toString());

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ==================== COUNT BY STATUS ====================
    @GetMapping("/statistics/by-status")
    public ResponseEntity<Map<String, Object>> countDemandesByStatus() {
        List<Object[]> countsConge = demandeCongeService.countDemandesByStatus();
        List<Object[]> countsTeletravail = demandeTeletravailService.countDemandesByStatus();

        Map<String, Object> response = new HashMap<>();
        response.put("conge", countsConge);
        response.put("teletravail", countsTeletravail);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ==================== COUNT BY USER ====================
    @GetMapping("/statistics/by-user/{userId}")
    public ResponseEntity<Map<String, Object>> countByUserId(@PathVariable Long userId) {
        long countConge = demandeCongeService.countByUserId(userId);
        long countTeletravail = demandeTeletravailService.countByUserId(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("userId", userId);
        response.put("totalDemandes", countConge + countTeletravail);
        response.put("conge", countConge);
        response.put("teletravail", countTeletravail);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ==================== HEALTH CHECK ====================
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "OK");
        response.put("message", "Demande controller is working");
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}

