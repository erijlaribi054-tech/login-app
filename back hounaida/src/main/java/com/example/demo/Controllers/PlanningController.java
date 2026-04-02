package com.example.demo.Controllers;

import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.services.PlanningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Controleur REST pour la gestion du planning mensuel
 */
@RestController
@RequestMapping("/api/planning")
@CrossOrigin(origins = "*")
public class PlanningController {

    @Autowired
    private PlanningService planningService;

    /**
     * Genere le planning pour le mois en cours
     */
    @PostMapping("/generer")
    public ResponseEntity<Map<String, Object>> genererPlanningMensuel() {
        String result = planningService.genererPlanningMensuel();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", result
        ));
    }

    /**
     * Genere le planning pour un mois specifique
     */
    @PostMapping("/generer/{annee}/{mois}")
    public ResponseEntity<Map<String, Object>> genererPlanningPourMois(
            @PathVariable int annee,
            @PathVariable int mois) {
        String result = planningService.genererPlanningPourMois(annee, mois);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", result
        ));
    }

    /**
     * Recupere le planning du mois en cours pour un utilisateur
     */
    @GetMapping("/utilisateur/{userId}/mois-courant")
    public ResponseEntity<List<PlanningMensuel>> getPlanningMoisEnCours(@PathVariable Long userId) {
        List<PlanningMensuel> planning = planningService.getPlanningMoisEnCours(userId);
        return ResponseEntity.ok(planning);
    }

    /**
     * Recupere le planning d un utilisateur pour un mois specifique
     */
    @GetMapping("/utilisateur/{userId}/{annee}/{mois}")
    public ResponseEntity<List<PlanningMensuel>> getPlanningUtilisateur(
            @PathVariable Long userId,
            @PathVariable int annee,
            @PathVariable int mois) {
        List<PlanningMensuel> planning = planningService.getPlanningUtilisateur(userId, annee, mois);
        return ResponseEntity.ok(planning);
    }

    /**
     * Recupere le planning d une equipe pour un mois specifique
     */
    @GetMapping("/equipe/{equipe}/{annee}/{mois}")
    public ResponseEntity<List<PlanningMensuel>> getPlanningEquipe(
            @PathVariable String equipe,
            @PathVariable int annee,
            @PathVariable int mois) {
        List<PlanningMensuel> planning = planningService.getPlanningEquipe(equipe, annee, mois);
        return ResponseEntity.ok(planning);
    }

    /**
     * Recupere les statistiques du mois pour un utilisateur
     */
    @GetMapping("/utilisateur/{userId}/statistiques/{annee}/{mois}")
    public ResponseEntity<Map<String, Object>> getStatistiquesMois(
            @PathVariable Long userId,
            @PathVariable int annee,
            @PathVariable int mois) {
        Map<String, Object> stats = planningService.getStatistiquesMois(userId, annee, mois);
        return ResponseEntity.ok(stats);
    }

    /**
     * Recupere les jours de teletravail de l equipe pour le mois
     */
    @GetMapping("/equipe/{equipe}/jours-teletravail/{annee}/{mois}")
    public ResponseEntity<Map<String, Object>> getJoursTelettravailEquipe(
            @PathVariable String equipe,
            @PathVariable int annee,
            @PathVariable int mois) {
        Map<String, Object> result = planningService.getJoursTelettravailEquipe(equipe, annee, mois);
        return ResponseEntity.ok(result);
    }

    /**
     * Endpoint de test
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, String>> test() {
        return ResponseEntity.ok(Map.of(
                "status", "OK",
                "message", "Planning API is running"
        ));
    }
}
