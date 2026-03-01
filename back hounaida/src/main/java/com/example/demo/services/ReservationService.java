package com.example.demo.services;

import com.example.demo.Entity.Reservation;
import com.example.demo.Repositories.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class ReservationService {

    private final ReservationRepository reservationRepository;

    public List<Reservation> findAll() {
        return reservationRepository.findAll();
    }

    public Optional<Reservation> findById(Long id) {
        return reservationRepository.findById(id);
    }

    public Reservation save(Reservation reservation) {
        return reservationRepository.save(reservation);
    }

    public void deleteById(Long id) {
        reservationRepository.deleteById(id);
    }

    public List<Reservation> findBySalleId(Long salleId) {
        return reservationRepository.findBySalleId(salleId);
    }

    public List<Reservation> findByDemandeurId(Long demandeurId) {
        return reservationRepository.findByDemandeurId(demandeurId);
    }

    public List<Reservation> findByStatut(String statut) {
        return reservationRepository.findByStatut(statut);
    }

    public List<Reservation> findByDateDemande(java.time.LocalDate date) {
        return reservationRepository.findByDateDemande(date);
    }
}
