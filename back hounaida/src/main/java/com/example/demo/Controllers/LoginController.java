package com.example.demo.Controllers;

import com.example.demo.Entity.Authentification;
import com.example.demo.Entity.Role;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.RoleRepository;
import com.example.demo.Repositories.UserRepository;
import com.example.demo.services.AuthentificationService;
import com.example.demo.services.NotificationService;
import com.example.demo.services.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class LoginController {

    private static final Logger log = LoggerFactory.getLogger(LoginController.class);

    @Autowired
    private UserService userService;

    @Autowired
    private AuthentificationService authentificationService;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody(required = false) Map<String, String> credentials) {
        if (credentials == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Le corps de la requete est requis"));
        }

        String email = credentials.get("email");
        String password = credentials.get("password");
        if (email != null) {
            email = email.trim();
        }

        if (email == null || email.isEmpty() || password == null || password.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Email et mot de passe sont requis"));
        }

        try {
            Optional<User> userOpt = userService.getUserByEmailWithAuthAndRoles(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();

                if (user.getActif() != null && !user.getActif()) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(Map.of("error", "Votre compte est desactive. Veuillez contacter l'administrateur."));
                }

                if (isPasswordValid(user, password)) {
                    String roleName = resolveUserRoleFromUser(user);
                    Map<String, Object> response = new HashMap<>();
                    response.put("token", "jwt-token-" + user.getId() + "-" + System.currentTimeMillis());
                    response.put("user", Map.of(
                            "id", user.getId(),
                            "email", user.getEmail() != null ? user.getEmail() : "",
                            "nom", user.getNom() != null ? user.getNom() : "",
                            "prenom", user.getPrenom() != null ? user.getPrenom() : "",
                            "role", roleName
                    ));
                    return ResponseEntity.ok(response);
                }
            }
        } catch (Exception e) {
            log.error("Echec technique lors de la tentative de login pour {}", email, e);
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("error", "Service d'authentification temporairement indisponible"));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Email ou mot de passe incorrect"));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> userData) {
        String email = userData.get("email");
        String password = userData.get("password");
        String nom = userData.get("nom");
        String prenom = userData.get("prenom");
        String role = userData.get("role");
        String equipe = userData.get("equipe");

        if (email == null || email.isEmpty() || password == null || password.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Email et mot de passe sont requis"));
        }

        Optional<User> existingUser = userService.getUserByEmail(email);
        if (existingUser.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Un utilisateur avec cet email existe deja"));
        }

        User newUser = new User();
        newUser.setEmail(email);
        newUser.setMotDePasse(password);
        newUser.setNom(nom != null ? nom : "");
        newUser.setPrenom(prenom != null ? prenom : "");
        newUser.setEquipe(equipe);
        newUser.setActif(true);

        User created = userService.createUser(newUser);

        String roleName = mapRoleName(role);
        Role roleEntity = roleRepository.findByNom(roleName)
                .orElseGet(() -> {
                    Role newRole = new Role();
                    newRole.setNom(roleName);
                    newRole.setDescription("Auto-created role");
                    return roleRepository.save(newRole);
                });

        Authentification auth = new Authentification();
        auth.setProvider("local");
        auth.setProviderId(email);
        auth.setUser(created);

        Authentification createdAuth = authentificationService.saveAuthentification(auth);
        authentificationService.addRole(createdAuth.getId(), roleEntity.getId());

        created.setAuthentification(createdAuth);
        created.setRole(roleEntity);
        userRepository.save(created);

        notifyAdminsAndChefsForNewUser(created, roleName);

        Map<String, Object> response = new HashMap<>();
        response.put("token", "jwt-token-" + created.getId());
        response.put("user", Map.of(
                "id", created.getId(),
                "email", created.getEmail() != null ? created.getEmail() : "",
                "nom", created.getNom() != null ? created.getNom() : "",
                "prenom", created.getPrenom() != null ? created.getPrenom() : "",
                "role", resolveUserRole(created.getId())
        ));

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (email == null || email.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "L'email est requis"));
        }

        Optional<User> userOpt = userService.getUserByEmail(email);
        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                    "message", "Si un compte existe avec cet email, un lien de reinitialisation sera envoye"
            ));
        }

        User user = userOpt.get();
        String token = "reset-token-" + user.getId() + "-" + System.currentTimeMillis();
        return ResponseEntity.ok(Map.of(
                "message", "Si un compte existe avec cet email, un lien de reinitialisation sera envoye",
                "token", token
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || !token.startsWith("reset-token-")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Token de reinitialisation invalide"));
        }

        if (newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Le mot de passe doit contenir au moins 6 caracteres"));
        }

        try {
            String raw = token.substring("reset-token-".length());
            String idPart = raw.split("-")[0];
            Long userId = Long.parseLong(idPart);
            userService.updatePassword(userId, newPassword);
            return ResponseEntity.ok(Map.of("message", "Mot de passe reinitialise avec succes"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Token de reinitialisation invalide"));
        }
    }

    @GetMapping("/test")
    public ResponseEntity<Map<String, String>> test() {
        return ResponseEntity.ok(Map.of(
                "status", "OK",
                "message", "API is running"
        ));
    }

    private void notifyAdminsAndChefsForNewUser(User createdUser, String roleName) {
        String fullName = (createdUser.getPrenom() + " " + createdUser.getNom()).trim();
        String message = "Nouvel utilisateur inscrit: " + fullName + " (" + roleName + ")";

        List<User> admins = userRepository.findByRoleNom("ADMINISTRATEUR");
        for (User admin : admins) {
            if (!admin.getId().equals(createdUser.getId())) {
                notificationService.createNotificationForUser(admin.getId(), message, "NEW_USER");
            }
        }

        List<User> chefs = userRepository.findByRoleNom("CHEF_DE_PROJET");
        for (User chef : chefs) {
            if (!chef.getId().equals(createdUser.getId())) {
                notificationService.createNotificationForUser(chef.getId(), message, "NEW_USER");
            }
        }
    }

    private String resolveUserRole(Long userId) {
        List<Role> roles = roleRepository.findRolesByUserId(userId);
        if (roles != null) {
            for (Role role : roles) {
                if (role == null) {
                    continue;
                }
                String normalized = normalizeRoleName(role.getNom());
                if (normalized != null) {
                    return normalized;
                }
            }
        }
        return "EMPLOYE";
    }

    // Nouvelle méthode qui utilise l'utilisateur déjà chargé avec roles
    private String resolveUserRoleFromUser(User user) {
        if (user != null && user.getRole() != null) {
            String normalized = normalizeRoleName(user.getRole().getNom());
            if (normalized != null) {
                return normalized;
            }
        }

        if (user != null &&
            user.getAuthentification() != null &&
            user.getAuthentification().getRoles() != null) {
            for (Role role : user.getAuthentification().getRoles()) {
                if (role == null) {
                    continue;
                }
                String normalized = normalizeRoleName(role.getNom());
                if (normalized != null) {
                    return normalized;
                }
            }
        }

        return "EMPLOYE";
    }

    private String normalizeRoleName(String roleNom) {
        if (roleNom == null || roleNom.isBlank()) {
            return null;
        }

        if ("ADMINISTRATEUR".equalsIgnoreCase(roleNom)) {
            return "ADMIN";
        }

        if ("CHEF_DE_PROJET".equalsIgnoreCase(roleNom)) {
            return "CHEF";
        }

        return roleNom.toUpperCase();
    }

    private boolean isPasswordValid(User user, String password) {
        return user != null &&
                user.getMotDePasse() != null &&
                user.getMotDePasse().equals(password);
    }

    private String mapRoleName(String role) {
        if (role == null || role.isEmpty()) {
            return "EMPLOYE";
        }
        String upperRole = role.toUpperCase();
        switch (upperRole) {
            case "ADMIN":
                return "ADMINISTRATEUR";
            case "CHEF":
            case "CHEF DE PROJET":
                return "CHEF_DE_PROJET";
            case "EMPLOYE":
            case "EMPLOYÉ":
                return "EMPLOYE";
            default:
                return upperRole;
        }
    }
}
