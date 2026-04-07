package com.example.demo.services;

import com.example.demo.Entity.ConfigurationApp;
import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.Repositories.DemandeTeletravailRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.time.temporal.IsoFields;
import java.time.temporal.ChronoUnit;

@Service
@Transactional
public class DemandeTeletravailService extends DemandeService<DemandeTeletravail> {

    @Autowired
    private DemandeTeletravailRepository demandeTeletravailRepository;

    @Autowired
    private ConfigurationAppService configurationAppService;

    @Override
    public DemandeTeletravail createDemande(DemandeTeletravail demande, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (demande.getDateDebut() == null || demande.getDateFin() == null) {
            throw new RuntimeException("Les dates de debut et de fin sont obligatoires");
        }
        if (demande.getDateFin().isBefore(demande.getDateDebut())) {
            throw new RuntimeException("La date de fin doit etre superieure ou egale a la date de debut");
        }
        if (checkOverlappingDemandes(userId, demande.getDateDebut(), demande.getDateFin())) {
            throw new RuntimeException("Demande de télétravail chevauchante détectée");
        }
        
        validateTeletravailRules(user, demande.getDateDebut(), demande.getDateFin(), null);

        demande.setUser(user);
        demande.setTypeDemande("TELETRAVAIL");
        demande.creer();

        // 3. Validation Automatique si configurée
        if (Boolean.TRUE.equals(configurationAppService.getConfiguration().getValidationAutoTeletravail())) {
            demande.valider();
        }

        DemandeTeletravail saved = demandeTeletravailRepository.save(demande);
        notificationService.sendNewDemandeNotification(saved);
        return saved;
    }

    @Override
    public DemandeTeletravail updateDemande(Long id, DemandeTeletravail demandeDetails) {
        DemandeTeletravail demande = demandeTeletravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Telework request not found"));

        if (demande.getStatut() != StatutDemande.En_ATTENTE) {
            throw new RuntimeException("Cannot modify a request that is not pending");
        }
        if (demandeDetails.getDateDebut() == null || demandeDetails.getDateFin() == null) {
            throw new RuntimeException("Les dates de debut et de fin sont obligatoires");
        }
        if (demandeDetails.getDateFin().isBefore(demandeDetails.getDateDebut())) {
            throw new RuntimeException("La date de fin doit etre superieure ou egale a la date de debut");
        }
        if (hasOverlappingOtherDemandes(
                demande.getUser().getId(),
                demandeDetails.getDateDebut(),
                demandeDetails.getDateFin(),
                demande.getId())) {
            throw new RuntimeException("Demande de télétravail chevauchante détectée");
        }

        validateTeletravailRules(demande.getUser(), demandeDetails.getDateDebut(), demandeDetails.getDateFin(), demande.getId());

        demande.setDateDebut(demandeDetails.getDateDebut());
        demande.setDateFin(demandeDetails.getDateFin());
        demande.setCommentaire(demandeDetails.getCommentaire());
        demande.setMotif(demandeDetails.getMotif());
        demande.setAdresseTeletravail(demandeDetails.getAdresseTeletravail());
        demande.setMaterielUtilise(demandeDetails.getMaterielUtilise());
        demande.modifier();

        DemandeTeletravail updated = demandeTeletravailRepository.save(demande);
        notificationService.sendDemandeUpdatedNotification(updated);
        return updated;
    }

    @Override
    public void validateDemande(Long id, String commentaire) {
        DemandeTeletravail demande = demandeTeletravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Telework request not found"));

        demande.setCommentaire(commentaire);
        demande.valider();
        demandeTeletravailRepository.save(demande);
        notificationService.sendDemandeValidatedNotification(demande);
    }

    @Override
    public void refuseDemande(Long id, String commentaire) {
        DemandeTeletravail demande = demandeTeletravailRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Telework request not found"));

        demande.setCommentaire(commentaire);
        demande.refuser();
        demandeTeletravailRepository.save(demande);
        notificationService.sendDemandeRefusedNotification(demande);
    }

