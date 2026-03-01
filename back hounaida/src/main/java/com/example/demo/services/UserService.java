package com.example.demo.services;

import com.example.demo.Entity.User;
import com.example.demo.Repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;

    // Récupérer tous les utilisateurs
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Récupérer un utilisateur par ID
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    // Récupérer un utilisateur par email
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    // Récupérer un utilisateur par email avec authentification et roles (eager loading)
    public Optional<User> getUserByEmailWithAuthAndRoles(String email) {
        return userRepository.findByEmailWithRoles(email);
    }

    // Créer un nouvel utilisateur
    public User createUser(User user) {
        // Vérifier si l'email existe déjà
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists: " + user.getEmail());
        }
        return userRepository.save(user);
    }

    // Mettre à jour un utilisateur
    public User updateUser(Long id, User userDetails) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        // Mise à jour des champs
        user.setNom(userDetails.getNom());
        user.setPrenom(userDetails.getPrenom());
        user.setEmail(userDetails.getEmail());
        user.setTelephone(userDetails.getTelephone());
        user.setEquipe(userDetails.getEquipe());
        user.setAdresse(userDetails.getAdresse());
        user.setDateNaissance(userDetails.getDateNaissance());
        user.setActif(userDetails.getActif());

        // Ne pas mettre à jour motDePasse ici (utiliser une méthode dédiée)
        // Ne pas mettre à jour authentification ici

        return userRepository.save(user);
    }

    // Mettre à jour le mot de passe
    public User updatePassword(Long id, String newPassword) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        user.setMotDePasse(newPassword);
        return userRepository.save(user);
    }

    // Activer/Désactiver un utilisateur
    public User setUserActive(Long id, boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        user.setActif(active);
        return userRepository.save(user);
    }

    // Supprimer un utilisateur
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        userRepository.delete(user);
    }

    // Authentifier un utilisateur
    public Optional<User> authenticateUser(String email, String password) {
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isPresent() && userOpt.get().getMotDePasse().equals(password)) {
            return userOpt;
        }
        return Optional.empty();
    }

    // Rechercher des utilisateurs par nom
    public List<User> searchUsersByName(String nom) {
        return userRepository.findByNomContainingIgnoreCase(nom);
    }

    // Récupérer tous les utilisateurs actifs
    public List<User> getAllActiveUsers() {
        return userRepository.findByActifTrue();
    }

    // Compter le nombre d'utilisateurs
    public long countUsers() {
        return userRepository.count();
    }

    // Compter le nombre d'utilisateurs par rôle
    public long countUsersByRole(String roleName) {
        return userRepository.countByRole(roleName);
    }

    // Récupérer les utilisateurs par équipe
    public List<User> getUsersByEquipe(String equipe) {
        return userRepository.findByEquipe(equipe);
    }
}
