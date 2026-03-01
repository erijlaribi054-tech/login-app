package com.example.demo.Controllers;

import com.example.demo.Entity.SoldeConge;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.UserRepository;
import com.example.demo.services.SoldeCongeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/soldes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SoldeCongeController {

    private final SoldeCongeService soldeCongeService;
    private final UserRepository userRepository;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SoldeConge>> getSoldesByUser(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        List<SoldeConge> soldes = soldeCongeService.getSoldesByUser(user);
        return ResponseEntity.ok(soldes);
    }

    @GetMapping("/user/{userId}/annee/{annee}")
    public ResponseEntity<List<SoldeConge>> getSoldesByUserAndAnnee(
            @PathVariable Long userId, 
            @PathVariable int annee) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        List<SoldeConge> soldes = soldeCongeService.getSoldesByUserAndAnnee(user, annee);
        return ResponseEntity.ok(soldes);
    }

    @PostMapping("/user/{userId}/initialiser")
    public ResponseEntity<String> initialiserSoldes(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        try {
            soldeCongeService.initialiserSoldesUtilisateur(user);
            return ResponseEntity.ok("Soldes initialisés avec succès");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur: " + e.getMessage());
        }
    }

    @PostMapping("/user/{userId}/reinitialiser/{annee}")
    public ResponseEntity<String> reinitialiserSoldesAnnuels(
            @PathVariable Long userId, 
            @PathVariable int annee) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        
        try {
            soldeCongeService.reinitialiserSoldesAnnuels(user, annee);
            return ResponseEntity.ok("Soldes réinitialisés pour l'année " + annee);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Erreur: " + e.getMessage());
        }
    }
}