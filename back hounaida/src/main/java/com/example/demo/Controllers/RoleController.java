package com.example.demo.Controllers;
import com.example.demo.Entity.Role;
import com.example.demo.services.RoleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RoleController {

    @Autowired
    private RoleService roleService;

    // Récupérer tous les rôles
    @GetMapping
    public ResponseEntity<List<Role>> getAllRoles() {
        List<Role> roles = roleService.getAllRoles();
        return new ResponseEntity<>(roles, HttpStatus.OK);
    }

    // Récupérer un rôle par ID
    @GetMapping("/{id}")
    public ResponseEntity<Role> getRoleById(@PathVariable Long id) {
        Optional<Role> role = roleService.getRoleById(id);
        return role.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Récupérer un rôle par nom
    @GetMapping("/name/{name}")
    public ResponseEntity<Role> getRoleByName(@PathVariable String name) {
        Optional<Role> role = roleService.getRoleByName(name);
        return role.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Récupérer un rôle avec ses permissions
    @GetMapping("/{id}/with-permissions")
    public ResponseEntity<Role> getRoleWithPermissions(@PathVariable Long id) {
        Optional<Role> role = roleService.getRoleWithPermissions(id);
        return role.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // Rechercher des rôles
    @GetMapping("/search")
    public ResponseEntity<List<Role>> searchRoles(@RequestParam String keyword) {
        List<Role> roles = roleService.searchRoles(keyword);
        return new ResponseEntity<>(roles, HttpStatus.OK);
    }

    // Créer un nouveau rôle
    @PostMapping
    public ResponseEntity<?> createRole(@RequestBody Role role) {
        try {
            Role savedRole = roleService.saveRole(role);
            return new ResponseEntity<>(savedRole, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // Mettre à jour un rôle
    @PutMapping("/{id}")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestBody Role role) {
        try {
            Role updatedRole = roleService.updateRole(id, role);
            return new ResponseEntity<>(updatedRole, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // Supprimer un rôle
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRole(@PathVariable Long id) {
        try {
            roleService.deleteRole(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Role deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // Ajouter une permission à un rôle
    @PostMapping("/{roleId}/permissions/{permissionId}")
    public ResponseEntity<?> addPermissionToRole(
            @PathVariable Long roleId,
            @PathVariable Long permissionId) {
        try {
            Role updatedRole = roleService.addPermission(roleId, permissionId);
            return new ResponseEntity<>(updatedRole, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Retirer une permission d'un rôle
    @DeleteMapping("/{roleId}/permissions/{permissionId}")
    public ResponseEntity<?> removePermissionFromRole(
            @PathVariable Long roleId,
            @PathVariable Long permissionId) {
        try {
            Role updatedRole = roleService.removePermission(roleId, permissionId);
            return new ResponseEntity<>(updatedRole, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }
    }

    // Récupérer les rôles d'un utilisateur
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Role>> getRolesByUser(@PathVariable Long userId) {
        List<Role> roles = roleService.getRolesByUser(userId);
        return new ResponseEntity<>(roles, HttpStatus.OK);
    }

    // Vérifier si un utilisateur a un rôle spécifique
    @GetMapping("/user/{userId}/has-role/{roleName}")
    public ResponseEntity<Map<String, Boolean>> checkUserRole(
            @PathVariable Long userId,
            @PathVariable String roleName) {
        boolean hasRole = roleService.userHasRole(userId, roleName);
        Map<String, Boolean> response = new HashMap<>();
        response.put("hasRole", hasRole);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // Initialiser les rôles par défaut
    @PostMapping("/initialize-default")
    public ResponseEntity<Map<String, String>> initializeDefaultRoles() {
        roleService.initializeDefaultRoles();
        Map<String, String> response = new HashMap<>();
        response.put("message", "Default roles initialized successfully");
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}