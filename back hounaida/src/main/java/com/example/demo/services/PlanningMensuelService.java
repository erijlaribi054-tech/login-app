package com.example.demo.services;

import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.PlanningMensuelRepository;
import com.example.demo.Repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class PlanningMensuelService {

    private final PlanningMensuelRepository planningMensuelRepository;
    private final UserRepository userRepository;

    // Jours de la semaine disponibles pour le télétravail
    private static final List<String> JOURS_SEMAINE = Arrays.asList(
        "LUNDI", "MARDI", "MERCREDI", "JEUDI", "VENDREDI"
    );

    // Nombre de jours de télétravail par semaine
    private static final int JOURS_TELETRAVAIL_PAR_SEMAINE = 2;

    /**
     * Génère un planning aléatoire pour un utilisateur pour un mois donné
     */
    public PlanningMensuel genererPlanningAleatoire(User user, int annee, int mois) {
        // Supprimer l'ancien planning s'il existe
        planningMensuelRepository.findByUserAndAnneeAndMois(user, annee, mois)
            .ifPresent(planningMensuelRepository::delete);

        // Sélectionner aléatoirement 2 jours de télétravail
        List<String> joursTeletravail = selectJoursTeletravailAleatoires();

        String joursStr = String.join(",", joursTeletravail);
        
        PlanningMensuel planning = new PlanningMensuel(user, annee, mois, joursStr);
        return planningMensuelRepository.save(planning);
    }

    /**
     * Génère les plannings pour tous les employés d'une équipe
     */
    public List<PlanningMensuel> genererPlanningEquipe(Long equipeId, int annee, int mois) {
        List<User> employes = userRepository.findAll().stream()
            .filter(u -> u.getEquipe() != null && u.getEquipe().equals(equipeId.toString()))
            .toList();

        List<PlanningMensuel> plannings = new ArrayList<>();
        
        for (User employe : employes) {
            PlanningMensuel planning = genererPlanningAleatoire(employe, annee, mois);
            plannings.add(planning);
        }
        
        return plannings;
    }

    /**
     * Génère les plannings pour tous les employés de l'entreprise
     */
    public List<PlanningMensuel> genererPlanningTousEmployes(int annee, int mois) {
        List<User> employes = userRepository.findAll();
        List<PlanningMensuel> plannings = new ArrayList<>();
        
        // Utiliser un seed basé sur le mois pour avoir une répartition
        // mais différente chaque mois
        Random random = new Random(annee * 100 + mois);
        
        for (User employe : employes) {
            List<String> joursTeletravail = selectJoursTeletravailAleatoires(random);
            
            planningMensuelRepository.findByUserAndAnneeAndMois(employe, annee, mois)
                .ifPresent(planningMensuelRepository::delete);
            
            String joursStr = String.join(",", joursTeletravail);
            PlanningMensuel planning = new PlanningMensuel(employe, annee, mois, joursStr);
            plannings.add(planningMensuelRepository.save(planning));
        }
        
        return plannings;
    }

    /**
     * Sélectionne aléatoirement 2 jours de télétravail
     */
    private List<String> selectJoursTeletravailAleatoires() {
        Random random = new Random();
        return selectJoursTeletravailAleatoires(random);
    }

    private List<String> selectJoursTeletravailAleatoires(Random random) {
        List<String> joursDisponibles = new ArrayList<>(JOURS_SEMAINE);
        Collections.shuffle(joursDisponibles, random);
        
        return joursDisponibles.subList(0, JOURS_TELETRAVAIL_PAR_SEMAINE);
    }

    /**
     * Récupère le planning d'un utilisateur pour un mois
     */
    public Optional<PlanningMensuel> getPlanning(User user, int annee, int mois) {
        return planningMensuelRepository.findByUserAndAnneeAndMois(user, annee, mois);
    }

    /**
     * Vérifie si un utilisateur est en télétravail un jour donné
     */
    public boolean isTeletravail(User user, LocalDate date) {
        Optional<PlanningMensuel> planning = getPlanning(user, date.getYear(), date.getMonthValue());
        return planning.isPresent() && planning.get().isTeletravail(date);
    }

    /**
     * Récupère le planning d'un utilisateur
     */
    public List<PlanningMensuel> getPlanningsByUser(User user) {
        return planningMensuelRepository.findByUser(user);
    }

    /**
     * Change les jours de télétravail pour un utilisateur (demande d'échange)
     */
    public PlanningMensuel echangerJoursTeletravail(User user, int annee, int mois, List<String> nouveauxJours) {
        if (nouveauxJours.size() != JOURS_TELETRAVAIL_PAR_SEMAINE) {
            throw new IllegalArgumentException("Le nombre de jours de télétravail doit être " + JOURS_TELETRAVAIL_PAR_SEMAINE);
        }

        // Valider les jours
        for (String jour : nouveauxJours) {
            if (!JOURS_SEMAINE.contains(jour)) {
                throw new IllegalArgumentException("Jour invalide: " + jour);
            }
        }

        Optional<PlanningMensuel> optPlanning = getPlanning(user, annee, mois);
        
        PlanningMensuel planning;
        if (optPlanning.isPresent()) {
            planning = optPlanning.get();
        } else {
            planning = new PlanningMensuel(user, annee, mois, "");
        }
        
        planning.setJoursTeletravail(String.join(",", nouveauxJours));
        return planningMensuelRepository.save(planning);
    }
}