package com.example.demo.services;

import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.Enum.TypeJour;
import com.example.demo.Repositories.DemandeCongeRepository;
import com.example.demo.Repositories.DemandeTeletravailRepository;
import com.example.demo.Repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service pour la gestion du planning consolidé (Présentiel, Télétravail, Congés).
 */
@Service
@Transactional
public class PlanningMensuelService {

    @Autowired
    private DemandeCongeRepository demandeCongeRepository;

    @Autowired
    private DemandeTeletravailRepository demandeTeletravailRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Génère ou récupère le planning consolidé pour un mois donné.
     * Cette méthode recalcule les états en fonction des demandes validées.
     */
    public List<PlanningMensuel> getPlanningForMonth(int annee, int mois) {
        // Pour être performant et toujours à jour, on peut recalculer à la volée 
        // ou synchroniser lors de la validation des demandes. 
        // Ici, on va proposer une version "Smart Sync".
        
        List<User> users = userRepository.findAll();
        YearMonth yearMonth = YearMonth.of(annee, mois);
        LocalDate start = yearMonth.atDay(1);
        LocalDate end = yearMonth.atEndOfMonth();

        // 1. Récupérer toutes les demandes validées sur cette période
        List<DemandeConge> conges = demandeCongeRepository.findAll().stream()
                .filter(d -> d.getStatut() == StatutDemande.VALIDEE)
                .filter(d -> !(d.getDateFin().isBefore(start) || d.getDateDebut().isAfter(end)))
                .collect(Collectors.toList());

        List<DemandeTeletravail> teles = demandeTeletravailRepository.findAll().stream()
                .filter(d -> d.getStatut() == StatutDemande.VALIDEE)
                .filter(d -> !(d.getDateFin().isBefore(start) || d.getDateDebut().isAfter(end)))
                .collect(Collectors.toList());

        List<PlanningMensuel> fullPlanning = new ArrayList<>();

        for (User user : users) {
          if (user.getActif() != null && !user.getActif()) continue;

          for (int day = 1; day <= yearMonth.lengthOfMonth(); day++) {
            LocalDate currentDay = yearMonth.atDay(day);
            
            // Skip weekends by default for simpler view, or mark them as WEEKEND
            TypeJour type = TypeJour.PRESENTIEL; // Par défaut
            
            if (currentDay.getDayOfWeek().getValue() >= 6) {
                // Optionnel: marquer les weekends
                // type = TypeJour.OFF; 
            }

            // Check Leave
            LocalDate finalCurrentDay = currentDay;
            boolean isConge = conges.stream()
                .anyMatch(c -> c.getUser().getId().equals(user.getId()) && 
                          !finalCurrentDay.isBefore(c.getDateDebut()) && !finalCurrentDay.isAfter(c.getDateFin()));
            
            if (isConge) {
                type = TypeJour.CONGE;
            } else {
                // Check Telework
                boolean isTele = teles.stream()
                    .anyMatch(t -> t.getUser().getId().equals(user.getId()) && 
                              !finalCurrentDay.isBefore(t.getDateDebut()) && !finalCurrentDay.isAfter(t.getDateFin()));
                if (isTele) {
                    type = TypeJour.TELETRAVAIL;
                }
            }

            PlanningMensuel entry = new PlanningMensuel();
            entry.setUserId(user.getId());
            entry.setEquipe(user.getEquipe());
            entry.setAnnee(annee);
            entry.setMois(mois);
            entry.setJour(day);
            entry.setDateJour(currentDay);
            entry.setTypeJour(type);
            fullPlanning.add(entry);
          }
        }

        return fullPlanning;
    }

    /**
     * Retourne les statistiques de présence au bureau pour un jour donné.
     * Utile pour vérifier la capacité du bureau.
     */
    public long getBureauOccupancy(LocalDate date) {
        // Occupancy = Total Active Users - (Users on Leave + Users on Telework)
        long totalUsers = userRepository.findAll().stream().filter(u -> Boolean.TRUE.equals(u.getActif())).count();
        
        long onLeave = demandeCongeRepository.findAll().stream()
            .filter(d -> d.getStatut() == StatutDemande.VALIDEE)
            .filter(d -> !date.isBefore(d.getDateDebut()) && !date.isAfter(d.getDateFin()))
            .count();
            
        long onTele = demandeTeletravailRepository.findAll().stream()
            .filter(d -> d.getStatut() == StatutDemande.VALIDEE)
            .filter(d -> !date.isBefore(d.getDateDebut()) && !date.isAfter(d.getDateFin()))
            .count();
            
        return Math.max(0, totalUsers - onLeave - onTele);
    }
}
