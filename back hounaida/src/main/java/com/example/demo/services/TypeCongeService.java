package com.example.demo.services;

import com.example.demo.Entity.TypeConge;
import com.example.demo.Repositories.TypeCongeRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class TypeCongeService {

    @Autowired
    private TypeCongeRepository typeCongeRepository;

    // ==================== CRUD METHODS ====================

    // Create or update leave type
    public TypeConge saveTypeConge(TypeConge typeConge) {
        if (typeConge.getId() == null) {
            // New type
            if (typeCongeRepository.existsByCode(typeConge.getCode())) {
                throw new RuntimeException("Leave type with code '" + typeConge.getCode() + "' already exists");
            }
            if (typeCongeRepository.existsByLibelle(typeConge.getLibelle())) {
                throw new RuntimeException("Leave type with libelle '" + typeConge.getLibelle() + "' already exists");
            }
        } else {
            // Update - check uniqueness excluding current ID
            Optional<TypeConge> existingByCode = typeCongeRepository.findByCode(typeConge.getCode());
            if (existingByCode.isPresent() && !existingByCode.get().getId().equals(typeConge.getId())) {
                throw new RuntimeException("Leave type with code '" + typeConge.getCode() + "' already exists");
            }

            Optional<TypeConge> existingByLibelle = typeCongeRepository.findByLibelle(typeConge.getLibelle());
            if (existingByLibelle.isPresent() && !existingByLibelle.get().getId().equals(typeConge.getId())) {
                throw new RuntimeException("Leave type with libelle '" + typeConge.getLibelle() + "' already exists");
            }
        }
        return typeCongeRepository.save(typeConge);
    }

    // Get leave type by ID
    public Optional<TypeConge> getTypeCongeById(Long id) {
        return typeCongeRepository.findById(id);
    }

    // Get leave type by code
    public Optional<TypeConge> getTypeCongeByCode(String code) {
        return typeCongeRepository.findByCode(code);
    }

    // Get leave type by libelle
    public Optional<TypeConge> getTypeCongeByLibelle(String libelle) {
        return typeCongeRepository.findByLibelle(libelle);
    }

    // Get all leave types
    public List<TypeConge> getAllTypeConges() {
        return typeCongeRepository.findAll();
    }

    // Get active leave types
    public List<TypeConge> getActiveTypeConges() {
        return typeCongeRepository.findAllActive();
    }

    // Search leave types
    public List<TypeConge> searchTypeConges(String keyword) {
        return typeCongeRepository.searchByKeyword(keyword);
    }

    // Update leave type
    public TypeConge updateTypeConge(Long id, TypeConge typeCongeDetails) {
        TypeConge typeConge = typeCongeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found with id: " + id));

        // Check code uniqueness if changed
        if (!typeConge.getCode().equals(typeCongeDetails.getCode())) {
            Optional<TypeConge> existingByCode = typeCongeRepository.findByCode(typeCongeDetails.getCode());
            if (existingByCode.isPresent()) {
                throw new RuntimeException("Leave type with code '" + typeCongeDetails.getCode() + "' already exists");
            }
            typeConge.setCode(typeCongeDetails.getCode());
        }

        // Check libelle uniqueness if changed
        if (!typeConge.getLibelle().equals(typeCongeDetails.getLibelle())) {
            Optional<TypeConge> existingByLibelle = typeCongeRepository.findByLibelle(typeCongeDetails.getLibelle());
            if (existingByLibelle.isPresent()) {
                throw new RuntimeException("Leave type with libelle '" + typeCongeDetails.getLibelle() + "' already exists");
            }
            typeConge.setLibelle(typeCongeDetails.getLibelle());
        }

        typeConge.setDescription(typeCongeDetails.getDescription());
        typeConge.setDureeMax(typeCongeDetails.getDureeMax());
        typeConge.setActif(typeCongeDetails.getActif());

        return typeCongeRepository.save(typeConge);
    }

    // Delete leave type
    public void deleteTypeConge(Long id) {
        TypeConge typeConge = typeCongeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found with id: " + id));

        if (!typeConge.getDemandesConge().isEmpty()) {
            throw new RuntimeException("Cannot delete leave type that has associated requests");
        }
        typeCongeRepository.deleteById(id);
    }

    // Activate/deactivate leave type
    public TypeConge setTypeCongeActive(Long id, boolean active) {
        TypeConge typeConge = typeCongeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found with id: " + id));
        typeConge.setActif(active);
        return typeCongeRepository.save(typeConge);
    }

    // ==================== BUSINESS METHODS ====================

    // Get available leave types
    public List<TypeConge> getAvailableLeaveTypes() {
        return typeCongeRepository.findAvailableTypes();
    }

    // Get types by max duration
    public List<TypeConge> getTypesByMaxDuration(int maxDuration) {
        return typeCongeRepository.findByDureeMaxGreaterThan(maxDuration);
    }

    // Get types by min duration
    public List<TypeConge> getTypesByMinDuration(int minDuration) {
        return typeCongeRepository.findByDureeMaxGreaterThanEqual(minDuration);
    }

    // Get types by duration range
    public List<TypeConge> getTypesByDurationRange(int min, int max) {
        return typeCongeRepository.findByDureeMaxBetween(min, max);
    }

    // Validate leave duration
    public boolean validateLeaveDuration(Long typeId, int requestedDays) {
        TypeConge typeConge = typeCongeRepository.findById(typeId)
                .orElseThrow(() -> new RuntimeException("Leave type not found with id: " + typeId));
        return requestedDays <= typeConge.getDureeMax();
    }

    // Get most used leave types
    public List<Object[]> getMostUsedLeaveTypes() {
        return typeCongeRepository.findMostUsedLeaveTypes();
    }

    // ==================== ADDITIONAL METHODS ====================

    // Count total leave types
    public long countTypeConges() {
        return typeCongeRepository.count();
    }

    // Count active leave types
    public long countActiveTypeConges() {
        return typeCongeRepository.countByActif(true);
    }

    // Get leave types by code pattern
    public List<TypeConge> getTypeCongesByCodePattern(String pattern) {
        return typeCongeRepository.findByCodeContainingIgnoreCase(pattern);
    }

    // Get leave types by libelle pattern
    public List<TypeConge> getTypeCongesByLibellePattern(String pattern) {
        return typeCongeRepository.findByLibelleContainingIgnoreCase(pattern);
    }

    // Activate multiple leave types
    public List<TypeConge> activateMultipleTypeConges(List<Long> ids) {
        List<TypeConge> types = typeCongeRepository.findAllById(ids);
        types.forEach(t -> t.setActif(true));
        return typeCongeRepository.saveAll(types);
    }

    // Deactivate multiple leave types
    public List<TypeConge> deactivateMultipleTypeConges(List<Long> ids) {
        List<TypeConge> types = typeCongeRepository.findAllById(ids);
        types.forEach(t -> t.setActif(false));
        return typeCongeRepository.saveAll(types);
    }

    // Get leave type statistics
    public List<Object[]> getTypeCongeStatistics() {
        return typeCongeRepository.findMostUsedLeaveTypes();
    }

    // Check if code exists
    public boolean codeExists(String code) {
        return typeCongeRepository.existsByCode(code);
    }

    // Check if libelle exists
    public boolean libelleExists(String libelle) {
        return typeCongeRepository.existsByLibelle(libelle);
    }
}
