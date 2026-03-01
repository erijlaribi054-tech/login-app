package com.example.demo.services;  // Note: "services" en minuscules

import com.example.demo.Entity.Permission;
import com.example.demo.Entity.Role;
import com.example.demo.Repositories.PermissionRepository;
import com.example.demo.Repositories.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class RoleService {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PermissionRepository permissionRepository;

    // Créer ou mettre à jour un rôle
    public Role saveRole(Role role) {
        // Vérifier si le nom existe déjà
        if (role.getId() == null) {
            // Nouveau rôle
            if (roleRepository.existsByNom(role.getNom())) {
                throw new RuntimeException("Role with name '" + role.getNom() + "' already exists");
            }
        } else {
            // Mise à jour
            Optional<Role> existing = roleRepository.findByNom(role.getNom());
            if (existing.isPresent() && !existing.get().getId().equals(role.getId())) {
                throw new RuntimeException("Role with name '" + role.getNom() + "' already exists");
            }
        }
        return roleRepository.save(role);
    }

    // Récupérer un rôle par ID
    public Optional<Role> getRoleById(Long id) {
        return roleRepository.findById(id);
    }

    // Récupérer un rôle par nom
    public Optional<Role> getRoleByName(String nom) {
        return roleRepository.findByNom(nom);
    }

    // Récupérer un rôle avec ses permissions
    public Optional<Role> getRoleWithPermissions(Long id) {
        return roleRepository.findRoleWithPermissions(id);
    }

    // Récupérer tous les rôles
    public List<Role> getAllRoles() {
        return roleRepository.findAll();
    }

    // Rechercher des rôles par mot-clé
    public List<Role> searchRoles(String keyword) {
        return roleRepository.findByNomContainingIgnoreCase(keyword);
    }

    // Mettre à jour un rôle
    public Role updateRole(Long id, Role roleDetails) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + id));

        // Vérifier si le nouveau nom est déjà pris
        if (!role.getNom().equals(roleDetails.getNom()) &&
                roleRepository.existsByNom(roleDetails.getNom())) {
            throw new RuntimeException("Role with name '" + roleDetails.getNom() + "' already exists");
        }

        role.setNom(roleDetails.getNom());
        role.setDescription(roleDetails.getDescription());
        return roleRepository.save(role);
    }

    // Supprimer un rôle
    public void deleteRole(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + id));

        // Vérifier si le rôle est attribué à des authentifications
        if (role.getAuthentifications() != null && !role.getAuthentifications().isEmpty()) {
            throw new RuntimeException("Cannot delete role assigned to users");
        }
        roleRepository.deleteById(id);
    }

    // Ajouter une permission à un rôle
    public Role addPermission(Long roleId, Long permissionId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));
        Permission perm = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));

        if (!role.getPermissions().contains(perm)) {
            role.getPermissions().add(perm);
        }
        return roleRepository.save(role);
    }

    // Retirer une permission d'un rôle
    public Role removePermission(Long roleId, Long permissionId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));
        Permission perm = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));

        role.getPermissions().remove(perm);
        return roleRepository.save(role);
    }

    // Récupérer les rôles d'un utilisateur
    public List<Role> getRolesByUser(Long userId) {
        return roleRepository.findRolesByUserId(userId);
    }

    // Vérifier si un utilisateur a un rôle
    public boolean userHasRole(Long userId, String roleName) {
        return roleRepository.hasRole(userId, roleName);
    }

    // Initialiser les rôles par défaut
    public void initializeDefaultRoles() {
        String[][] defaultRoles = {
                {"ADMIN", "Administrator with full access"},
                {"MANAGER", "Manager who can validate requests"},
                {"EMPLOYEE", "Regular employee who can create requests"},
                {"HR", "HR personnel with special permissions"}
        };

        for (String[] roleInfo : defaultRoles) {
            if (!roleRepository.existsByNom(roleInfo[0])) {
                Role role = new Role();
                role.setNom(roleInfo[0]);
                role.setDescription(roleInfo[1]);
                roleRepository.save(role);
            }
        }
    }
}