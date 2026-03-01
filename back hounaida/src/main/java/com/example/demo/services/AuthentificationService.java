package com.example.demo.services;

import com.example.demo.Entity.Authentification;
import com.example.demo.Entity.Permission;
import com.example.demo.Entity.Role;
import com.example.demo.Entity.User;
import com.example.demo.Repositories.AuthentificationRepository;
import com.example.demo.Repositories.PermissionRepository;
import com.example.demo.Repositories.RoleRepository;
import com.example.demo.Repositories.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
public class AuthentificationService {

    @Autowired
    private AuthentificationRepository authentificationRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PermissionRepository permissionRepository;

    @Autowired
    private UserRepository userRepository;

    // Create or update authentication
    public Authentification saveAuthentification(Authentification authentification) {
        return authentificationRepository.save(authentification);
    }

    // Get authentication by ID
    public Optional<Authentification> getAuthentificationById(Long id) {
        return authentificationRepository.findById(id);
    }

    // Get authentication by ID with roles
    public Optional<Authentification> getAuthentificationByIdWithRoles(Long id) {
        return authentificationRepository.findByIdWithRoles(id);
    }

    // Get authentication by ID with permissions
    public Optional<Authentification> getAuthentificationByIdWithPermissions(Long id) {
        return authentificationRepository.findByIdWithPermissions(id);
    }

    // Get authentication by provider
    public Optional<Authentification> getAuthentificationByProvider(String provider) {
        return authentificationRepository.findByProvider(provider);
    }

    // Get authentication by provider and providerId
    public Optional<Authentification> getAuthentificationByProviderAndProviderId(String provider, String providerId) {
        return authentificationRepository.findByProviderAndProviderId(provider, providerId);
    }

    // Get authentication by user ID
    public Optional<Authentification> getAuthentificationByUserId(Long userId) {
        return authentificationRepository.findByUserId(userId);
    }

    // Get all authentications
    public List<Authentification> getAllAuthentifications() {
        return authentificationRepository.findAll();
    }

