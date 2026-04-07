package com.example.demo.services;

import com.example.demo.Entity.*;
import com.example.demo.Repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Optional;

/**
 * Composant d'initialisation des données au démarrage de l'application.
 * Effectue les réparations nécessaires et crée les comptes de test essentiels.
 */
@Component
public class DataInitializer {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private ConfigurationAppService configurationAppService;

    @Autowired
    private SoldeCongeService soldeCongeService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private AuthentificationRepository authentificationRepository;

    @Autowired
    private TypeCongeRepository typeCongeRepository;

    /**
     * S'exécute dès que l'application est prête.
     * Déclenche les mécanismes de "réparation" et d'initialisation des données.
     */
    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        logger.info("🛠️ Démarrage de la phase d'initialisation et de réparation des données...");

        try {
            // 1. Initialiser les Rôles
            initRoles();

            // 2. Initialiser les Types de Congés
            initTypeConges();

            // 3. Créer les comptes de test (Admin, Chef, Employé)
            initTestUsers();

            // 4. Débloquer le télétravail
            configurationAppService.enableTeletravailForce();
            logger.info("✅ Module Télétravail : Activation forcée effectuée.");

            // 5. Réparer les soldes de congés existants
            soldeCongeService.repairAllBalances();
            logger.info("✅ Soldes de congés : Réparation terminée (25j CP par défaut).");

            logger.info("🚀 Réparation et initialisation terminées avec succès.");
        } catch (Exception e) {
            logger.error("❌ Erreur lors de l'initialisation des données : {}", e.getMessage(), e);
        }
    }

    private void initRoles() {
        createRoleIfMissing("ADMINISTRATEUR", "Accès total à l'administration");
        createRoleIfMissing("CHEF_DE_PROJET", "Gestion des équipes et validation");
        createRoleIfMissing("EMPLOYE", "Accès standard collaborateur");
    }

    private void createRoleIfMissing(String nom, String desc) {
        if (!roleRepository.existsByNom(nom)) {
            Role role = new Role();
            role.setNom(nom);
            role.setDescription(desc);
            roleRepository.save(role);
            logger.info("➕ Rôle créé : {}", nom);
        }
    }

    private void initTypeConges() {
        ensureTypeConge("CP", "Congés Payés", "Congés payés annuels", 30);
        ensureTypeConge("RTT", "RTT", "Réduction du Temps de Travail", 12);
        ensureTypeConge("MAL", "Congé Maladie", "Congé maladie", 90);
        ensureTypeConge("EXC", "Congé Exceptionnel", "Congé exceptionnel", 5);
        ensureTypeConge("CSS", "Congé Sans Solde", "Congé sans solde", 30);
    }

    private void ensureTypeConge(String code, String libelle, String description, int dureeMax) {
        if (!typeCongeRepository.existsByCode(code)) {
            TypeConge tc = new TypeConge();
            tc.setCode(code);
            tc.setLibelle(libelle);
            tc.setDescription(description);
            tc.setDureeMax(dureeMax);
            tc.setActif(true);
            typeCongeRepository.save(tc);
            logger.info("➕ Type congé créé : {}", code);
        }
    }

    private void initTestUsers() {
        createTestUser("admin@test.com", "Admin", "Fondative", "ADMINISTRATEUR", "Direction");
        createTestUser("chef@test.com", "Chef", "Projet", "CHEF_DE_PROJET", "Equipe A");
        createTestUser("employe@test.com", "Employe", "Standard", "EMPLOYE", "Equipe A");
    }

    private void createTestUser(String email, String prenom, String nom, String roleNom, String equipe) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            User user = new User();
            user.setEmail(email);
            user.setPrenom(prenom);
            user.setNom(nom);
            user.setMotDePasse("password123"); // Mot de passe clair pour démo
            user.setEquipe(equipe);
            user.setActif(true);

            // Assigner le rôle direct
            Optional<Role> roleOpt = roleRepository.findByNom(roleNom);
            roleOpt.ifPresent(user::setRole);

            // Sauvegarder l'utilisateur d'abord
            User savedUser = userRepository.save(user);

            // Créer l'entité d'authentification liée
            Authentification auth = new Authentification();
            auth.setProvider("local");
            auth.setProviderId(email);
            auth.setUser(savedUser);
            auth.setRoles(new ArrayList<>());
            
            // Assigner le rôle à l'authentification (utilisé par LoginController)
            roleOpt.ifPresent(r -> auth.getRoles().add(r));
            
            Authentification savedAuth = authentificationRepository.save(auth);
            
            // Lier l'auth à l'user
            savedUser.setAuthentification(savedAuth);
            userRepository.save(savedUser);

            // Initialiser les soldes
            soldeCongeService.initialiserSoldesPourNouvelEmploye(savedUser);

            logger.info("👤 Utilisateur de test créé : {} ({})", email, roleNom);
        }
    }
}
