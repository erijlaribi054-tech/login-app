package com.example.demo.Controllers;

import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.UserRepository;
import com.example.demo.services.PlanningMensuelService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/planning")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PlanningController {

    private final PlanningMensuelService planningMensuelService;
    private final UserRepository userRepository;

    @PostMapping("/user/{userId}/generer/{annee}/{mois}")
    public ResponseEntity<PlanningMensuel> genererPlanning(
            @PathVariable Long userId,
            @PathVariable int annee,
            @PathVariable int mois) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        PlanningMensuel planning = planningMensuelService.genererPlanningAleatoire(user, annee, mois);
        return ResponseEntity.ok(planning);
    }

    @PostMapping("/equipe/{equipeId}/generer/{annee}/{mois}")
    public ResponseEntity<List<PlanningMensuel>> genererPlanningEquipe(
            @PathVariable Long equipeId,
            @PathVariable int annee,
            @PathVariable int mois) {
        
        List<PlanningMensuel> plannings = planningMensuelService.genererPlanningEquipe(equipeId, annee, mois);
        return ResponseEntity.ok(plannings);
    }

    @PostMapping("/generer-tous/{annee}/{mois}")
    public ResponseEntity<List<PlanningMensuel>> genererPlanningTous(
            @PathVariable int annee,
            @PathVariable int mois) {
        
        List<PlanningMensuel> plannings = planningMensuelService.genererPlanningTousEmployes(annee, mois);
        return ResponseEntity.ok(plannings);
    }

    @GetMapping("/user/{userId}/{annee}/{mois}")
    public ResponseEntity<PlanningMensuel> getPlanning(
            @PathVariable Long userId,
            @PathVariable int annee,
            @PathVariable int mois) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        return planningMensuelService.getPlanning(user, annee, mois)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PlanningMensuel>> getAllPlannings(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        List<PlanningMensuel> plannings = planningMensuelService.getPlanningsByUser(user);
        return ResponseEntity.ok(plannings);
    }

    @GetMapping("/user/{userId}/teletravail")
    public ResponseEntity<Map<String, Boolean>> checkTeletravail(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        boolean isTeletravail = planningMensuelService.isTeletravail(user, date);
        return ResponseEntity.ok(Map.of("teletravail", isTeletravail));
    }

    @PutMapping("/user/{userId}/echanger/{annee}/{mois}")
    public ResponseEntity<PlanningMensuel> echangerJours(
            @PathVariable Long userId,
            @PathVariable int annee,
            @PathVariable int mois,
            @RequestBody List<String> nouveauxJours) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        try {
            PlanningMensuel planning = planningMensuelService.echangerJoursTeletravail(user, annee, mois, nouveauxJours);
            return ResponseEntity.ok(planning);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}