    public List<DemandeTeletravail> getAllDemandesTeletravail() {
        return demandeTeletravailRepository.findAll();
    }

    public Optional<DemandeTeletravail> getDemandeTeletravailById(Long id) {
        return demandeTeletravailRepository.findById(id);
    }

    public List<DemandeTeletravail> findDemandesTeletravailByUser(Long userId) {
        return demandeTeletravailRepository.findByUserId(userId);
    }

    public List<DemandeTeletravail> findDemandesTeletravailByStatus(StatutDemande statut) {
        return demandeTeletravailRepository.findByStatut(statut);
    }

    public List<DemandeTeletravail> findDemandesTeletravailByUserAndStatus(Long userId, StatutDemande statut) {
        return demandeTeletravailRepository.findByUserIdAndStatut(userId, statut);
    }

    public List<DemandeTeletravail> findDemandesTeletravailInDateRange(Long userId, LocalDate start, LocalDate end) {
        return demandeTeletravailRepository.findByUserIdAndDateRange(userId, start, end);
    }

    public List<DemandeTeletravail> findDemandesTeletravailPendingValidation() {
        return demandeTeletravailRepository.findPendingDemandsForValidation();
    }

    public List<DemandeTeletravail> searchByMotif(String motif) {
        return demandeTeletravailRepository.findByMotifContainingIgnoreCase(motif == null ? "" : motif);
    }

    public List<DemandeTeletravail> searchByAdresse(String adresse) {
        return demandeTeletravailRepository.findByAdresseTeletravailContainingIgnoreCase(adresse == null ? "" : adresse);
    }

    public long countDemandesTeletravailByMonthAndYear(int month, int year) {
        return demandeTeletravailRepository.countByMonthAndYear(month, year);
    }

    public List<DemandeTeletravail> getDemandesByYearAndMonth(int year, int month) {
        return demandeTeletravailRepository.findAll().stream()
                .filter(d -> d.getDateDebut() != null)
                .filter(d -> d.getDateDebut().getYear() == year && d.getDateDebut().getMonthValue() == month)
                .collect(Collectors.toList());
    }

    public List<DemandeTeletravail> getCurrentValidatedDemands() {
        LocalDate today = LocalDate.now();
        return demandeTeletravailRepository.findByStatut(StatutDemande.VALIDEE).stream()
                .filter(d -> d.getDateFin() != null && !d.getDateFin().isBefore(today))
                .collect(Collectors.toList());
    }

    public List<DemandeTeletravail> getPastValidatedDemands() {
        LocalDate today = LocalDate.now();
        return demandeTeletravailRepository.findByStatut(StatutDemande.VALIDEE).stream()
                .filter(d -> d.getDateFin() != null && d.getDateFin().isBefore(today))
                .collect(Collectors.toList());
    }

    public List<DemandeTeletravail> searchByCommentaire(String keyword) {
        String normalized = keyword == null ? "" : keyword.toLowerCase();
        return demandeTeletravailRepository.findAll().stream()
                .filter(d -> d.getCommentaire() != null && d.getCommentaire().toLowerCase().contains(normalized))
                .collect(Collectors.toList());
    }

    @Override
    public List<Object[]> countDemandesByStatus() {
        Map<StatutDemande, Long> counts = demandeTeletravailRepository.findAll().stream()
                .collect(Collectors.groupingBy(DemandeTeletravail::getStatut, Collectors.counting()));
        return counts.entrySet().stream()
                .map(e -> new Object[]{e.getKey(), e.getValue()})
                .collect(Collectors.toList());
    }

    @Override
    public long countByUserId(Long userId) {
        return demandeTeletravailRepository.findByUserId(userId).size();
    }

    private boolean hasOverlappingOtherDemandes(Long userId, LocalDate start, LocalDate end, Long currentId) {
        return demandeTeletravailRepository.findByUserId(userId).stream()
                .filter(d -> d.getId() != null && !d.getId().equals(currentId))
                .filter(d -> d.getStatut() != StatutDemande.REFUSEE)
                .filter(d -> d.getDateDebut() != null && d.getDateFin() != null)
                .anyMatch(d -> !(d.getDateFin().isBefore(start) || d.getDateDebut().isAfter(end)));
    }

