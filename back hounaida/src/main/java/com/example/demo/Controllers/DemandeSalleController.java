package com.example.demo.Controllers;

import com.example.demo.Entity.DemandeSalle;
import com.example.demo.services.DemandeSalleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/demandes-salle")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DemandeSalleController {

    private final DemandeSalleService demandeSalleService;

    @GetMapping
    public ResponseEntity<List<DemandeSalle>> getAllDemandes() {
        return ResponseEntity.ok(demandeSalleService.getAllDemandes());
    }

    @GetMapping("/moi")
    public ResponseEntity<List<DemandeSalle>> getMyDemandes(@RequestParam Long userId) {
        return ResponseEntity.ok(demandeSalleService.getDemandesByDemandeur(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DemandeSalle> getDemandeById(@PathVariable Long id) {
        return demandeSalleService.getDemandeById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<DemandeSalle> create(@RequestBody Map<String, Object> payload) {
        try {
            DemandeSalle demande = new DemandeSalle();
            
            demande.setSalleId(Long.parseLong(payload.get("salleId").toString()));
            demande.setDemandeurId(Long.parseLong(payload.get("demandeurId").toString()));
            demande.setDemandeurNom(payload.get("demandeurNom").toString());
            demande.setDemandeurRole(payload.get("demandeurRole").toString());
            demande.setDateDemande(LocalDate.parse(payload.get("dateDemande").toString()));
            demande.setHeureDebut(java.time.LocalTime.parse(payload.get("heureDebut").toString()));
            demande.setHeureFin(java.time.LocalTime.parse(payload.get("heureFin").toString()));
            String motif = payload.get("motif") != null ? payload.get("motif").toString() : null;
            demande.setMotif(motif);
            
            DemandeSalle created = demandeSalleService.createDemande(demande);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<DemandeSalle> update(@PathVariable Long id, @RequestBody DemandeSalle demande) {
        try {
            return ResponseEntity.ok(demandeSalleService.updateDemande(id, demande));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        demandeSalleService.deleteDemande(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/approuver")
    public ResponseEntity<DemandeSalle> approuver(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(demandeSalleService.approuverDemande(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/rejeter")
    public ResponseEntity<DemandeSalle> rejeter(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(demandeSalleService.rejeterDemande(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/en-attente")
    public ResponseEntity<List<DemandeSalle>> getDemandesEnAttente() {
        return ResponseEntity.ok(demandeSalleService.getDemandesEnAttente());
    }

    @GetMapping("/reservations")
    public ResponseEntity<List<DemandeSalle>> getReservations(
            @RequestParam(required = false) Long salleId,
            @RequestParam(required = false) String date) {
        
        if (salleId != null && date != null) {
            return ResponseEntity.ok(demandeSalleService.getReservationsBySalleAndDate(
                    salleId, LocalDate.parse(date)));
        } else if (date != null) {
            return ResponseEntity.ok(demandeSalleService.getReservationsByDate(LocalDate.parse(date)));
        }
        return ResponseEntity.ok(demandeSalleService.getAllDemandes());
    }

    @GetMapping("/disponibilite")
    public ResponseEntity<Map<String, Boolean>> checkDisponibilite(
            @RequestParam Long salleId,
            @RequestParam String date,
            @RequestParam String heureDebut,
            @RequestParam String heureFin) {
        
        boolean occupe = demandeSalleService.isSalleOccupee(
                salleId,
                LocalDate.parse(date),
                java.time.LocalTime.parse(heureDebut),
                java.time.LocalTime.parse(heureFin)
        );
        
        return ResponseEntity.ok(Map.of("disponible", !occupe));
    }
}
