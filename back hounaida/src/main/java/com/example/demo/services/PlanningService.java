package com.example.demo.services;

import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.Entity.Salle;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.Enum.TypeJour;
import com.example.demo.Repositories.PlanningMensuelRepository;
import com.example.demo.Repositories.SalleRepository;
import com.example.demo.Repositories.UserRepository;
import com.example.demo.Repositories.DemandeCongeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

/**
 * Service de gestion du planning mensuel
 * Genere automatiquement le planning pour chaque employe
 */
@Service
@Transactional
public class PlanningService {

    private final PlanningMensuelRepository planningRepository;
    private final UserRepository userRepository;
    private final SalleRepository salleRepository;
    private final DemandeCongeRepository demandeCongeRepository;

    @Autowired
    public PlanningService(PlanningMensuelRepository planningRepository,
                          UserRepository userRepository,
                          SalleRepository salleRepository,
                          DemandeCongeRepository demandeCongeRepository) {
        this.planningRepository = planningRepository;
        this.userRepository = userRepository;
        this.salleRepository = salleRepository;
        this.demandeCongeRepository = demandeCongeRepository;
    }

    // Jours de la semaine (1 =Lundi, 7 =Dimanche)
    private static final int LUNDI = 1;
    private static final int MARDI = 2;
    private static final int MERCREDI = 3;
    private static final int JEUDI = 4;
    private static final int VENDREDI = 5;
    private static final int SAMEDI = 6;
    private static final int DIMANCHE = 7;

    /**
     * Genere le planning pour tous les employes du mois en cours
     */
    public String genererPlanningMensuel() {
        LocalDate now = LocalDate.now();
        int annee = now.getYear();
        int mois = now.getMonthValue();

        return genererPlanningPourMois(annee, mois);
    }

    /**
     * Genere le planning pour un mois specifique
     */
    public String genererPlanningPourMois(int annee, int mois) {
        // Recuperer tous les employes actifs
        List<User> employes = userRepository.findAll().stream()
                .filter(u -> u.getActif() != null && u.getActif())
                .filter(u -> u.getRole() != null && "EMPLOYE".equals(u.getRole().getNom()))
                .toList();

        if (employes.isEmpty()) {
            return "Aucun employe trouve";
        }

        // Regrouper les employes par equipe
        Map<String, List<User>> employesParEquipe = new HashMap<>();
        for (User employe : employes) {
            String equipe = employe.getEquipe();
            if (equipe == null || equipe.isBlank()) {
                equipe = "EQUIPE_DEFAULT";
            }
            employesParEquipe.computeIfAbsent(equipe, k -> new ArrayList<>()).add(employe);
        }

        // Calculer la capacite totale des salles
        int capaciteTotale = salleRepository.findAll().stream()
                .filter(Salle::getDisponible)
                .mapToInt(Salle::getCapacite)
                .sum();

        // Nombre maximum d employes en presentiel (capacite des salles)
        int maxPresentiel = capaciteTotale > 0 ? capaciteTotale : employes.size();

        // Generer les jours de teletravail pour chaque equipe
        List<String> equipes = new ArrayList<>(employesParEquipe.keySet());
        Collections.sort(equipes);

        // Pour chaque equipe, generer les jours de teletravail
        Map<String, List<Integer>> joursTelettravailParEquipe = new HashMap<>();
        Random random = new Random(annee * 100 + mois);

        for (int i = 0; i < equipes.size(); i++) {
            String equipe = equipes.get(i);
            List<Integer> joursTelettravail = genererJoursTelettravail(random, i, equipes.size());
            joursTelettravailParEquipe.put(equipe, joursTelettravail);
        }

        // Generer le planning pour chaque employe
        YearMonth yearMonth = YearMonth.of(annee, mois);
        LocalDate premierJour = yearMonth.atDay(1);
        LocalDate dernierJour = yearMonth.atEndOfMonth();

        for (User employe : employes) {
            String equipe = employe.getEquipe();
            if (equipe == null || equipe.isBlank()) {
                equipe = "EQUIPE_DEFAULT";
            }

            List<Integer> joursTelettravail = joursTelettravailParEquipe.get(equipe);

            // Supprimer l ancien planning pour cet employe ce mois-ci
            planningRepository.deleteByUserIdAndAnneeAndMois(employe.getId(), annee, mois);

            // Generer le planning pour chaque jour du mois
            LocalDate date = premierJour;
            while (!date.isAfter(dernierJour)) {
                PlanningMensuel planning = new PlanningMensuel();
                planning.setUserId(employe.getId());
                planning.setEquipe(equipe);
                planning.setAnnee(annee);
                planning.setMois(mois);
                planning.setJour(date.getDayOfMonth());
                planning.setDateJour(date);

                // Determiner le type de jour
                DayOfWeek dayOfWeek = date.getDayOfWeek();
                int jourSemaine = dayOfWeek.getValue();

                if (jourSemaine == SAMEDI || jourSemaine == DIMANCHE) {
                    planning.setTypeJour(TypeJour.WEEKEND);
                } else {
                    // Verifier si c est un jour de teletravail pour cette equipe
                    if (joursTelettravail.contains(jourSemaine)) {
                        planning.setTypeJour(TypeJour.TELETRAVAIL);
                    } else {
                        planning.setTypeJour(TypeJour.PRESENTIEL);
                    }

                    // Verifier si l employe a un conge valide ce jour
                    List<DemandeConge> conges = demandeCongeRepository.findByUserIdAndDateRange(
                            employe.getId(), date, date);
                    
                    for (DemandeConge conge : conges) {
                        if (conge.getStatut() == StatutDemande.VALIDEE) {
                            planning.setTypeJour(TypeJour.CONGE);
                            break;
                        }
                    }
                }

                planningRepository.save(planning);
                date = date.plusDays(1);
            }
        }

        return "Planning genere pour " + employes.size() + " employes, " + equipes.size() + " equipes";
    }

