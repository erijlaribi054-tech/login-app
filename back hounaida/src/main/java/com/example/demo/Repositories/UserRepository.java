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

    // Recuperer tous les utilisateurs d'une equipe donnee
    List<User> findByEquipe(String equipe);

    // Recuperer tous les utilisateurs par nom de role
    List<User> findByRoleNom(String roleNom);

    // Trouver un utilisateur par email
    Optional<User> findByEmail(String email);

    // Trouver un utilisateur par email avec authentification et roles
    @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.authentification a LEFT JOIN FETCH a.roles LEFT JOIN FETCH u.role WHERE u.email = :email")
    Optional<User> findByEmailWithAuthAndRoles(@Param("email") String email);
}