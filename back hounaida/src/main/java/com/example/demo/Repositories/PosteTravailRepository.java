package com.example.demo.Repositories;

import com.example.demo.Entity.PosteTravail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PosteTravailRepository extends JpaRepository<PosteTravail, Long> {
    
    List<PosteTravail> findByEstDisponibleTrue();
    
    Optional<PosteTravail> findByNumeroPoste(String numeroPoste);
    
    List<PosteTravail> findByBatiment(String batiment);
    
    List<PosteTravail> findByEtage(int etage);
    
    long countByEstDisponibleTrue();
}