package com.example.demo.services;

import com.example.demo.Entity.Equipe;
import com.example.demo.Repositories.EquipeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class EquipeService {

    private final EquipeRepository equipeRepository;

    public List<Equipe> getAllEquipes() {
        return equipeRepository.findAll();
    }

    public Optional<Equipe> getEquipeById(Long id) {
        return equipeRepository.findById(id);
    }

    public Equipe createEquipe(Equipe equipe) {
        return equipeRepository.save(equipe);
    }

    public Equipe updateEquipe(Long id, Equipe equipeDetails) {
        Equipe equipe = equipeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Equipe not found with id: " + id));
        equipe.setNom(equipeDetails.getNom());
        equipe.setDescription(equipeDetails.getDescription());
        equipe.setChef(equipeDetails.getChef());
        equipe.setActive(equipeDetails.getActive());
        return equipeRepository.save(equipe);
    }

    public void deleteEquipe(Long id) {
        Equipe equipe = equipeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Equipe not found with id: " + id));
        equipeRepository.delete(equipe);
    }

    public long countEquipes() {
        return equipeRepository.count();
    }
}
