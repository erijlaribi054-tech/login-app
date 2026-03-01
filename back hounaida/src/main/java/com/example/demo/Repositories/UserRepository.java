package com.example.demo.Repositories;

import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    List<User> findByNomContainingIgnoreCase(String nom);

    boolean existsByEmail(String email);

    List<User> findByActifTrue();

    List<User> findByActifFalse();

    @Query("SELECT COUNT(DISTINCT u) FROM User u " +
           "LEFT JOIN u.authentification a " +
           "LEFT JOIN a.roles r " +
           "LEFT JOIN u.role ur " +
           "WHERE r.nom = :roleName OR ur.nom = :roleName")
    long countByRole(@Param("roleName") String roleName);

    @Query("SELECT DISTINCT u FROM User u " +
           "LEFT JOIN u.authentification a " +
           "LEFT JOIN a.roles r " +
           "LEFT JOIN u.role ur " +
           "WHERE r.nom = :roleName OR ur.nom = :roleName")
    List<User> findByRoleName(@Param("roleName") String roleName);

    // Find user by email with authentification and roles eagerly loaded
    @Query("""
SELECT u FROM User u
LEFT JOIN FETCH u.authentification a
LEFT JOIN FETCH a.roles
WHERE u.email = :email
""")
    Optional<User> findByEmailWithRoles(@Param("email") String email);

    // Find users by equipe
    List<User> findByEquipe(String equipe);
}