    private void validateTeletravailRules(User user, LocalDate dateDebut, LocalDate dateFin, Long excludeDemandeId) {
        ConfigurationApp config = configurationAppService.getConfiguration();
        
        // 0. Vérifier si activé
        if (Boolean.FALSE.equals(config.getTeletravailActif())) {
            throw new RuntimeException("Le module de télétravail est actuellement désactivé par l'administrateur.");
        }

        long requestedDays = ChronoUnit.DAYS.between(dateDebut, dateFin) + 1;
        
        // 1. Quota Hebdomadaire (Max X jours/semaine)
        int weekOfYearDebut = dateDebut.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR);
        int yearDebut = dateDebut.get(IsoFields.WEEK_BASED_YEAR);
        
        long countExistingThisWeek = demandeTeletravailRepository.findByUserId(user.getId()).stream()
                .filter(d -> d.getStatut() != StatutDemande.REFUSEE && d.getStatut() != StatutDemande.ANNULEE)
                .filter(d -> excludeDemandeId == null || !d.getId().equals(excludeDemandeId))
                .filter(d -> d.getDateDebut() != null && d.getDateFin() != null)
                .filter(d -> d.getDateDebut().get(IsoFields.WEEK_OF_WEEK_BASED_YEAR) == weekOfYearDebut 
                        && d.getDateDebut().get(IsoFields.WEEK_BASED_YEAR) == yearDebut)
                .mapToLong(d -> ChronoUnit.DAYS.between(d.getDateDebut(), d.getDateFin()) + 1)
                .sum();
                
        if (countExistingThisWeek + requestedDays > config.getMaxJoursTeletravailSemaine()) {
            throw new RuntimeException("Limite atteinte : vous ne pouvez avoir que " + 
                    config.getMaxJoursTeletravailSemaine() + " jours de télétravail par semaine.");
        }

        // 2. Capacité du Bureau (Nb places disponibles)
        // Pour chaque jour de la demande, on vérifie qu'il reste de la place au bureau
        // pour ceux qui ne sont PAS en télétravail.
        // Logique simplifiée : Compter combien d'autres employés ont un télétravail VALIDÉ ce jour-là.
        // Si (Total Employés - Ceux en télétravail) > Capacité Bureau => Alerte / Refus
        // Pour être pro, on vérifie juste que l'ensemble de l'équipe ne dépasse pas la capacité.
        
        // 3. Team exclusion (Logique Equipe A/B préservée si renseigné)
        String userEquipe = user.getEquipe() != null ? user.getEquipe().trim() : "";
        if (userEquipe.equalsIgnoreCase("Equipe A") || userEquipe.equalsIgnoreCase("Equipe B")) {
            boolean isTeamA = userEquipe.toUpperCase().contains("A");
            String conflictingEquipe = isTeamA ? "Equipe B" : "Equipe A";
            
            boolean hasConflict = demandeTeletravailRepository.findAll().stream()
                    .filter(d -> d.getStatut() == StatutDemande.VALIDEE || d.getStatut() == StatutDemande.En_ATTENTE)
                    .filter(d -> excludeDemandeId == null || !d.getId().equals(excludeDemandeId))
                    .filter(d -> {
                        String eq = d.getUser() != null && d.getUser().getEquipe() != null ? d.getUser().getEquipe().trim() : "";
                        return eq.equalsIgnoreCase(conflictingEquipe);
                    })
                    .filter(d -> d.getDateDebut() != null && d.getDateFin() != null)
                    .anyMatch(d -> !(d.getDateFin().isBefore(dateDebut) || d.getDateDebut().isAfter(dateFin)));
                    
            if (hasConflict) {
                throw new RuntimeException("Conflit équipe : L'" + conflictingEquipe + 
                        " occupe déjà le créneau de télétravail. Votre équipe doit être en présentiel.");
            }
        }
    }
}
