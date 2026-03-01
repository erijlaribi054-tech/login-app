package com.example.demo.services;

import com.example.demo.Entity.SoldeConge;
import com.example.demo.Entity.TypeConge;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.SoldeCongeRepository;
import com.example.demo.Repositories.TypeCongeRepository;
import com.example.demo.Repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SoldeService {

    @Autowired
    private SoldeCongeRepository soldeCongeRepository;

    @Autowired
    private TypeCongeRepository typeCongeRepository;

    @Autowired
    private UserRepository userRepository;

    // Configuration des soldes par type de congé
    private static final double JOURS_CONGE_MALADIE_PAR_AN = 5.0;
    private static final double JOURS_CONGE_EXCEPTIONNEL_PAR_AN = 5.0;
    private static final double JOURS_CONGE_PAYE_PAR_MOIS = 2.5;

    /**
     * Initialiser les soldes pour un nouvel utilisateur
     */
    @Transactional
    public void initialiserSoldesPourUtilisateur(User user) {
        int anneeActuelle = LocalDate.now().getYear();

        // Congé maladie - reset annuel
        creerOuMettreAJourSolde(user, "MAL", JOURS_CONGE_MALADIE_PAR_AN, anneeActuelle, true);

        // Congé exceptionnel - reset annuel
        creerOuMettreAJourSolde(user, "EXC", JOURS_CONGE_EXCEPTIONNEL_PAR_AN, anneeActuelle, true);

        // Congé payé - accumulé mensuellement
        creerOuMettreAJourSolde(user, "CP", 0.0, anneeActuelle, false);

        // RTT
        creerOuMettreAJourSolde(user, "RTT", 0.0, anneeActuelle, false);
    }

    private void creerOuMettreAJourSolde(User user, String codeType, Double soldeInitial, Integer annee, Boolean resetAuto) {
        Optional<TypeConge> typeOpt = typeCongeRepository.findByCode(codeType);
        if (typeOpt.isPresent()) {
            TypeConge typeConge = typeOpt.get();
            
            // Vérifier si un solde existe déjà pour cette année
            Optional<SoldeConge> existingSolde =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                    user.getId(), codeType, annee);

            if (existingSolde.isEmpty()) {
                SoldeConge nouveauSolde = new SoldeConge(user, typeConge, anneeActuelle);
                nouveauSolde.setSoldeTotal(soldeInitial);
                nouveauSolde.setSoldeRestant(soldeInitial);
                nouveauSolde.setSoldeUtilise(0.0);
                nouveauSolde.setAnnee(annee);
                nouveauSolde.setResetAuto(resetAuto);
                nouveauSolde.setDerniereMiseAJour(LocalDateTime.now());
                soldeCongeRepository.save(nouveauSolde);
            }
        }
    }

    /**
     * Vérifier si l'utilisateur a assez de solde pour une demande de congé
     */
    public boolean verifierSoldeSuffisant(Long userId, String typeCongeCode, Double joursDemandés) {
        int anneeActuelle = LocalDate.now().getYear();
        
        Optional<SoldeConge> soldeOpt =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                userId, typeCongeCode, anneeActuelle);

        if (soldeOpt.isEmpty()) {
            return false;
        }

        SoldeConge solde = soldeOpt.get();
        return solde.getSoldeRestant() >= joursDemandés;
    }

    /**
     * Utiliser le solde après validation d'une demande de congé
     */
    @Transactional
    public void utiliserSolde(Long userId, String typeCongeCode, Double jours) {
        int anneeActuelle = LocalDate.now().getYear();
        
        Optional<SoldeConge> soldeOpt =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                userId, typeCongeCode, anneeActuelle);

        if (soldeOpt.isPresent()) {
            SoldeConge solde = soldeOpt.get();
            try {
                solderemer(jours);
            } catch (RuntimeException e) {
                throw new RuntimeException("Solde insuffisant pour ce type de congé");
            }
        } else {
            throw new RuntimeException("Aucun solde trouvé pour ce type de congé");
        }
    }

    /**
     * Restaurer le solde en cas d'annulation ou de refus de demande
     */
    @Transactional
    public void restaurerSolde(Long userId, String typeCongeCode, Double jours) {
        int anneeActuelle = LocalDate.now().getYear();
        
        Optional<SoldeConge> soldeOpt =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                userId, typeCongeCode, anneeActuelle);

        if (soldeOpt.isPresent()) {
            SoldeConge solde =soldeOpt.get();
            solderestaurer(jours);
        }
    }

    /**
     * Obtenir les soldes d'un utilisateur pour l'année en cours
     */
    public List<SoldeConge> getSoldesUtilisateur(Long userId) {
        int anneeActuelle = LocalDate.now().getYear();
        return soldeCongeRepository.findByUserIdAndAnnee(userId, anneeActuelle);
    }

    /**
     * Obtenir un solde spécifique
     */
    public Optional<SoldeConge> getSolde(Long userId, String typeCongeCode) {
        int anneeActuelle = LocalDate.now().getYear();
        return soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(userId, typeCongeCode, anneeActuelle);
    }

    /**
     * Reset annuel des soldes (tâche planifiée)
     * S'exécute le 1er janvier de chaque année à 00:00
     */
    @Scheduled(cron = "0 0 0 1 1 ?")
    @Transactional
    public void resetSoldesAnnuels() {
        int nouvelleAnnee = LocalDate.now().getYear();
        
        // Reset maladie et exceptionnel
        List<User> utilisateurs = userRepository.findAll();
        
        for (User user : utilisateurs) {
            // Congé maladie
            Optional<SoldeConge> maladieOpt =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                    user.getId(), "MAL", nouvelleAnnee - 1);
            if (maladieOpt.isPresent()) {
                SoldeConge maladie = maladieOpt.get();
                if (maladie.getResetAuto()) {
                    maladie.reinitialiser(JOURS_CONGE_MALADIE_PAR_AN);
                    maladie.setAnnee(nouvelleAnnee);
                    soldeCongeRepository.save(maladie);
                }
            }

            // Congé exceptionnel
            Optional<SoldeConge> exceptionnelOpt =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                    user.getId(), "EXC", nouvelleAnnee - 1);
            if (exceptionnelOpt.isPresent()) {
                SoldeConge exceptionnel = exceptionnelOpt.get();
                if (exceptionnel.getResetAuto()) {
                    exceptionnel.reinitialiser(JOURS_CONGE_EXCEPTIONNEL_PAR_AN);
                    exceptionnel.setAnnee(nouvelleAnnee);
                    soldeCongeRepository.save(exceptionnel);
                }
            }
        }
    }

    /**
     * Accumulation mensuelle des congés payés
     * S'exécute le 1er jour de chaque mois
     */
    @Scheduled(cron = "0 0 0 1 * ?")
    @Transactional
    public void ajouterCongesPayesMensuels() {
        int anneeActuelle = LocalDate.now().getYear();
        
        List<User> utilisateurs = userRepository.findAll();
        
        for (User user : utilisateurs) {
            Optional<SoldeConge> cpOpt =soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(
                    user.getId(), "CP", anneeActuelle);
            
            if (cpOpt.isPresent()) {
                SoldeConge cp = cpOpt.get();
                cp.ajouter(JOURS_CONGE_PAYE_PAR_MOIS);
                cp.setAnnee(anneeActuelle);
                soldeCongeRepository.save(cp);
            } else {
                // Créer le solde si inexistant
                Optional<TypeConge> typeOpt = typeCongeRepository.findByCode("CP");
                if (typeOpt.isPresent()) {
                    SoldeConge nouveauSolde = new SoldeConge(user, typeOpt.get(), JOURS_CONGE_PAYE_PAR_MOIS, anneeActuelle);
                    nouveauSolde.setSoldeRestant(JOURS_CONGE_PAYE_PAR_MOIS);
                    nouveauSolde.setResetAuto(false);
                    nouveauSolde.setDerniereMiseAJour(LocalDateTime.now());
                    soldeCongeRepository.save(nouveauSolde);
                }
            }
        }
    }

    /**
     * Créer les soldes pour une nouvelle année si inexistants
     */
    @Transactional
    public void creerSoldesNouvelleAnnee(int nouvelleAnnee) {
        List<User> utilisateurs = userRepository.findAll();
        
        for (User user : utilisateurs) {
            // Congé maladie
            if (soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(user.getId(), "MAL", nouvelleAnnee).isEmpty()) {
                Optional<TypeConge> typeOpt = typeCongeRepository.findByCode("MAL");
                if (typeOpt.isPresent()) {
                    SoldeConge nouveauSolde = new SoldeConge(user, typeOpt.get(), JOURS_CONGE_MALADIE_PAR_AN, nouvelleAnnee);
                    nouveauSolde.setResetAuto(true);
                    nouveauSolde.setDerniereMiseAJour(LocalDateTime.now());
                    soldeCongeRepository.save(nouveauSolde);
                }
            }

            // Congé exceptionnel
            if (soldeCongeRepository.findByUserIdAndTypeCongeCodeAndAnnee(user.getId(), "EXC", nouvelleAnnee).isEmpty()) {
                Optional<TypeConge> typeOpt = typeCongeRepository.findByCode("EXC");
                if (typeOpt.isPresent()) {
                    SoldeConge nouveauSolde = new SoldeConge(user, typeOpt.get(), JOURS_CONGE_EXCEPTIONNEL_PAR_AN, nouvelleAnnee);
                    nouveauSolde.setResetAuto(true);
                    nouveauSolde.setDerniereMiseAJour(LocalDateTime.now());
                    soldeCongeRepository.save(nouveauSolde);
                }
            }
        }
    }
}
