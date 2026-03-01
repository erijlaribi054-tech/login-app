package com.example.demo.services;

import com.example.demo.Entity.SoldeConge;
import com.example.demo.Entity.TypeConge;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.SoldeCongeRepository;
import com.example.demo.Repositories.TypeCongeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class SoldeCongeService {

    private final SoldeCongeRepository soldeCongeRepository;
    private final TypeCongeRepository typeCongeRepository;

    // Nombre de jours par type de congé
    private static final double CONGE_PAYE_PAR_MOIS = 2.0; // 24 jours/an
    private static final double MALADIE_PAR_AN = 5.0;
    private static final double MATERNITE_PAR_AN = 112.0; // 16 semaines
    private static final double PATERNITE_PAR_AN = 28.0; // 4 semaines
    private static final double SANS_SOLDE_PAR_AN = 0.0; // Sur demande
    private static final double EXCEPTIONNEL_PAR_AN = 3.0;

    public List<SoldeConge> getSoldesByUser(User user) {
        return soldeCongeRepository.findByUser(user);
    }

    public List<SoldeConge> getSoldesByUserAndAnnee(User user, int annee) {
        return soldeCongeRepository.findByUserAndAnnee(user, annee);
    }

    public Optional<SoldeConge> getSoldeByType(User user, TypeConge typeConge, int annee) {
        return soldeCongeRepository.findByUserAndTypeCongeAndAnnee(user, typeConge, annee);
    }

    public SoldeConge save(SoldeConge soldeConge) {
        return soldeCongeRepository.save(soldeConge);
    }

    /**
     * Utilise des jours de congé
     * @return true si succès, false si solde insuffisant
     */
    public boolean utiliserJours(User user, TypeConge typeConge, double jours) {
        int anneeCourante = LocalDate.now().getYear();
        
        Optional<SoldeConge> optSolde = getSoldeByType(user, typeConge, anneeCourante);
        
        if (optSolde.isEmpty()) {
            return false;
        }
        
        SoldeConge solde = optSolde.get();
        
        // Vérifier le code du type de congé
        String code = typeConge.getCode();
        if ("MALADIE".equals(code) || "MATERNITE".equals(code) || "PATERNITE".equals(code)) {
            // Ces congés n'ont pas de limite stricte
            solde.utiliserJour(jours);
            return true;
        }
        
        // Pour les autres congés, vérifier le solde
        if (solde.getJoursRestants() >= jours) {
            solde.utiliserJour(jours);
            return true;
        }
        
        return false;
    }

    /**
     * Réintègre des jours de congé (en cas d'annulation)
     */
    public void reintegrerJours(User user, TypeConge typeConge, double jours) {
        int anneeCourante = LocalDate.now().getYear();
        
        Optional<SoldeConge> optSolde = getSoldeByType(user, typeConge, anneeCourante);
        
        if (optSolde.isPresent()) {
            optSolde.get().reintegrerJour(jours);
        }
    }

    /**
     * Réinitialise les soldes au début de chaque année
     */
    public void reinitialiserSoldesAnnuels(User user, int nouvelleAnnee) {
        List<TypeConge> typesConge = typeCongeRepository.findAll();
        
        for (TypeConge typeConge : typesConge) {
            Optional<SoldeConge> optSolde = getSoldeByType(user, typeConge, nouvelleAnnee);
            
            double nouveauxJours = getJoursInitiauxParType(typeConge.getCode());
            
            if (optSolde.isPresent()) {
                // Mettre à jour l'année
                SoldeConge existingSolde = optSolde.get();
                existingSolde.setAnnee(nouvelleAnnee);
                existingSolde.reinitialiser(nouveauxJours);
            } else {
                // Créer un nouveau solde
                SoldeConge nouveauSolde = new SoldeConge(user, typeConge, nouveauxJours, nouvelleAnnee);
                nouveauSolde.setDerniereMiseAJour(LocalDateTime.now());
                soldeCongeRepository.save(nouveauSolde);
            }
        }
    }

    /**
     * Initialise les soldes pour un nouvel utilisateur
     */
    public void initialiserSoldesUtilisateur(User user) {
        int anneeCourante = LocalDate.now().getYear();
        List<TypeConge> typesConge = typeCongeRepository.findAll();
        
        for (TypeConge typeConge : typesConge) {
            double joursInitiaux = getJoursInitiauxParType(typeConge.getCode());
            SoldeConge nouveauSolde = new SoldeConge(user, typeConge, joursInitiaux, anneeCourante);
            nouveauSolde.setDerniereMiseAJour(LocalDateTime.now());
            soldeCongeRepository.save(nouveauSolde);
        }
    }

    private double getJoursInitiauxParType(String codeTypeConge) {
        switch (codeTypeConge) {
            case "CONGE_PAYE":
                return CONGE_PAYE_PAR_MOIS * 12; // 24 jours
            case "MALADIE":
                return MALADIE_PAR_AN;
            case "MATERNITE":
                return MATERNITE_PAR_AN;
            case "PATERNITE":
                return PATERNITE_PAR_AN;
            case "SANS_SOLDE":
                return SANS_SOLDE_PAR_AN;
            case "EXCEPTIONNEL":
                return EXCEPTIONNEL_PAR_AN;
            default:
                return 0;
        }
    }
}