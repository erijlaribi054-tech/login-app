package com.example.demo.Repositories;

import com.example.demo.Entity.SoldeConge;
import com.example.demo.Entity.User;
import com.example.demo.Entity.TypeConge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SoldeCongeRepository extends JpaRepository<SoldeConge, Long> {
    
    List<SoldeConge> findByUser(User user);
    
    Optional<SoldeConge> findByUserAndTypeCongeAndAnnee(User user, TypeConge typeConge, int annee);
    
    List<SoldeConge> findByUserAndAnnee(User user, int annee);
}
