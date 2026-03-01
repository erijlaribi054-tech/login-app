package com.example.demo.Controllers;


import com.example.demo.Entity.Permission;
import com.example.demo.services.PermissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/permissions")
@CrossOrigin(origins = "*")
public class PermissionController {

    @Autowired
    private PermissionService permissionService;

    // ==================== GET ALL PERMISSIONS ====================
    @GetMapping
    public ResponseEntity<List<Permission>> getAllPermissions() {
        List<Permission> permissions = permissionService.getAllPermissions();
        return new ResponseEntity<>(permissions, HttpStatus.OK);
    }

    // ==================== GET PERMISSION BY ID ====================
    @GetMapping("/{id}")
    public ResponseEntity<Permission> getPermissionById(@PathVariable Long id) {
        Optional<Permission> permission = permissionService.getPermissionById(id);
        return permission.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // ==================== GET PERMISSION BY NAME ====================
    @GetMapping("/name/{name}")
    public ResponseEntity<Permission> getPermissionByName(@PathVariable String name) {
        Optional<Permission> permission = permissionService.getPermissionByName(name);
        return permission.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // ==================== SEARCH PERMISSIONS ====================
    @GetMapping("/search")
    public ResponseEntity<List<Permission>> searchPermissions(@RequestParam String keyword) {
        List<Permission> permissions = permissionService.searchPermissions(keyword);
        return new ResponseEntity<>(permissions, HttpStatus.OK);
    }

    // ==================== GET PERMISSIONS BY ROLE ====================
    @GetMapping("/role/{roleId}")
    public ResponseEntity<List<Permission>> getPermissionsByRole(@PathVariable Long roleId) {
        List<Permission> permissions = permissionService.getPermissionsByRole(roleId);
        return new ResponseEntity<>(permissions, HttpStatus.OK);
    }

    // ==================== GET PERMISSIONS BY USER ====================
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Permission>> getPermissionsByUser(@PathVariable Long userId) {
        List<Permission> permissions = permissionService.getPermissionsByUser(userId);
        return new ResponseEntity<>(permissions, HttpStatus.OK);
    }

    // ==================== GET PERMISSIONS BY AUTHENTIFICATION ====================
    @GetMapping("/authentification/{authId}")
    public ResponseEntity<List<Permission>> getPermissionsByAuthentification(@PathVariable Long authId) {
        List<Permission> permissions = permissionService.getPermissionsByAuthentification(authId);
        return new ResponseEntity<>(permissions, HttpStatus.OK);
    }

    // ==================== CREATE NEW PERMISSION ====================
    @PostMapping
    public ResponseEntity<?> createPermission(@RequestBody Permission permission) {
        try {
            Permission created = permissionService.savePermission(permission);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== UPDATE PERMISSION ====================
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePermission(
            @PathVariable Long id,
            @RequestBody Permission permission) {
        try {
            Permission updated = permissionService.updatePermission(id, permission);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== DELETE PERMISSION ====================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePermission(@PathVariable Long id) {
        try {
            permissionService.deletePermission(id);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Permission deleted successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== CHECK IF USER HAS PERMISSION ====================
    @GetMapping("/user/{userId}/has-permission/{permissionName}")
    public ResponseEntity<Map<String, Object>> checkUserPermission(
            @PathVariable Long userId,
            @PathVariable String permissionName) {
        try {
            boolean hasPermission = permissionService.userHasPermission(userId, permissionName);
            Map<String, Object> response = new HashMap<>();
            response.put("userId", userId);
            response.put("permission", permissionName);
            response.put("hasPermission", hasPermission);
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== CHECK IF ROLE HAS PERMISSION ====================
    @GetMapping("/role/{roleId}/has-permission/{permissionName}")
    public ResponseEntity<Map<String, Object>> checkRolePermission(
            @PathVariable Long roleId,
            @PathVariable String permissionName) {
        try {
            boolean hasPermission = permissionService.roleHasPermission(roleId, permissionName);
            Map<String, Object> response = new HashMap<>();
            response.put("roleId", roleId);
            response.put("permission", permissionName);
            response.put("hasPermission", hasPermission);
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== GET ALL PERMISSIONS GROUPED BY CATEGORY ====================
    @GetMapping("/grouped")
    public ResponseEntity<Map<String, List<Permission>>> getPermissionsGroupedByCategory() {
        Map<String, List<Permission>> grouped = permissionService.getPermissionsGroupedByCategory();
        return new ResponseEntity<>(grouped, HttpStatus.OK);
    }

    // ==================== GET PERMISSION STATISTICS ====================
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getPermissionStatistics() {
        Map<String, Object> statistics = permissionService.getPermissionStatistics();
        return new ResponseEntity<>(statistics, HttpStatus.OK);
    }

    // ==================== GET MOST USED PERMISSIONS ====================
    @GetMapping("/statistics/most-used")
    public ResponseEntity<List<Object[]>> getMostUsedPermissions() {
        List<Object[]> mostUsed = permissionService.getMostUsedPermissions();
        return new ResponseEntity<>(mostUsed, HttpStatus.OK);
    }

    // ==================== BULK CREATE PERMISSIONS ====================
    @PostMapping("/bulk")
    public ResponseEntity<?> createPermissionsBulk(@RequestBody List<Permission> permissions) {
        try {
            List<Permission> created = permissionService.savePermissionsBulk(permissions);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Permissions created successfully");
            response.put("count", created.size());
            response.put("permissions", created);
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== BULK DELETE PERMISSIONS ====================
    @DeleteMapping("/bulk")
    public ResponseEntity<?> deletePermissionsBulk(@RequestBody List<Long> ids) {
        try {
            permissionService.deletePermissionsBulk(ids);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Permissions deleted successfully");
            response.put("count", ids.size());
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== INITIALIZE DEFAULT PERMISSIONS ====================
    @PostMapping("/initialize-default")
    public ResponseEntity<Map<String, Object>> initializeDefaultPermissions() {
        try {
            permissionService.initializeDefaultPermissions();
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Default permissions initialized successfully");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== GET PERMISSIONS BY NAME PATTERN ====================
    @GetMapping("/pattern/{pattern}")
    public ResponseEntity<List<Permission>> getPermissionsByNamePattern(@PathVariable String pattern) {
        List<Permission> permissions = permissionService.getPermissionsByNamePattern(pattern);
        return new ResponseEntity<>(permissions, HttpStatus.OK);
    }

    // ==================== CHECK MULTIPLE PERMISSIONS FOR USER ====================
    @PostMapping("/user/{userId}/check-multiple")
    public ResponseEntity<Map<String, Object>> checkMultiplePermissionsForUser(
            @PathVariable Long userId,
            @RequestBody List<String> permissionNames) {
        try {
            Map<String, Boolean> results = permissionService.checkMultiplePermissionsForUser(userId, permissionNames);
            Map<String, Object> response = new HashMap<>();
            response.put("userId", userId);
            response.put("results", results);
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }
    }

    // ==================== HEALTH CHECK ====================
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "OK");
        response.put("message", "Permission controller is working");
        response.put("timestamp", String.valueOf(System.currentTimeMillis()));
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

}