    /**
     * Genere les jours de teletravail pour une equipe
     * Respecte la regle: 2 jours teletravail, 3 jours presentiel par semaine
     * Chaque equipe a des jours differents pour l alternance
     */
    private List<Integer> genererJoursTelettravail(Random random, int indexEquipe, int totalEquipes) {
        // Tous les jours ouvrables possibles
        List<Integer> joursPossibles = new ArrayList<>();
        joursPossibles.add(LUNDI);
        joursPossibles.add(MARDI);
        joursPossibles.add(MERCREDI);
        joursPossibles.add(JEUDI);
        joursPossibles.add(VENDREDI);

        // Pour assurer l alternance entre equipes, on utilise un decalage
        int seed = random.nextInt(1000) + indexEquipe * 100;
        Random equipeRandom = new Random(seed);

        // Trier les jours aleatoirement
        Collections.shuffle(joursPossibles, equipeRandom);

        // Prendre les 2 premiers jours (teletravail)
        List<Integer> joursTelettravail = joursPossibles.subList(0, 2);

        // Trier pour avoir un ordre coherent
        Collections.sort(joursTelettravail);

        return joursTelettravail;
    }

    /**
     * Recupere le planning d un employe pour un mois specifique
     */
    public List<PlanningMensuel> getPlanningUtilisateur(Long userId, int annee, int mois) {
        return planningRepository.findByUserIdAndAnneeAndMois(userId, annee, mois);
    }

    /**
     * Recupere le planning d une equipe pour un mois specifique
     */
    public List<PlanningMensuel> getPlanningEquipe(String equipe, int annee, int mois) {
        return planningRepository.findByEquipeAndAnneeAndMois(equipe, annee, mois);
    }

    /**
     * Recupere le planning du mois en cours pour un utilisateur
     */
    public List<PlanningMensuel> getPlanningMoisEnCours(Long userId) {
        LocalDate now = LocalDate.now();
        return planningRepository.findByUserIdAndAnneeAndMois(userId, now.getYear(), now.getMonthValue());
    }

    /**
     * Calcule les statistiques du mois pour un utilisateur
     */
    public Map<String, Object> getStatistiquesMois(Long userId, int annee, int mois) {
        List<PlanningMensuel> plannings = planningRepository.findByUserIdAndAnneeAndMois(userId, annee, mois);

        int joursTeletravail = 0;
        int joursPresentiel = 0;
        int joursConge = 0;
        int joursWeekend = 0;

        for (PlanningMensuel p : plannings) {
            if (p.getTypeJour() == TypeJour.TELETRAVAIL) {
                joursTeletravail++;
            } else if (p.getTypeJour() == TypeJour.PRESENTIEL) {
                joursPresentiel++;
            } else if (p.getTypeJour() == TypeJour.CONGE) {
                joursConge++;
            } else if (p.getTypeJour() == TypeJour.WEEKEND) {
                joursWeekend++;
            }
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("annee", annee);
        stats.put("mois", mois);
        stats.put("joursTeletravail", joursTeletravail);
        stats.put("joursPresentiel", joursPresentiel);
        stats.put("joursConge", joursConge);
        stats.put("joursWeekend", joursWeekend);
        stats.put("totalJours", plannings.size());

        return stats;
    }

    /**
     * Recupere les jours de teletravail de l equipe pour le mois
     */
    public Map<String, Object> getJoursTelettravailEquipe(String equipe, int annee, int mois) {
        List<PlanningMensuel> plannings = planningRepository.findByEquipeAndAnneeAndMois(equipe, annee, mois);

        Set<String> joursSemaineTelettravail = new HashSet<>();
        for (PlanningMensuel p : plannings) {
            if (p.getTypeJour() == TypeJour.TELETRAVAIL) {
                String jour = p.getDateJour().getDayOfWeek().name();
                joursSemaineTelettravail.add(jour);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("equipe", equipe);
        result.put("annee", annee);
        result.put("mois", mois);
        result.put("joursSemaine", joursSemaineTelettravail);

        return result;
    }
}
