package com.example.demo.Repositories;

import com.example.demo.Entity.PosteTravail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PosteTravailRepository extends JpaRepository<PosteTravail, Long> {
    List<PosteTravail> findByDisponible(Boolean disponible);
    List<PosteTravail> findBySalleId(Long salleId);
    long countByDisponible(Boolean disponible);
}
