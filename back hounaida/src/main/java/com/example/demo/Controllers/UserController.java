package com.example.demo.Controllers;

import com.example.demo.Entity.Authentification;
import com.example.demo.Entity.Role;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.AuthentificationRepository;
import com.example.demo.Repositories.RoleRepository;
import com.example.demo.services.AuthentificationService;
import com.example.demo.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;
    private final RoleRepository roleRepository;
    private final AuthentificationRepository authentificationRepository;
    private final AuthentificationService authentificationService;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/details")
    public ResponseEntity<List<Map<String, Object>>> getAllUsersWithDetails() {
        List<Map<String, Object>> payload = userService.getAllUsers().stream()
                .map(this::toUserDetails)
                .collect(Collectors.toList());
        return ResponseEntity.ok(payload);
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, Object> payload) {
        try {
            // Extract user data from payload
            User user = new User();
            user.setNom((String) payload.get("nom"));
            user.setPrenom((String) payload.get("prenom"));
            user.setEmail((String) payload.get("email"));
            user.setMotDePasse((String) payload.getOrDefault("motDePasse", "password123"));
            user.setTelephone((String) payload.getOrDefault("telephone", ""));
            user.setEquipe((String) payload.getOrDefault("equipe", ""));
            user.setActif((Boolean) payload.getOrDefault("actif", true));
            
            // Create the user
            User createdUser = userService.createUser(user);
            
            // Create Authentification for the user
            Authentification auth = new Authentification();
            auth.setProvider("local");
            auth.setProviderId(createdUser.getEmail());
            auth.setUser(createdUser);
            authentificationRepository.save(auth);
            
            // If role is specified, assign it
            String roleName = (String) payload.get("role");
            if (roleName != null && !roleName.isBlank()) {
                // Update user role
                Optional<Authentification> authOpt = authentificationRepository.findByUserId(createdUser.getId());
                if (authOpt.isPresent()) {
                    Authentification existingAuth = authOpt.get();
                    if (existingAuth.getRoles() == null) {
                        existingAuth.setRoles(new ArrayList<>());
                    }
                    
                    Role roleEntity = roleRepository.findByNom(roleName)
                            .orElseGet(() -> {
                                Role newRole = new Role();
                                newRole.setNom(roleName);
                                newRole.setDescription("Auto-created role");
                                return roleRepository.save(newRole);
                            });
                    
                    existingAuth.getRoles().add(roleEntity);
                    authentificationService.saveAuthentification(existingAuth);
                    
                    createdUser.setRole(roleEntity);
                    userService.updateUser(createdUser.getId(), createdUser);
                }
            }
            
            return ResponseEntity.status(HttpStatus.CREATED).body(toUserDetails(createdUser));
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> payload) {
        try {
            Optional<User> existingUserOpt = userService.getUserById(id);
            if (existingUserOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            User existingUser = existingUserOpt.get();
            
            // Update user fields
            if (payload.containsKey("nom")) {
                existingUser.setNom((String) payload.get("nom"));
            }
            if (payload.containsKey("prenom")) {
                existingUser.setPrenom((String) payload.get("prenom"));
            }
            if (payload.containsKey("email")) {
                existingUser.setEmail((String) payload.get("email"));
            }
            if (payload.containsKey("telephone")) {
                existingUser.setTelephone((String) payload.get("telephone"));
            }
            if (payload.containsKey("equipe")) {
                existingUser.setEquipe((String) payload.get("equipe"));
            }
            if (payload.containsKey("actif")) {
                existingUser.setActif((Boolean) payload.get("actif"));
            }
            
            User updatedUser = userService.updateUser(id, existingUser);
            
            // If role is specified, update it
            String roleName = (String) payload.get("role");
            if (roleName != null && !roleName.isBlank()) {
                Optional<Authentification> authOpt = authentificationRepository.findByUserId(id);
                if (authOpt.isPresent()) {
                    Authentification existingAuth = authOpt.get();
                    if (existingAuth.getRoles() == null) {
                        existingAuth.setRoles(new ArrayList<>());
                    } else {
                        existingAuth.getRoles().clear();
                    }
                    
                    Role roleEntity = roleRepository.findByNom(roleName)
                            .orElseGet(() -> {
                                Role newRole = new Role();
                                newRole.setNom(roleName);
                                newRole.setDescription("Auto-created role");
                                return roleRepository.save(newRole);
                            });
                    
                    existingAuth.getRoles().add(roleEntity);
                    authentificationService.saveAuthentification(existingAuth);
                    
                    updatedUser.setRole(roleEntity);
                    updatedUser = userService.updateUser(id, updatedUser);
                }
            }
            
            return ResponseEntity.ok(toUserDetails(updatedUser));
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String role = payload.get("role");
        if (role == null || role.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Role is required"));
        }

        Optional<User> userOpt = userService.getUserById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<Authentification> authOpt = authentificationRepository.findByUserId(id);
        if (authOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User has no authentification"));
        }

        Authentification auth = authentificationService
                .getAuthentificationByIdWithRoles(authOpt.get().getId())
                .orElse(authOpt.get());

        if (auth.getRoles() == null) {
            auth.setRoles(new ArrayList<>());
        } else {
            auth.getRoles().clear();
        }

        Role roleEntity = roleRepository.findByNom(role)
                .orElseGet(() -> {
                    Role newRole = new Role();
                    newRole.setNom(role);
                    newRole.setDescription("Auto-created role");
                    return roleRepository.save(newRole);
                });
        auth.getRoles().add(roleEntity);
        authentificationService.saveAuthentification(auth);

        User user = userOpt.get();
        user.setRole(roleEntity);
        userService.updateUser(user.getId(), user);

        return ResponseEntity.ok(toUserDetails(user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toUserDetails(User user) {
        Map<String, Object> row = new HashMap<>();
        row.put("id", user.getId());
        row.put("nom", user.getNom());
        row.put("prenom", user.getPrenom());
        row.put("email", user.getEmail());
        row.put("telephone", user.getTelephone());
        row.put("equipe", user.getEquipe());
        row.put("actif", user.getActif());
        row.put("role", resolveUserRole(user.getId()));
        return row;
    }

    private String resolveUserRole(Long userId) {
        Optional<User> userOpt = userService.getUserById(userId);
        if (userOpt.isPresent() && userOpt.get().getRole() != null && userOpt.get().getRole().getNom() != null) {
            return userOpt.get().getRole().getNom();
        }

        List<Role> roles = roleRepository.findRolesByUserId(userId);
        if (roles == null || roles.isEmpty() || roles.get(0).getNom() == null) {
            return "EMPLOYE";
        }
        return roles.get(0).getNom();
    }
}
