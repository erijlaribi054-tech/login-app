package com.example.demo.services;

import com.example.demo.Entity.Permission;
import com.example.demo.Entity.Role;
import com.example.demo.Repositories.PermissionRepository;
import com.example.demo.Repositories.RoleRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class PermissionService {

    @Autowired
    private PermissionRepository permissionRepository;

    @Autowired
    private RoleRepository roleRepository;

    // ==================== CRUD OPERATIONS ====================

    // Create or update permission
    public Permission savePermission(Permission permission) {
        if (permission.getId() == null) {
            // New permission
            if (permissionRepository.existsByNom(permission.getNom())) {
                throw new RuntimeException("Permission with name '" + permission.getNom() + "' already exists");
            }
        } else {
            // Update - check uniqueness excluding current ID
            Optional<Permission> existing = permissionRepository.findByNom(permission.getNom());
            if (existing.isPresent() && !existing.get().getId().equals(permission.getId())) {
                throw new RuntimeException("Permission with name '" + permission.getNom() + "' already exists");
            }
        }
        return permissionRepository.save(permission);
    }

    // Get permission by ID
    public Optional<Permission> getPermissionById(Long id) {
        return permissionRepository.findById(id);
    }

    // Get permission by name
    public Optional<Permission> getPermissionByName(String nom) {
        return permissionRepository.findByNom(nom);
    }

    // Get all permissions
    public List<Permission> getAllPermissions() {
        return permissionRepository.findAll();
    }

    // Search permissions by keyword
    public List<Permission> searchPermissions(String keyword) {
        return permissionRepository.findByNomContainingIgnoreCase(keyword);
    }

    // Update permission
    public Permission updatePermission(Long id, Permission permissionDetails) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + id));

        // Check name uniqueness if changed
        if (!permission.getNom().equals(permissionDetails.getNom())) {
            if (permissionRepository.existsByNom(permissionDetails.getNom())) {
                throw new RuntimeException("Permission with name '" + permissionDetails.getNom() + "' already exists");
            }
            permission.setNom(permissionDetails.getNom());
        }

        permission.setDescription(permissionDetails.getDescription());
        return permissionRepository.save(permission);
    }

    // Delete permission
    public void deletePermission(Long id) {
        Permission permission = permissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + id));

        // Check if permission is assigned to any roles
        if (!permission.getRoles().isEmpty()) {
            throw new RuntimeException("Cannot delete permission that is assigned to roles");
        }

        // Check if permission is assigned to any authentifications
        if (!permission.getAuthentifications().isEmpty()) {
            throw new RuntimeException("Cannot delete permission that is assigned to authentifications");
        }

        permissionRepository.deleteById(id);
    }

    // Delete multiple permissions
    public void deletePermissionsBulk(List<Long> ids) {
        for (Long id : ids) {
            deletePermission(id);
        }
    }

    // Save multiple permissions
    public List<Permission> savePermissionsBulk(List<Permission> permissions) {
        List<Permission> savedPermissions = new ArrayList<>();
        for (Permission permission : permissions) {
            savedPermissions.add(savePermission(permission));
        }
        return savedPermissions;
    }

    // ==================== RELATIONSHIP METHODS ====================

    // Get permissions by role ID
    public List<Permission> getPermissionsByRole(Long roleId) {
        return permissionRepository.findPermissionsByRoleId(roleId);
    }

    // Get permissions by user ID
    public List<Permission> getPermissionsByUser(Long userId) {
        return permissionRepository.findPermissionsByUserId(userId);
    }

    // Get permissions by authentification ID
    public List<Permission> getPermissionsByAuthentification(Long authId) {
        return permissionRepository.findPermissionsByAuthentificationId(authId);
    }

    // Check if user has specific permission
    public boolean userHasPermission(Long userId, String permissionName) {
        return permissionRepository.hasPermission(userId, permissionName);
    }

    // Check if role has specific permission
    public boolean roleHasPermission(Long roleId, String permissionName) {
        List<Permission> permissions = permissionRepository.findPermissionsByRoleId(roleId);
        return permissions.stream()
                .anyMatch(p -> p.getNom().equals(permissionName));
    }

    // Check multiple permissions for user
    public Map<String, Boolean> checkMultiplePermissionsForUser(Long userId, List<String> permissionNames) {
        Map<String, Boolean> results = new HashMap<>();
        for (String permissionName : permissionNames) {
            results.put(permissionName, userHasPermission(userId, permissionName));
        }
        return results;
    }

    // Assign permission to role
    public Permission assignPermissionToRole(Long permissionId, Long roleId) {
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        if (!role.getPermissions().contains(permission)) {
            role.getPermissions().add(permission);
            roleRepository.save(role);
        }

        return permission;
    }

    // Remove permission from role
    public Permission removePermissionFromRole(Long permissionId, Long roleId) {
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        role.getPermissions().remove(permission);
        roleRepository.save(role);

        return permission;
    }

    // ==================== UTILITY METHODS ====================

    // Get permissions grouped by category (based on name prefix)
    public Map<String, List<Permission>> getPermissionsGroupedByCategory() {
        List<Permission> allPermissions = permissionRepository.findAll();

        return allPermissions.stream()
                .collect(Collectors.groupingBy(
                        permission -> {
                            String name = permission.getNom();
                            if (name.contains("_")) {
                                return name.split("_")[0];
                            }
                            return "OTHER";
                        }
                ));
    }

    // Get permission statistics
    public Map<String, Object> getPermissionStatistics() {
        Map<String, Object> statistics = new HashMap<>();

        // Total permissions
        long totalPermissions = permissionRepository.count();
        statistics.put("totalPermissions", totalPermissions);

        // Permissions by role count
        List<Object[]> permissionsByRole = permissionRepository.countPermissionsByRole();
        statistics.put("permissionsByRole", permissionsByRole);

        // Most used permissions (assigned to most roles)
        List<Object[]> mostUsed = getMostUsedPermissions();
        statistics.put("mostUsedPermissions", mostUsed);

        // Recently created permissions
        List<Permission> recentPermissions = permissionRepository.findTop10ByOrderByIdDesc();
        statistics.put("recentPermissions", recentPermissions);

        return statistics;
    }

    // Get most used permissions
    public List<Object[]> getMostUsedPermissions() {
        return permissionRepository.findMostUsedPermissions();
    }

    // Get permissions by name pattern
    public List<Permission> getPermissionsByNamePattern(String pattern) {
        return permissionRepository.findByNomContainingIgnoreCase(pattern);
    }

    // ==================== INITIALIZATION METHODS ====================

    // Initialize default permissions
    public void initializeDefaultPermissions() {
        String[][] defaultPermissions = {
                // Demande permissions
                {"CREATE_DEMANDE", "Create leave or telework requests"},
                {"VIEW_OWN_DEMANDES", "View own requests"},
                {"VIEW_ALL_DEMANDES", "View all requests (manager/admin)"},
                {"EDIT_OWN_DEMANDE", "Edit own pending requests"},
                {"EDIT_ALL_DEMANDE", "Edit any request (manager)"},
                {"DELETE_OWN_DEMANDE", "Delete own requests"},
                {"DELETE_ALL_DEMANDE", "Delete any request (admin)"},
                {"VALIDATE_DEMANDE", "Validate requests (manager)"},
                {"REFUSE_DEMANDE", "Refuse requests (manager)"},
                {"CANCEL_DEMANDE", "Cancel requests"},

                // User management permissions
                {"VIEW_USERS", "View user list"},
                {"CREATE_USER", "Create new users"},
                {"EDIT_USER", "Edit user information"},
                {"DELETE_USER", "Delete users"},
                {"ACTIVATE_USER", "Activate/deactivate users"},

                // Role & Permission permissions
                {"VIEW_ROLES", "View roles"},
                {"CREATE_ROLE", "Create new roles"},
                {"EDIT_ROLE", "Edit roles"},
                {"DELETE_ROLE", "Delete roles"},
                {"ASSIGN_ROLE", "Assign roles to users"},
                {"VIEW_PERMISSIONS", "View permissions"},
                {"ASSIGN_PERMISSION", "Assign permissions to roles"},

                // Statistics permissions
                {"VIEW_STATISTICS", "View statistics"},
                {"VIEW_DASHBOARD", "View dashboard"},

                // Notification permissions
                {"VIEW_NOTIFICATIONS", "View notifications"},
                {"MARK_NOTIFICATIONS_READ", "Mark notifications as read"},
                {"SEND_NOTIFICATIONS", "Send notifications (admin)"},

                // Type Conge permissions
                {"VIEW_TYPE_CONGE", "View leave types"},
                {"CREATE_TYPE_CONGE", "Create leave types"},
                {"EDIT_TYPE_CONGE", "Edit leave types"},
                {"DELETE_TYPE_CONGE", "Delete leave types"},

                // Admin permissions
                {"MANAGE_USERS", "Full user management"},
                {"MANAGE_ROLES", "Full role management"},
                {"MANAGE_PERMISSIONS", "Full permission management"},
                {"MANAGE_SYSTEM", "System administration"},
                {"VIEW_LOGS", "View system logs"},
                {"ACCESS_ADMIN_PANEL", "Access admin panel"}
        };

        for (String[] permInfo : defaultPermissions) {
            if (!permissionRepository.existsByNom(permInfo[0])) {
                Permission permission = new Permission();
                permission.setNom(permInfo[0]);
                permission.setDescription(permInfo[1]);
                permissionRepository.save(permission);
            }
        }
    }

    // Initialize permissions for specific role
    public List<Permission> initializePermissionsForRole(String roleName, List<String> permissionNames) {
        List<Permission> permissions = new ArrayList<>();

        for (String permName : permissionNames) {
            Optional<Permission> existingPerm = permissionRepository.findByNom(permName);
            Permission permission;

            if (existingPerm.isPresent()) {
                permission = existingPerm.get();
            } else {
                permission = new Permission();
                permission.setNom(permName);
                permission.setDescription("Auto-generated permission for " + roleName);
                permission = permissionRepository.save(permission);
            }

            permissions.add(permission);
        }

        return permissions;
    }

    // ==================== VALIDATION METHODS ====================

    // Validate permission name
    public boolean isValidPermissionName(String permissionName) {
        return permissionName != null &&
                !permissionName.trim().isEmpty() &&
                permissionName.matches("^[A-Z_]+$");
    }

    // Check if permission exists
    public boolean permissionExists(String permissionName) {
        return permissionRepository.existsByNom(permissionName);
    }

    // Get missing permissions for user
    public List<String> getMissingPermissionsForUser(Long userId, List<String> requiredPermissions) {
        List<String> missing = new ArrayList<>();

        for (String permission : requiredPermissions) {
            if (!userHasPermission(userId, permission)) {
                missing.add(permission);
            }
        }

        return missing;
    }

    // ==================== EXPORT/IMPORT METHODS ====================

    // Export all permissions as a map
    public Map<String, Object> exportPermissions() {
        Map<String, Object> export = new HashMap<>();
        List<Permission> permissions = permissionRepository.findAll();

        export.put("count", permissions.size());
        export.put("permissions", permissions.stream()
                .map(p -> Map.of(
                        "id", p.getId(),
                        "nom", p.getNom(),
                        "description", p.getDescription()
                ))
                .collect(Collectors.toList()));

        return export;
    }

    // ==================== HEALTH CHECK ====================

    // Check service health
    public Map<String, Object> healthCheck() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "PermissionService");
        health.put("timestamp", new Date());
        health.put("totalPermissions", permissionRepository.count());
        health.put("database", "Connected");
        return health;
    }
}

