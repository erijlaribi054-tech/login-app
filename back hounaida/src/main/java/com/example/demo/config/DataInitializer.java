package com.example.demo.config;

import com.example.demo.Entity.Authentification;
import com.example.demo.Entity.Role;
import com.example.demo.Entity.TypeConge;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.AuthentificationRepository;
import com.example.demo.Repositories.RoleRepository;
import com.example.demo.Repositories.TypeCongeRepository;
import com.example.demo.Repositories.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner seedAuthData(
            RoleRepository roleRepository,
            UserRepository userRepository,
            AuthentificationRepository authentificationRepository,
            TypeCongeRepository typeCongeRepository
    ) {
        return args -> {
            ensureTypeConge(typeCongeRepository, "CP", "Conges payes", "Conges payes annuels", 25);
            ensureTypeConge(typeCongeRepository, "RTT", "RTT", "Reduction du temps de travail", 10);
            ensureTypeConge(typeCongeRepository, "MAL", "Conge maladie", "Conge maladie", 90);
            ensureTypeConge(typeCongeRepository, "EXC", "Conge exceptionnel", "Conge exceptionnel", 5);
            ensureTypeConge(typeCongeRepository, "CSS", "Conge sans solde", "Conge sans solde", 30);
            ensureTypeConge(typeCongeRepository, "PAR", "Conge parental", "Conge parental", 365);
            ensureTypeConge(typeCongeRepository, "MAT", "Conge maternite", "Congé d'accouchement maternel", 112);

            ensureUserWithRole(
                    "admin@test.com",
                    "Admin",
                    "System",
                    "password123",
                    "ADMINISTRATEUR",
                    roleRepository,
                    userRepository,
                    authentificationRepository
            );
            ensureUserWithRole(
                    "chef@test.com",
                    "Chef",
                    "Projet",
                    "password123",
                    "CHEF_DE_PROJET",
                    roleRepository,
                    userRepository,
                    authentificationRepository
            );
            ensureUserWithRole(
                    "employe@test.com",
                    "Employe",
                    "Standard",
                    "password123",
                    "EMPLOYE",
                    roleRepository,
                    userRepository,
                    authentificationRepository
            );
        };
    }

    private void ensureTypeConge(
            TypeCongeRepository typeCongeRepository,
            String code,
            String libelle,
            String description,
            int dureeMax
    ) {
        TypeConge typeConge = typeCongeRepository.findByCode(code).orElseGet(() -> {
            TypeConge created = new TypeConge();
            created.setCode(code);
            return created;
        });

        typeConge.setLibelle(libelle);
        typeConge.setDescription(description);
        typeConge.setDureeMax(dureeMax);
        typeConge.setActif(true);
        typeCongeRepository.save(typeConge);
    }

    private void ensureUserWithRole(
            String email,
            String nom,
            String prenom,
            String password,
            String roleName,
            RoleRepository roleRepository,
            UserRepository userRepository,
            AuthentificationRepository authentificationRepository
    ) {
        Role role = roleRepository.findByNom(roleName)
                .orElseGet(() -> {
                    Role newRole = new Role();
                    newRole.setNom(roleName);
                    newRole.setDescription("Default role: " + roleName);
                    return roleRepository.save(newRole);
                });

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setNom(nom);
            newUser.setPrenom(prenom);
            newUser.setMotDePasse(password);
            newUser.setActif(true);
            return userRepository.save(newUser);
        });

        if (user.getMotDePasse() == null || user.getMotDePasse().isBlank()) {
            user.setMotDePasse(password);
        }

        if (user.getActif() == null || !user.getActif()) {
            user.setActif(true);
        }

        Authentification auth = user.getAuthentification();
        if (auth == null) {
            Optional<Authentification> authOpt =
                    authentificationRepository.findByProviderAndProviderId("local", email);
            auth = authOpt.orElseGet(() -> {
                Authentification created = new Authentification();
                created.setProvider("local");
                created.setProviderId(email);
                created.setRoles(new ArrayList<>());
                created.setPermissions(new ArrayList<>());
                return authentificationRepository.save(created);
            });
        }

        if (auth.getId() != null) {
            auth = authentificationRepository.findByIdWithRoles(auth.getId()).orElse(auth);
        }

        List<Role> roles = auth.getRoles();
        if (roles == null) {
            roles = new ArrayList<>();
            auth.setRoles(roles);
        }
        if (roles.stream().noneMatch(r -> roleName.equalsIgnoreCase(r.getNom()))) {
            roles.add(role);
        }

        auth.setUser(user);
        user.setAuthentification(auth);
        user.setRole(role);

        authentificationRepository.save(auth);
        userRepository.save(user);
    }
}
