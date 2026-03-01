package com.example.demo.Controllers;

import com.example.demo.Entity.PosteTravail;
import com.example.demo.services.PosteTravailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/postes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PosteTravailController {

    private final PosteTravailService posteTravailService;

    @GetMapping
    public ResponseEntity<List<PosteTravail>> getAllPostes() {
        return ResponseEntity.ok(posteTravailService.getAllPostes());
    }

    @GetMapping("/disponibles")
    public ResponseEntity<List<PosteTravail>> getPostesDisponibles() {
        return ResponseEntity.ok(posteTravailService.getPostesDisponibles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PosteTravail> getPosteById(@PathVariable Long id) {
        return posteTravailService.getPosteById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/batiment/{batiment}")
    public ResponseEntity<List<PosteTravail>> getPostesByBatiment(@PathVariable String batiment) {
        return ResponseEntity.ok(posteTravailService.getPostesByBatiment(batiment));
    }

    @GetMapping("/etage/{etage}")
    public ResponseEntity<List<PosteTravail>> getPostesByEtage(@PathVariable int etage) {
        return ResponseEntity.ok(posteTravailService.getPostesByEtage(etage));
    }

    @GetMapping("/count/disponibles")
    public ResponseEntity<Long> getNombrePostesDisponibles() {
        return ResponseEntity.ok(posteTravailService.getNombrePostesDisponibles());
    }

    @PostMapping
    public ResponseEntity<PosteTravail> createPoste(@RequestBody PosteTravail poste) {
        return ResponseEntity.ok(posteTravailService.createPoste(poste));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PosteTravail> updatePoste(@PathVariable Long id, @RequestBody PosteTravail poste) {
        return ResponseEntity.ok(posteTravailService.updatePoste(id, poste));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePoste(@PathVariable Long id) {
        posteTravailService.deletePoste(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/reserver")
    public ResponseEntity<String> reserverPoste(@PathVariable Long id) {
        try {
            posteTravailService.reserverPoste(id);
            return ResponseEntity.ok("Poste réservé avec succès");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/liberer")
    public ResponseEntity<String> libererPoste(@PathVariable Long id) {
        try {
            posteTravailService.libererPoste(id);
            return ResponseEntity.ok("Poste libéré avec succès");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}