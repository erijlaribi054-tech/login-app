package com.example.demo.Repositories;


import com.example.demo.Entity.Permission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PermissionRepository extends JpaRepository<Permission, Long> {

    // Find by nom
    Optional<Permission> findByNom(String nom);

    // ✅ AJOUTER CETTE MÉTHODE (manquante)
    List<Permission> findByNomContainingIgnoreCase(String nom);

    // Find by nom containing (case insensitive) - avec @Query
    @Query("SELECT p FROM Permission p WHERE LOWER(p.nom) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Permission> searchByNom(@Param("keyword") String keyword);

    // Find permissions by role ID
    @Query("SELECT p FROM Permission p JOIN p.roles r WHERE r.id = :roleId")
    List<Permission> findPermissionsByRoleId(@Param("roleId") Long roleId);

    // Find permissions by authentification ID
    @Query("SELECT p FROM Permission p JOIN p.authentifications a WHERE a.id = :authId")
    List<Permission> findPermissionsByAuthentificationId(@Param("authId") Long authId);

    // Find permissions by user ID
    @Query("SELECT p FROM Permission p JOIN p.authentifications a JOIN a.user u WHERE u.id = :userId")
    List<Permission> findPermissionsByUserId(@Param("userId") Long userId);

    // Check if user has permission
    @Query("SELECT CASE WHEN COUNT(p) > 0 THEN true ELSE false END FROM Permission p " +
            "JOIN p.authentifications a JOIN a.user u WHERE u.id = :userId AND p.nom = :permissionName")
    boolean hasPermission(@Param("userId") Long userId, @Param("permissionName") String permissionName);

    // Check if permission exists by nom
    boolean existsByNom(String nom);

    // Count permissions by role
    @Query("SELECT r.nom, COUNT(p) FROM Role r LEFT JOIN r.permissions p GROUP BY r.id")
    List<Object[]> countPermissionsByRole();

    // Find most used permissions
    @Query("SELECT p, COUNT(r) FROM Permission p LEFT JOIN p.roles r GROUP BY p.id ORDER BY COUNT(r) DESC")
    List<Object[]> findMostUsedPermissions();

    // Find top 10 recent permissions
    List<Permission> findTop10ByOrderByIdDesc();

    // Find by nom starting with
    List<Permission> findByNomStartingWith(String prefix);

    // Find by nom ending with
    List<Permission> findByNomEndingWith(String suffix);

    // Find by nom in list
    List<Permission> findByNomIn(List<String> noms);

    // Delete by nom
    void deleteByNom(String nom);
}