    // Delete authentication
    public void deleteAuthentification(Long id) {
        Authentification auth = authentificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + id));

        // Remove association with user if exists
        if (auth.getUser() != null) {
            User user = auth.getUser();
            user.setAuthentification(null);
            userRepository.save(user);
        }

        authentificationRepository.deleteById(id);
    }

    // Generate 2FA code
    public String generate2FACode(Long id) {
        Authentification auth = authentificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + id));

        String code = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        auth.setCode2fa(code);
        // ✅ CORRECTION : Utiliser LocalDateTime au lieu de Date
        auth.setExpirationCode(LocalDateTime.now().plusMinutes(10)); // 10 minutes

        authentificationRepository.save(auth);
        return code;
    }

    // Verify 2FA code
    public boolean verify2FACode(Long id, String code) {
        Authentification auth = authentificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + id));

        boolean isValid = auth.getCode2fa() != null &&
                auth.getCode2fa().equals(code) &&
                auth.getExpirationCode() != null &&
                // ✅ CORRECTION : Comparer avec LocalDateTime.now()
                auth.getExpirationCode().isAfter(LocalDateTime.now());

        if (isValid) {
            // Clear code after successful verification (optional)
            auth.setCode2fa(null);
            auth.setExpirationCode(null);
            authentificationRepository.save(auth);
        }

        return isValid;
    }

    // Add role to authentication
    public Authentification addRole(Long authId, Long roleId) {
        Authentification auth = authentificationRepository.findById(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        if (auth.getRoles() == null) {
            auth.setRoles(new ArrayList<>());
        }

        if (!auth.getRoles().contains(role)) {
            auth.getRoles().add(role);
        }

        return authentificationRepository.save(auth);
    }

    // Remove role from authentication
    public Authentification removeRole(Long authId, Long roleId) {
        Authentification auth = authentificationRepository.findById(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        auth.getRoles().remove(role);
        return authentificationRepository.save(auth);
    }

    // Add permission to authentication
    public Authentification addPermission(Long authId, Long permId) {
        Authentification auth = authentificationRepository.findById(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        Permission perm = permissionRepository.findById(permId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permId));

        if (auth.getPermissions() == null) {
            auth.setPermissions(new ArrayList<>());
        }

        if (!auth.getPermissions().contains(perm)) {
            auth.getPermissions().add(perm);
        }

        return authentificationRepository.save(auth);
    }

    // Remove permission from authentication
    public Authentification removePermission(Long authId, Long permId) {
        Authentification auth = authentificationRepository.findById(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        Permission perm = permissionRepository.findById(permId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permId));

        auth.getPermissions().remove(perm);
        return authentificationRepository.save(auth);
    }

    // Get all roles for authentication
    public List<Role> getRolesByAuthentication(Long authId) {
        Authentification auth = authentificationRepository.findByIdWithRoles(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));
        return auth.getRoles();
    }

    // Get all permissions for authentication
    public List<Permission> getPermissionsByAuthentication(Long authId) {
        Authentification auth = authentificationRepository.findByIdWithPermissions(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));
        return auth.getPermissions();
    }

    // Check if authentication has role
    public boolean hasRole(Long authId, String roleName) {
        Authentification auth = authentificationRepository.findByIdWithRoles(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        return auth.getRoles().stream()
                .anyMatch(role -> role.getNom().equals(roleName));
    }

    // Check if authentication has permission
    public boolean hasPermission(Long authId, String permissionName) {
        Authentification auth = authentificationRepository.findByIdWithPermissions(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        return auth.getPermissions().stream()
                .anyMatch(perm -> perm.getNom().equals(permissionName));
    }

    // Check if user has role (by user ID)
    public boolean userHasRole(Long userId, String roleName) {
        Optional<Authentification> authOpt = authentificationRepository.findByUserId(userId);
        if (authOpt.isPresent()) {
            Authentification auth = authentificationRepository.findByIdWithRoles(authOpt.get().getId()).orElse(authOpt.get());
            return auth.getRoles().stream()
                    .anyMatch(role -> role.getNom().equals(roleName));
        }
        return false;
    }

    // Check if user has permission (by user ID)
    public boolean userHasPermission(Long userId, String permissionName) {
        Optional<Authentification> authOpt = authentificationRepository.findByUserId(userId);
        if (authOpt.isPresent()) {
            Authentification auth = authentificationRepository.findByIdWithPermissions(authOpt.get().getId()).orElse(authOpt.get());
            return auth.getPermissions().stream()
                    .anyMatch(perm -> perm.getNom().equals(permissionName));
        }
        return false;
    }

    // Clean expired 2FA codes
    public int cleanExpiredCodes() {
        // ✅ CORRECTION : Utiliser LocalDateTime.now()
        List<Authentification> expired = authentificationRepository.findAllExpiredCodes(LocalDateTime.now());
        expired.forEach(auth -> {
            auth.setCode2fa(null);
            auth.setExpirationCode(null);
        });
        authentificationRepository.saveAll(expired);
        return expired.size();
    }

    // Create authentication for OAuth provider
    public Authentification createOAuthAuthentification(String provider, String providerId) {
        Authentification auth = new Authentification();
        auth.setProvider(provider);
        auth.setProviderId(providerId);
        return authentificationRepository.save(auth);
    }

    // Link authentication to user
    public Authentification linkToUser(Long authId, Long userId) {
        Authentification auth = authentificationRepository.findById(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        auth.setUser(user);
        user.setAuthentification(auth);
        userRepository.save(user);

        return authentificationRepository.save(auth);
    }

    // Unlink authentication from user
    public Authentification unlinkFromUser(Long authId) {
        Authentification auth = authentificationRepository.findById(authId)
                .orElseThrow(() -> new RuntimeException("Authentification not found with id: " + authId));

        if (auth.getUser() != null) {
            User user = auth.getUser();
            user.setAuthentification(null);
            userRepository.save(user);
            auth.setUser(null);
        }

        return authentificationRepository.save(auth);
    }
}
