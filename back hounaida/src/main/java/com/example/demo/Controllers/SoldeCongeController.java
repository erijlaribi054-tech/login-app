package com.example.demo.Controllers;

import com.example.demo.Entity.SoldeConge;
import com.example.demo.services.SoldeCongeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/soldes-conge")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class SoldeCongeController {

    @Autowired
    private SoldeCongeService soldeCongeService;

    /** GET /api/soldes-conge/user/{userId} — Soldes de l'utilisateur pour l'année courante */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SoldeConge>> getSoldesByUser(@PathVariable Long userId) {
        List<SoldeConge> soldes = soldeCongeService.getSoldesByUser(userId);
        return ResponseEntity.ok(soldes);
    }

    /** GET /api/soldes-conge/user/{userId}/type/{typeCongeId} — Solde restant pour un type */
    @GetMapping("/user/{userId}/type/{typeCongeId}")
    public ResponseEntity<Map<String, Object>> getSoldeRestant(
            @PathVariable Long userId,
            @PathVariable Long typeCongeId) {
        double soldeRestant = soldeCongeService.getSoldeRestant(userId, typeCongeId);
        return ResponseEntity.ok(Map.of(
                "userId", userId,
                "typeCongeId", typeCongeId,
                "soldeRestant", soldeRestant
        ));
    }

    /**
     * POST /api/soldes-conge/user/{userId}/initialiser — Initialiser soldes pour un utilisateur.
     * Utile pour l'admin quand il crée un nouvel employé.
     */
    @PostMapping("/user/{userId}/initialiser")
    public ResponseEntity<List<SoldeConge>> initialiserSoldes(@PathVariable Long userId) {
        List<SoldeConge> soldes = soldeCongeService.recalculerSoldesUtilisateur(userId);
        return ResponseEntity.ok(soldes);
    }

    /**
     * POST /api/soldes-conge/calculer-mensuel — Déclencher manuellement le calcul mensuel.
     * Réservé à l'administrateur.
     */
    @PostMapping("/calculer-mensuel")
    public ResponseEntity<Map<String, String>> calculerMensuel() {
        soldeCongeService.calculerSoldesMensuels();
        return ResponseEntity.ok(Map.of("message", "Calcul mensuel des soldes effectué avec succès"));
    }
}
