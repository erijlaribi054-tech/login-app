package com.example.demo.Repositories;

import com.example.demo.Entity.ConfigurationApp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConfigurationAppRepository extends JpaRepository<ConfigurationApp, Long> {
    /** Récupérer la configuration singleton (premier enregistrement) */
    Optional<ConfigurationApp> findFirstByOrderByIdAsc();
}
