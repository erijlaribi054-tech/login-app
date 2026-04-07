package com.example.demo.services;

import com.example.demo.Entity.*;
import com.example.demo.Repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Service de gestion des soldes de congés.
 * 
 * - Calcul mensuel automatique (cron le 1er de chaque mois)
 * - Déduction lors de la validation d'une demande
 * - Initialisation des soldes pour les nouveaux utilisateurs
 */
@Service
@Transactional
public class SoldeCongeService {

    @Autowired
    private SoldeCongeRepository soldeCongeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TypeCongeRepository typeCongeRepository;

    @Autowired
    private ConfigurationAppRepository configurationAppRepository;

    // -----------------------------------------------------------------------
    // LECTURE
    // -----------------------------------------------------------------------

    /** Récupérer tous les soldes d'un utilisateur pour l'année courante */
    public List<SoldeConge> getSoldesByUser(Long userId) {
        int annee = LocalDate.now().getYear();
        return soldeCongeRepository.findByUserIdAndAnnee(userId, annee);
    }

    /** Récupérer le solde pour un type de congé spécifique */
    public Optional<SoldeConge> getSoldeByUserAndType(Long userId, Long typeCongeId) {
        int annee = LocalDate.now().getYear();
        return soldeCongeRepository.findByUserIdAndTypeCongeIdAndAnnee(userId, typeCongeId, annee);
    }

    /** Récupérer le solde restant pour un type de congé */
    public double getSoldeRestant(Long userId, Long typeCongeId) {
        return getSoldeByUserAndType(userId, typeCongeId)
                .map(SoldeConge::getSoldeRestant)
                .orElse(0.0);
    }

    // -----------------------------------------------------------------------
    // ALGORITHME D'ACQUISITION MENSUELLE (CRON)
    //
    // Règles :
    //   - Congés payés (CP) : +1,67 jours/mois (configurable)
    //   - RTT : attribués en une fois au 1er janvier
    //   - Autres types : pas d'acquisition automatique
    // -----------------------------------------------------------------------

    /**
     * Job automatique : s'exécute le 1er de chaque mois à 06:00.
     * Ajoute le quota mensuel de congés payés à chaque employé actif.
     */
    @Scheduled(cron = "0 0 6 1 * ?")
    public void calculerSoldesMensuels() {
        LocalDate today = LocalDate.now();
        int annee = today.getYear();
        int mois   = today.getMonthValue();

        // Récupérer la configuration
        ConfigurationApp config = getConfiguration();
        double joursAcquisCP = config.getJoursAcquisParMoisCP();

        // Code du type "Congés payés"
        Optional<TypeConge> optCP = typeCongeRepository.findByCode("CP");
        if (optCP.isEmpty()) return;
        TypeConge typeCP = optCP.get();

        // Pour chaque utilisateur actif, ajouter le quota
        List<User> employes = userRepository.findAll().stream()
                .filter(u -> Boolean.TRUE.equals(u.getActif()))
                .toList();

        for (User employe : employes) {
            SoldeConge solde = getOrCreateSolde(employe, typeCP, annee);
            // Plafonner à 25 jours acquis max (dureeMax du type)
            double newSolde = Math.min(solde.getSoldeAcquis() + joursAcquisCP, typeCP.getDureeMax());
            solde.setSoldeAcquis(newSolde);
            soldeCongeRepository.save(solde);
        }

        // Au 1er janvier : initialiser les RTT pour l'année
        if (mois == 1) {
            initierRttAnnuel(annee, config);
        }
    }

    /**
     * Initialise les soldes RTT pour tous les employés actifs au 1er janvier.
     */
    private void initierRttAnnuel(int annee, ConfigurationApp config) {
        Optional<TypeConge> optRTT = typeCongeRepository.findByCode("RTT");
        if (optRTT.isEmpty()) return;
        TypeConge typeRTT = optRTT.get();

        List<User> employes = userRepository.findAll().stream()
                .filter(u -> Boolean.TRUE.equals(u.getActif()))
                .toList();

        for (User employe : employes) {
            Optional<SoldeConge> existant =
                    soldeCongeRepository.findByUserIdAndTypeCongeIdAndAnnee(employe.getId(), typeRTT.getId(), annee);
            if (existant.isEmpty()) {
                SoldeConge soldeRTT = new SoldeConge(employe, typeRTT, annee);
                soldeRTT.setSoldeAcquis((double) config.getJoursRttAnnuel());
                soldeCongeRepository.save(soldeRTT);
            }
        }
    }

    // -----------------------------------------------------------------------
    // DÉDUCTION (appelée par DemandeCongeService lors de la validation)
    // -----------------------------------------------------------------------

