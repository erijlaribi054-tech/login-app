package com.example.demo.services;

import com.example.demo.Entity.User;
import com.example.demo.Repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Récupérer tous les utilisateurs
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Récupérer un utilisateur par ID
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    // Récupérer les utilisateurs d'une équipe spécifique
    public List<User> getUsersByEquipe(String equipeName) {
        return userRepository.findByEquipe(equipeName);
    }

    // Récupérer les utilisateurs par rôle (optionnel)
    public List<User> getUsersByRole(String roleName) {
        return userRepository.findByRoleNom(roleName);
    }

    // Créer un nouvel utilisateur
    public User createUser(User user) {
        return userRepository.save(user);
    }

    // Mettre à jour un utilisateur existant
    public User updateUser(Long id, User userDetails) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setNom(userDetails.getNom());
        user.setPrenom(userDetails.getPrenom());
        user.setEmail(userDetails.getEmail());
        user.setMotDePasse(userDetails.getMotDePasse());
        user.setRole(userDetails.getRole());
        user.setEquipe(userDetails.getEquipe());

        return userRepository.save(user);
    }

    // Supprimer un utilisateur
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(user);
    }

    // Trouver un utilisateur par email
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    // Trouver un utilisateur par email avec auth et roles (pour login)
    public Optional<User> getUserByEmailWithAuthAndRoles(String email) {
        return userRepository.findByEmailWithAuthAndRoles(email);
    }

    // Mettre à jour le mot de passe
    public void updatePassword(Long userId, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setMotDePasse(newPassword);
        userRepository.save(user);
    }

    // Compter tous les utilisateurs
    public long countUsers() {
        return userRepository.count();
    }

    // Compter les utilisateurs par rôle
    public long countUsersByRole(String roleName) {
        return userRepository.findByRoleNom(roleName).size();
    }
}
