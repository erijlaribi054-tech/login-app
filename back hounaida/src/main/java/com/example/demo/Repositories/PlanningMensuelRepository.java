package com.example.demo.Repositories;

import com.example.demo.Entity.PlanningMensuel;
import com.example.demo.Entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlanningMensuelRepository extends JpaRepository<PlanningMensuel, Long> {
    
    List<PlanningMensuel> findByUser(User user);
    
    Optional<PlanningMensuel> findByUserAndAnneeAndMois(User user, int annee, int mois);
    
    List<PlanningMensuel> findByAnneeAndMois(int annee, int mois);
    
    List<PlanningMensuel> findByUserIdOrderByAnneeDescMoisDesc(Long userId);
}