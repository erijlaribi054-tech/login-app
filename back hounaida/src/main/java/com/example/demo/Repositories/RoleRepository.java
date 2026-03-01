package com.example.demo.Repositories;

import com.example.demo.Entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<Role, Long> {

        Optional<Role> findByNom(String nom);

        List<Role> findByNomContainingIgnoreCase(String nom);

        @Query("SELECT r FROM Role r LEFT JOIN FETCH r.permissions WHERE r.id = :roleId")
        Optional<Role> findRoleWithPermissions(@Param("roleId") Long roleId);

        @Query("SELECT DISTINCT r FROM Role r " +
                "LEFT JOIN r.authentifications a " +
                "LEFT JOIN a.user au " +
                "LEFT JOIN r.users u " +
                "WHERE au.id = :userId OR u.id = :userId")
        List<Role> findRolesByUserId(@Param("userId") Long userId);

        @Query("SELECT CASE WHEN COUNT(DISTINCT r) > 0 THEN true ELSE false END FROM Role r " +
                "LEFT JOIN r.authentifications a " +
                "LEFT JOIN a.user au " +
                "LEFT JOIN r.users u " +
                "WHERE (au.id = :userId OR u.id = :userId) AND r.nom = :roleName")
        boolean hasRole(@Param("userId") Long userId, @Param("roleName") String roleName);

        boolean existsByNom(String nom);
}