    /**
     * Déduit le nombre de jours d'un solde lors de la validation d'une demande.
     * Ne déduit que pour les types ayant un quota annuel (CP, RTT).
     */
    public void deduireSolde(Long userId, Long typeCongeId, double jours) {
        int annee = LocalDate.now().getYear();
        Optional<SoldeConge> optSolde =
                soldeCongeRepository.findByUserIdAndTypeCongeIdAndAnnee(userId, typeCongeId, annee);

        if (optSolde.isPresent()) {
            SoldeConge solde = optSolde.get();
            double nouveauUtilise = solde.getSoldeUtilise() + jours;
            solde.setSoldeUtilise(Math.min(nouveauUtilise, solde.getSoldeAcquis()));
            soldeCongeRepository.save(solde);
        }
    }

    /**
     * Recrédite le solde si une demande validée est annulée.
     */
    public void recréditerSolde(Long userId, Long typeCongeId, double jours) {
        int annee = LocalDate.now().getYear();
        Optional<SoldeConge> optSolde =
                soldeCongeRepository.findByUserIdAndTypeCongeIdAndAnnee(userId, typeCongeId, annee);

        if (optSolde.isPresent()) {
            SoldeConge solde = optSolde.get();
            double nouveauUtilise = Math.max(0.0, solde.getSoldeUtilise() - jours);
            solde.setSoldeUtilise(nouveauUtilise);
            soldeCongeRepository.save(solde);
        }
    }

    // -----------------------------------------------------------------------
    // INITIALISATION (nouvel employé)
    // -----------------------------------------------------------------------

    /**
     * Initialise les soldes pour un nouvel employé (appelé lors de la création).
     * Calcule un solde pro-rata en fonction du mois d'entrée.
     */
    public void initialiserSoldesPourNouvelEmploye(User employe) {
        int annee = LocalDate.now().getYear();
        int moisCourant = LocalDate.now().getMonthValue();
        ConfigurationApp config = getConfiguration();

        // CP : pro-rata des mois restants (ou minimum de 25j pour débloquer)
        typeCongeRepository.findByCode("CP").ifPresent(typeCP -> {
            SoldeConge soldeCP = getOrCreateSolde(employe, typeCP, annee);
            // Si le solde est 0 ou très bas, on met le défaut débloqué (25j)
            if (soldeCP.getSoldeAcquis() < 20.0) {
                soldeCP.setSoldeAcquis(25.0);
                soldeCongeRepository.save(soldeCP);
            }
        });

        // RTT : pro-rata
        typeCongeRepository.findByCode("RTT").ifPresent(typeRTT -> {
            SoldeConge soldeRTT = getOrCreateSolde(employe, typeRTT, annee);
            if (soldeRTT.getSoldeAcquis() == 0.0) {
                double moisRestants = 13 - moisCourant;
                double soldeProRata = Math.round((moisRestants / 12.0) * config.getJoursRttAnnuel() * 100.0) / 100.0;
                soldeRTT.setSoldeAcquis(soldeProRata > 0 ? soldeProRata : 10.0);
                soldeCongeRepository.save(soldeRTT);
            }
        });
    }

    /**
     * Répare les soldes de TOUS les utilisateurs actifs.
     * Force le CP à 25 jours si inférieur à ce seuil.
     */
    public void repairAllBalances() {
        List<User> employes = userRepository.findAll().stream()
                .filter(u -> Boolean.TRUE.equals(u.getActif()))
                .toList();
        
        for (User employe : employes) {
            initialiserSoldesPourNouvelEmploye(employe);
        }
    }

    /** Forcer le recalcul pour un utilisateur (utile pour admin) */
    public List<SoldeConge> recalculerSoldesUtilisateur(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        initialiserSoldesPourNouvelEmploye(user);
        return getSoldesByUser(userId);
    }

    // -----------------------------------------------------------------------
    // HELPERS
    // -----------------------------------------------------------------------

    private SoldeConge getOrCreateSolde(User user, TypeConge typeConge, Integer annee) {
        return soldeCongeRepository
                .findByUserIdAndTypeCongeIdAndAnnee(user.getId(), typeConge.getId(), annee)
                .orElseGet(() -> {
                    SoldeConge s = new SoldeConge(user, typeConge, annee);
                    return soldeCongeRepository.save(s);
                });
    }

    private ConfigurationApp getConfiguration() {
        return configurationAppRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> {
                    ConfigurationApp defaultConfig = new ConfigurationApp();
                    return configurationAppRepository.save(defaultConfig);
                });
    }
}
