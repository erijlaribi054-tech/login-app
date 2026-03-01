package com.example.demo.Controllers;

import com.example.demo.Entity.Authentification;
import com.example.demo.Entity.Permission;
import com.example.demo.Entity.Role;
import com.example.demo.services.AuthentificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

        import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/authentifications")
public class AuthentificationController {

    @Autowired
    private AuthentificationService authentificationService;

    // Get all authentications
    @GetMapping
    public ResponseEntity<List<Authentification>> getAllAuthentifications() {
        List<Authentification> authentifications = authentificationService.getAllAuthentifications();
        return new ResponseEntity<>(authentifications, HttpStatus.OK);
    }

    // Get authentication by ID
    @GetMapping("/{id}")
    public ResponseEntity<Authentification> getAuthentificationById(@PathVariable Long id) {
        Optional<Authentification> auth = authentificationService.getAuthentificationById(id);
        return auth.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get authentication by ID with roles
    @GetMapping("/{id}/with-roles")
    public ResponseEntity<Authentification> getAuthentificationByIdWithRoles(@PathVariable Long id) {
        Optional<Authentification> auth = authentificationService.getAuthentificationByIdWithRoles(id);
        return auth.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get authentication by ID with permissions
    @GetMapping("/{id}/with-permissions")
    public ResponseEntity<Authentification> getAuthentificationByIdWithPermissions(@PathVariable Long id) {
        Optional<Authentification> auth = authentificationService.getAuthentificationByIdWithPermissions(id);
        return auth.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get authentication by provider
    @GetMapping("/provider/{provider}")
    public ResponseEntity<Authentification> getAuthentificationByProvider(@PathVariable String provider) {
        Optional<Authentification> auth = authentificationService.getAuthentificationByProvider(provider);
        return auth.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get authentication by provider and providerId
    @GetMapping("/provider/{provider}/provider-id/{providerId}")
    public ResponseEntity<Authentification> getAuthentificationByProviderAndProviderId(
            @PathVariable String provider,
            @PathVariable String providerId) {
        Optional<Authentification> auth = authentificationService.getAuthentificationByProviderAndProviderId(provider, providerId);
        return auth.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Get authentication by user ID
    @GetMapping("/user/{userId}")
    public ResponseEntity<Authentification> getAuthentificationByUserId(@PathVariable Long userId) {
        Optional<Authentification> auth = authentificationService.getAuthentificationByUserId(userId);
        return auth.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Create new authentication
    @PostMapping
    public ResponseEntity<Authentification> createAuthentification(@RequestBody Authentification authentification) {
        Authentification created = authentificationService.saveAuthentification(authentification);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // Create OAuth authentication
    @PostMapping("/oauth")
    public ResponseEntity<Authentification> createOAuthAuthentification(
            @RequestParam String provider,
            @RequestParam String providerId) {
        Authentification created = authentificationService.createOAuthAuthentification(provider, providerId);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // Update authentication
    @PutMapping("/{id}")
    public ResponseEntity<Authentification> updateAuthentification(
            @PathVariable Long id,
            @RequestBody Authentification authentification) {
        authentification.setId(id);
        Authentification updated = authentificationService.saveAuthentification(authentification);
        return new ResponseEntity<>(updated, HttpStatus.OK);
    }

    // ✅ CORRIGÉ: Delete authentication - Utilise Map<String, Object> au lieu de Map<String, String>
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteAuthentification(@PathVariable Long id) {
        try {
            authentificationService.deleteAuthentification(id);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Authentification deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Generate 2FA code - Utilise Map<String, Object> au lieu de Map<String, String>
    @PostMapping("/{id}/generate-2fa")
    public ResponseEntity<Map<String, Object>> generate2FACode(@PathVariable Long id) {
        try {
            String code = authentificationService.generate2FACode(id);
            Map<String, Object> response = new HashMap<>();
            response.put("code", code);
            response.put("message", "2FA code generated successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Verify 2FA code (déjà correct avec Map<String, Object>)
    @PostMapping("/{id}/verify-2fa")
    public ResponseEntity<Map<String, Object>> verify2FACode(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        try {
            String code = request.get("code");
            boolean isValid = authentificationService.verify2FACode(id, code);

            Map<String, Object> response = new HashMap<>();
            response.put("valid", isValid);
            response.put("message", isValid ? "Code verified successfully" : "Invalid or expired code");

            return new ResponseEntity<>(response, isValid ? HttpStatus.OK : HttpStatus.BAD_REQUEST);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Add role to authentication - Retourne ResponseEntity<Authentification> ou Map<String, Object> pour l'erreur
    @PostMapping("/{authId}/roles/{roleId}")
    public ResponseEntity<?> addRoleToAuthentification(
            @PathVariable Long authId,
            @PathVariable Long roleId) {
        try {
            Authentification updated = authentificationService.addRole(authId, roleId);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Remove role from authentication
    @DeleteMapping("/{authId}/roles/{roleId}")
    public ResponseEntity<?> removeRoleFromAuthentification(
            @PathVariable Long authId,
            @PathVariable Long roleId) {
        try {
            Authentification updated = authentificationService.removeRole(authId, roleId);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Add permission to authentication
    @PostMapping("/{authId}/permissions/{permId}")
    public ResponseEntity<?> addPermissionToAuthentification(
            @PathVariable Long authId,
            @PathVariable Long permId) {
        try {
            Authentification updated = authentificationService.addPermission(authId, permId);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Remove permission from authentication
    @DeleteMapping("/{authId}/permissions/{permId}")
    public ResponseEntity<?> removePermissionFromAuthentification(
            @PathVariable Long authId,
            @PathVariable Long permId) {
        try {
            Authentification updated = authentificationService.removePermission(authId, permId);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Get roles by authentication
    @GetMapping("/{authId}/roles")
    public ResponseEntity<?> getRolesByAuthentification(@PathVariable Long authId) {
        try {
            List<Role> roles = authentificationService.getRolesByAuthentication(authId);
            return new ResponseEntity<>(roles, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Get permissions by authentication
    @GetMapping("/{authId}/permissions")
    public ResponseEntity<?> getPermissionsByAuthentification(@PathVariable Long authId) {
        try {
            List<Permission> permissions = authentificationService.getPermissionsByAuthentication(authId);
            return new ResponseEntity<>(permissions, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Check if authentication has role (déjà correct)
    @GetMapping("/{authId}/has-role/{roleName}")
    public ResponseEntity<Map<String, Boolean>> hasRole(
            @PathVariable Long authId,
            @PathVariable String roleName) {
        boolean hasRole = authentificationService.hasRole(authId, roleName);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasRole", hasRole);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Check if authentication has permission (déjà correct)
    @GetMapping("/{authId}/has-permission/{permissionName}")
    public ResponseEntity<Map<String, Boolean>> hasPermission(
            @PathVariable Long authId,
            @PathVariable String permissionName) {
        boolean hasPermission = authentificationService.hasPermission(authId, permissionName);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasPermission", hasPermission);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Check if user has role (déjà correct)
    @GetMapping("/user/{userId}/has-role/{roleName}")
    public ResponseEntity<Map<String, Boolean>> userHasRole(
            @PathVariable Long userId,
            @PathVariable String roleName) {
        boolean hasRole = authentificationService.userHasRole(userId, roleName);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasRole", hasRole);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Check if user has permission (déjà correct)
    @GetMapping("/user/{userId}/has-permission/{permissionName}")
    public ResponseEntity<Map<String, Boolean>> userHasPermission(
            @PathVariable Long userId,
            @PathVariable String permissionName) {
        boolean hasPermission = authentificationService.userHasPermission(userId, permissionName);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasPermission", hasPermission);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ CORRIGÉ: Link authentication to user
    @PostMapping("/{authId}/link-to-user/{userId}")
    public ResponseEntity<?> linkToUser(
            @PathVariable Long authId,
            @PathVariable Long userId) {
        try {
            Authentification updated = authentificationService.linkToUser(authId, userId);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // ✅ CORRIGÉ: Unlink authentication from user
    @PostMapping("/{authId}/unlink-from-user")
    public ResponseEntity<?> unlinkFromUser(@PathVariable Long authId) {
        try {
            Authentification updated = authentificationService.unlinkFromUser(authId);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>(); // Map<String, Object> au lieu de Map<String, String>
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Clean expired 2FA codes (déjà correct)
    @PostMapping("/clean-expired")
    public ResponseEntity<Map<String, Object>> cleanExpiredCodes() {
        int count = authentificationService.cleanExpiredCodes();
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Expired codes cleaned successfully");
        response.put("count", count);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
