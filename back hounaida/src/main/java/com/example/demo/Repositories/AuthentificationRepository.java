package com.example.demo.Repositories;

import com.example.demo.Entity.Authentification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AuthentificationRepository extends JpaRepository<Authentification, Long> {

    // Find by provider
    Optional<Authentification> findByProvider(String provider);

    // Find by provider and providerId (for OAuth)
    Optional<Authentification> findByProviderAndProviderId(String provider, String providerId);

    // Find by code2FA
    Optional<Authentification> findByCode2fa(String code2fa);

    // Find all expired 2FA codes
    // ✅ CORRECTION : LocalDateTime au lieu de Date
    @Query("SELECT a FROM Authentification a WHERE a.expirationCode < :currentDate")
    List<Authentification> findAllExpiredCodes(@Param("currentDate") LocalDateTime currentDate);

    // Find valid authentication by provider
    @Query("SELECT a FROM Authentification a WHERE a.provider = :provider AND a.expirationCode > :currentDate")
    Optional<Authentification> findValidAuthentificationByProvider(@Param("provider") String provider, @Param("currentDate") LocalDateTime currentDate);

    // Check if code is valid
    @Query("SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END FROM Authentification a " +
            "WHERE a.code2fa = :code AND a.expirationCode > :currentDate")
    boolean isValidCode(@Param("code") String code, @Param("currentDate") LocalDateTime currentDate);

    // Find by user ID
    @Query("SELECT a FROM Authentification a WHERE a.user.id = :userId")
    Optional<Authentification> findByUserId(@Param("userId") Long userId);

    // Find all with roles
    @Query("SELECT a FROM Authentification a LEFT JOIN FETCH a.roles WHERE a.id = :id")
    Optional<Authentification> findByIdWithRoles(@Param("id") Long id);

    // Find all with permissions
    @Query("SELECT a FROM Authentification a LEFT JOIN FETCH a.permissions WHERE a.id = :id")
    Optional<Authentification> findByIdWithPermissions(@Param("id") Long id);
}