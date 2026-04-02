package com.example.demo.Controllers;

import com.example.demo.Entity.DemandeConge;
import com.example.demo.Entity.DemandeTeletravail;
import com.example.demo.Entity.User;
import com.example.demo.Enum.StatutDemande;
import com.example.demo.services.UserService;
import com.example.demo.services.EquipeService;
import com.example.demo.services.SalleService;
import com.example.demo.services.DemandeCongeService;
import com.example.demo.services.DemandeTeletravailService;
import com.example.demo.Repositories.DemandeCongeRepository;
import com.example.demo.Repositories.DemandeTeletravailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class StatsController {

    private final UserService userService;
    private final EquipeService equipeService;
    private final SalleService salleService;
    private final DemandeCongeService demandeCongeService;
    private final DemandeTeletravailService demandeTeletravailService;
    private final DemandeCongeRepository demandeCongeRepository;
    private final DemandeTeletravailRepository demandeTeletravailRepository;

    @GetMapping
    public ResponseEntity<Map<String, Long>> getDashboardStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("utilisateurs", userService.countUsers());
        stats.put("chefs", userService.countUsersByRole("CHEF_DE_PROJET"));
        stats.put("equipes", equipeService.countEquipes());
        stats.put("salles", salleService.countSalles());
        return ResponseEntity.ok(stats);
    }

    /**
     * Dashboard employe.
     * Les quotas (totaux) sont attribues aleatoirement mais de facon stable
     * pour chaque employe (basee sur son id), tandis que les jours utilises
     * sont calcules depuis ses demandes.
     */
    @GetMapping("/employe/{userId}/dashboard")
    public ResponseEntity<?> getEmployeDashboardStats(@PathVariable Long userId) {
        User user = userService.getUserById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        int currentYear = LocalDate.now().getYear();

        List<DemandeConge> demandesConge = demandeCongeService.findDemandesCongeByUser(userId);
        long congesPris = sumCongeDays(demandesConge, currentYear, StatutDemande.VALIDEE, false);
        long congesPrevus = sumCongeDays(demandesConge, currentYear, StatutDemande.En_ATTENTE, false);
        long rttPris = sumCongeDays(demandesConge, currentYear, StatutDemande.VALIDEE, true);
        long rttPrevus = sumCongeDays(demandesConge, currentYear, StatutDemande.En_ATTENTE, true);

        List<DemandeTeletravail> demandesTeletravail = demandeTeletravailService.findDemandesTeletravailByUser(userId);
        long teletravailEffectue = sumTeletravailDays(demandesTeletravail, currentYear, StatutDemande.VALIDEE);
        long teletravailPrevu = sumTeletravailDays(demandesTeletravail, currentYear, StatutDemande.En_ATTENTE);

        long congesTotal = ensureQuota(
                randomQuota(userId, currentYear, 22, 30, 1),
                congesPris,
                userId,
                currentYear,
                11
        );
        long rttTotal = ensureQuota(
                randomQuota(userId, currentYear, 6, 12, 2),
                rttPris,
                userId,
                currentYear,
                12
        );
        long teletravailTotal = ensureQuota(
                randomQuota(userId, currentYear, 15, 25, 3),
                teletravailEffectue,
                userId,
                currentYear,
                13
        );

        Map<String, Object> conges = new HashMap<>();
        conges.put("disponible", Math.max(0, congesTotal - congesPris));
        conges.put("pris", congesPris);
        conges.put("prevus", congesPrevus);
        conges.put("total", congesTotal);

        Map<String, Object> rtt = new HashMap<>();
        rtt.put("disponible", Math.max(0, rttTotal - rttPris));
        rtt.put("pris", rttPris);
        rtt.put("prevus", rttPrevus);
        rtt.put("total", rttTotal);

        Map<String, Object> teletravail = new HashMap<>();
        teletravail.put("disponible", Math.max(0, teletravailTotal - teletravailEffectue));
        teletravail.put("effectue", teletravailEffectue);
        teletravail.put("prevus", teletravailPrevu);
        teletravail.put("total", teletravailTotal);

        Map<String, Object> payload = new HashMap<>();
        payload.put("userId", userId);
        payload.put("year", currentYear);
        payload.put("conges", conges);
        payload.put("rtt", rtt);
        payload.put("teletravail", teletravail);

        return ResponseEntity.ok(payload);
    }

    // Get stats for a specific chef's team
    @GetMapping("/chef/{chefId}/equipe")
    public ResponseEntity<Map<String, Object>> getChefEquipeStats(@PathVariable Long chefId) {
        Map<String, Object> stats = new HashMap<>();
        
        // Get the chef's team (users with the same equipe as the chef)
        User chef = userService.getUserById(chefId).orElse(null);
        if (chef == null || chef.getEquipe() == null) {
            return ResponseEntity.ok(stats);
        }
        
        String equipeName = chef.getEquipe();
        List<User> teamMembers = userService.getUsersByEquipe(equipeName);
        
        stats.put("totalMembers", teamMembers.size());
        stats.put("equipeName", equipeName);
        stats.put("members", teamMembers.stream().map(this::toUserMap).collect(Collectors.toList()));
        
        return ResponseEntity.ok(stats);
    }

    // Get today's status for the chef's team - RETURNS GLOBAL STATS if no equipe
    @GetMapping("/chef/{chefId}/today")
    public ResponseEntity<Map<String, Object>> getTodayStats(@PathVariable Long chefId) {
        Map<String, Object> stats = new HashMap<>();
        
        try {
            User chef = userService.getUserById(chefId).orElse(null);
            if (chef == null) {
                stats.put("totalEmployes", 0L);
                stats.put("enConge", 0L);
                stats.put("enTeletravail", 0L);
                stats.put("enPresentiel", 0L);
                stats.put("employesEnConge", List.of());
                stats.put("employesEnTeletravail", List.of());
                return ResponseEntity.ok(stats);
            }
            
            // Get team members - if no equipe, get all EMPLOYE users
            List<User> teamMembers;
            String equipeName = chef.getEquipe();
            
            if (equipeName == null || equipeName.isBlank()) {
                // Get all employees (users with role EMPLOYE or no role)
                teamMembers = userService.getAllUsers().stream()
                    .filter(u -> u.getRole() == null || 
                                u.getRole().getNom() == null ||
                                u.getRole().getNom().equals("EMPLOYE"))
                    .collect(Collectors.toList());
            } else {
                teamMembers = userService.getUsersByEquipe(equipeName);
            }
            
            LocalDate today = LocalDate.now();
            
            // Count employees on leave today
            List<Map<String, Object>> employesEnConge = demandeCongeRepository
                .findByStatut(StatutDemande.VALIDEE)
                .stream()
                .filter(d -> d.getUser() != null && 
                            teamMembers.stream().anyMatch(m -> m.getId().equals(d.getUser().getId())) &&
                            d.getDateDebut() != null && d.getDateFin() != null &&
                            !d.getDateDebut().isAfter(today) && 
                            !d.getDateFin().isBefore(today))
                .map(d -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", d.getUser().getId());
                    m.put("nom", d.getUser().getNom());
                    m.put("prenom", d.getUser().getPrenom());
                    m.put("typeConge", d.getTypeConge() != null ? d.getTypeConge().getLibelle() : "Congé");
                    return m;
                })
                .collect(Collectors.toList());
            
            // Count employees on remote work today
            List<Map<String, Object>> employesEnTeletravail = demandeTeletravailRepository
                .findByStatut(StatutDemande.VALIDEE)
                .stream()
                .filter(d -> d.getUser() != null && 
                            teamMembers.stream().anyMatch(m -> m.getId().equals(d.getUser().getId())) &&
                            d.getDateDebut() != null && d.getDateFin() != null &&
                            !d.getDateDebut().isAfter(today) && 
                            !d.getDateFin().isBefore(today))
                .map(d -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", d.getUser().getId());
                    m.put("nom", d.getUser().getNom());
                    m.put("prenom", d.getUser().getPrenom());
                    return m;
                })
                .collect(Collectors.toList());
            
            // Get IDs of employees on leave or remote work
            Set<Long> notPresentIds = new java.util.HashSet<>();
            employesEnConge.forEach(e -> notPresentIds.add((Long) e.get("id")));
            employesEnTeletravail.forEach(e -> notPresentIds.add((Long) e.get("id")));
            
            // Calculate presentiel (team members not on leave or remote)
            long enConge = employesEnConge.size();
            long enTeletravail = employesEnTeletravail.size();
            long enPresentiel = teamMembers.stream()
                .filter(u -> !notPresentIds.contains(u.getId()))
                .count();
            
            stats.put("totalEmployes", (long) teamMembers.size());
            stats.put("enConge", enConge);
            stats.put("enTeletravail", enTeletravail);
            stats.put("enPresentiel", Math.max(0, enPresentiel));
            stats.put("employesEnConge", employesEnConge);
            stats.put("employesEnTeletravail", employesEnTeletravail);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            // Log the error and return default values
            e.printStackTrace();
            stats.put("totalEmployes", 0L);
            stats.put("enConge", 0L);
            stats.put("enTeletravail", 0L);
            stats.put("enPresentiel", 0L);
            stats.put("employesEnConge", List.of());
            stats.put("employesEnTeletravail", List.of());
            return ResponseEntity.ok(stats);
        }
    }

    // Get team request statistics for a chef (validated/rejected counts)
    @GetMapping("/chef/{chefId}/team-requests")
    public ResponseEntity<Map<String, Object>> getTeamRequestStats(@PathVariable Long chefId) {
        Map<String, Object> stats = new HashMap<>();
        
        try {
            User chef = userService.getUserById(chefId).orElse(null);
            if (chef == null) {
                stats.put("enAttente", 0L);
                stats.put("validees", 0L);
                stats.put("refusees", 0L);
                return ResponseEntity.ok(stats);
            }
            
            // Get team members
            List<User> teamMembers;
            String equipeName = chef.getEquipe();
            
            if (equipeName == null || equipeName.isBlank()) {
                teamMembers = userService.getAllUsers().stream()
                    .filter(u -> u.getRole() == null || 
                                u.getRole().getNom() == null ||
                                u.getRole().getNom().equals("EMPLOYE"))
                    .collect(Collectors.toList());
            } else {
                teamMembers = userService.getUsersByEquipe(equipeName);
            }
            
            Set<Long> teamMemberIds = teamMembers.stream()
                .map(User::getId)
                .collect(Collectors.toSet());
            
            // Count pending requests from team members
            long enAttente = demandeCongeRepository.findByStatut(StatutDemande.En_ATTENTE).stream()
                .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
                .count();
            enAttente += demandeTeletravailRepository.findByStatut(StatutDemande.En_ATTENTE).stream()
                .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
                .count();
            
            // Count validated requests
            long validees = demandeCongeRepository.findByStatut(StatutDemande.VALIDEE).stream()
                .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
                .count();
            validees += demandeTeletravailRepository.findByStatut(StatutDemande.VALIDEE).stream()
                .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
                .count();
            
            // Count rejected requests
            long refusees = demandeCongeRepository.findByStatut(StatutDemande.REFUSEE).stream()
                .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
                .count();
            refusees += demandeTeletravailRepository.findByStatut(StatutDemande.REFUSEE).stream()
                .filter(d -> d.getUser() != null && teamMemberIds.contains(d.getUser().getId()))
                .count();
            
            stats.put("enAttente", enAttente);
            stats.put("validees", validees);
            stats.put("refusees", refusees);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            e.printStackTrace();
            stats.put("enAttente", 0L);
            stats.put("validees", 0L);
            stats.put("refusees", 0L);
            return ResponseEntity.ok(stats);
        }
    }

    // Get all users grouped by equipe
    @GetMapping("/users/by-equipe")
    public ResponseEntity<Map<String, List<Map<String, Object>>>> getUsersByEquipe() {
        Map<String, List<Map<String, Object>>> usersByEquipe = new HashMap<>();
        
        List<User> allUsers = userService.getAllUsers();
        
        for (User user : allUsers) {
            String equipe = user.getEquipe() != null ? user.getEquipe() : "Sans équipe";
            usersByEquipe.computeIfAbsent(equipe, k -> new java.util.ArrayList<>())
                        .add(toUserMap(user));
        }
        
        return ResponseEntity.ok(usersByEquipe);
    }

    private Map<String, Object> toUserMap(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("nom", user.getNom());
        map.put("prenom", user.getPrenom());
        map.put("email", user.getEmail());
        map.put("equipe", user.getEquipe());
        map.put("role", user.getRole() != null ? user.getRole().getNom() : "EMPLOYE");
        return map;
    }

    // Get all employees for planning (no filtering by equipe)
    @GetMapping("/employees")
    public ResponseEntity<List<Map<String, Object>>> getAllEmployees() {
        List<Map<String, Object>> employees = userService.getAllUsers().stream()
            .map(this::toUserMap)
            .collect(Collectors.toList());
        return ResponseEntity.ok(employees);
    }

    private long sumCongeDays(List<DemandeConge> demandes, int year, StatutDemande statut, boolean onlyRtt) {
        return demandes.stream()
                .filter(d -> d.getDateDebut() != null && d.getDateDebut().getYear() == year)
                .filter(d -> d.getStatut() == statut)
                .filter(d -> {
                    String code = d.getTypeConge() != null ? d.getTypeConge().getCode() : null;
                    boolean isRtt = "RTT".equalsIgnoreCase(code);
                    return onlyRtt == isRtt;
                })
                .mapToLong(d -> safeDuration(d.getDateDebut(), d.getDateFin()))
                .sum();
    }

    private long sumTeletravailDays(List<DemandeTeletravail> demandes, int year, StatutDemande statut) {
        return demandes.stream()
                .filter(d -> d.getDateDebut() != null && d.getDateDebut().getYear() == year)
                .filter(d -> d.getStatut() == statut)
                .mapToLong(d -> safeDuration(d.getDateDebut(), d.getDateFin()))
                .sum();
    }

    private long safeDuration(LocalDate start, LocalDate end) {
        if (start == null || end == null || end.isBefore(start)) {
            return 0;
        }
        return ChronoUnit.DAYS.between(start, end) + 1;
    }

    private long randomQuota(Long userId, int year, int min, int max, int salt) {
        Random random = new Random((userId * 1_000_003L) + (year * 97L) + (salt * 53L));
        return min + random.nextInt((max - min) + 1);
    }

    private long ensureQuota(long baseQuota, long usedDays, Long userId, int year, int salt) {
        Random random = new Random((userId * 2_000_033L) + (year * 193L) + (salt * 71L));
        long safetyMargin = 1 + random.nextInt(4);
        return Math.max(baseQuota, usedDays + safetyMargin);
    }
}
