package com.example.demo.Controllers;

import com.example.demo.Entity.Reservation;
import com.example.demo.services.ReservationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReservationController {

    private final ReservationService reservationService;

    // GET /api/reservations - Retourne toutes les réservations
    @GetMapping
    public ResponseEntity<List<Reservation>> getAllReservations() {
        return ResponseEntity.ok(reservationService.findAll());
    }

    // GET /api/reservations/{id} - Retourne une réservation par ID
    @GetMapping("/{id}")
    public ResponseEntity<Reservation> getReservationById(@PathVariable Long id) {
        return reservationService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/reservations - Créer une réservation
    @PostMapping
    public ResponseEntity<Reservation> createReservation(@RequestBody Reservation reservation) {
        Reservation saved = reservationService.save(reservation);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // DELETE /api/reservations/{id} - Supprimer une réservation
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReservation(@PathVariable Long id) {
        reservationService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // GET /api/reservations/salle/{salleId} - Réservations par salle
    @GetMapping("/salle/{salleId}")
    public ResponseEntity<List<Reservation>> getReservationsBySalle(@PathVariable Long salleId) {
        return ResponseEntity.ok(reservationService.findBySalleId(salleId));
    }

    // GET /api/reservations/demandeur/{demandeurId} - Réservations par demandeur
    @GetMapping("/demandeur/{demandeurId}")
    public ResponseEntity<List<Reservation>> getReservationsByDemandeur(@PathVariable Long demandeurId) {
        return ResponseEntity.ok(reservationService.findByDemandeurId(demandeurId));
    }

    // GET /api/reservations/statut/{statut} - Réservations par statut
    @GetMapping("/statut/{statut}")
    public ResponseEntity<List<Reservation>> getReservationsByStatut(@PathVariable String statut) {
        return ResponseEntity.ok(reservationService.findByStatut(statut));
    }

    // GET /api/reservations/date/{date} - Réservations par date
    @GetMapping("/date/{date}")
    public ResponseEntity<List<Reservation>> getReservationsByDate(@PathVariable java.time.LocalDate date) {
        return ResponseEntity.ok(reservationService.findByDateDemande(date));
    }
}
