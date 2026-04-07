package com.example.demo.Controllers;

import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.services.PlanningMensuelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/planning")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class PlanningMensuelController {

    @Autowired
    private PlanningMensuelService planningMensuelService;

    /**
     * GET /api/planning/mois — Récupérer le planning de toute l'entreprise pour un mois.
     * Paramètres : year (int), month (int)
     */
    @GetMapping("/mois")
    public ResponseEntity<List<PlanningMensuel>> getMonthlyPlanning(
            @RequestParam int year, 
            @RequestParam int month) {
        return ResponseEntity.ok(planningMensuelService.getPlanningForMonth(year, month));
    }

    /**
     * GET /api/planning/bureau/disponibilite — Récupérer le nombre de places occupées/libres au bureau.
     * Paramètre : date (string ISO)
     */
    @GetMapping("/bureau/disponibilite")
    public ResponseEntity<Map<String, Object>> getBureauDispo(@RequestParam String date) {
        LocalDate localDate = LocalDate.parse(date);
        long occupied = planningMensuelService.getBureauOccupancy(localDate);
        return ResponseEntity.ok(Map.of(
            "date", date,
            "occupied", occupied
        ));
    }
}
