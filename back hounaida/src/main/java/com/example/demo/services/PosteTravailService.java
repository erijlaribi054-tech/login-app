package com.example.demo.services;

import com.example.demo.Entity.PosteTravail;
import com.example.demo.Repositories.PosteTravailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class PosteTravailService {

    private final PosteTravailRepository posteTravailRepository;

    public List<PosteTravail> getAllPostes() {
        return posteTravailRepository.findAll();
    }

    public List<PosteTravail> getPostesDisponibles() {
        return posteTravailRepository.findByEstDisponibleTrue();
    }

    public Optional<PosteTravail> getPosteById(Long id) {
        return posteTravailRepository.findById(id);
    }

    public Optional<PosteTravail> getPosteByNumero(String numeroPoste) {
        return posteTravailRepository.findByNumeroPoste(numeroPoste);
    }

    public List<PosteTravail> getPostesByBatiment(String batiment) {
        return posteTravailRepository.findByBatiment(batiment);
    }

    public List<PosteTravail> getPostesByEtage(int etage) {
        return posteTravailRepository.findByEtage(etage);
    }

    public PosteTravail createPoste(PosteTravail poste) {
        return posteTravailRepository.save(poste);
    }

    public PosteTravail updatePoste(Long id, PosteTravail posteDetails) {
        PosteTravail poste = posteTravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Poste non trouvé avec id: " + id));
        
        poste.setNumeroPoste(posteDetails.getNumeroPoste());
        poste.setBatiment(posteDetails.getBatiment());
        poste.setEtage(posteDetails.getEtage());
        poste.setEstDisponible(posteDetails.isEstDisponible());
        poste.setEstReserve(posteDetails.isEstReserve());
        poste.setTypePoste(posteDetails.getTypePoste());
        
        return posteTravailRepository.save(poste);
    }

    public void deletePoste(Long id) {
        posteTravailRepository.deleteById(id);
    }

    public long getNombrePostesDisponibles() {
        return posteTravailRepository.countByEstDisponibleTrue();
    }

    /**
     * Réserver un poste pour une date
     */
    public void reserverPoste(Long id) {
        PosteTravail poste = posteTravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Poste non trouvé"));
        
        if (!poste.isEstDisponible()) {
            throw new RuntimeException("Le poste n'est pas disponible");
        }
        
        poste.setEstReserve(true);
        poste.setEstDisponible(false);
        posteTravailRepository.save(poste);
    }

    /**
     * Libérer un poste
     */
    public void libererPoste(Long id) {
        PosteTravail poste = posteTravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Poste non trouvé"));
        
        poste.setEstReserve(false);
        poste.setEstDisponible(true);
        posteTravailRepository.save(poste);
    }
}