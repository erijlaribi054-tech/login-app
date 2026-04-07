package com.example.demo.Entity;

import jakarta.persistence.*;

/**
 * Entité représentant la configuration globale de l'application.
 * Un seul enregistrement (singleton) gère les paramètres.
 */
@Entity
@Table(name = "configuration_app")
public class ConfigurationApp {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Nombre maximum de jours de télétravail par semaine par employé (défaut: 2) */
    @Column(name = "max_jours_teletravail_semaine", nullable = false)
    private Integer maxJoursTeletravailSemaine = 2;

    /** Nombre de places en présentiel disponibles par jour (défaut: 10) */
    @Column(name = "nb_places_presentiel", nullable = false)
    private Integer nbPlacesPresentiel = 10;

    /** Jours acquis par mois pour les congés payés (défaut: 1.67 = 20j/an) */
    @Column(name = "jours_acquis_par_mois_cp", nullable = false)
    private Double joursAcquisParMoisCP = 1.67;

    /** Nombre de jours de RTT par an (défaut: 10) */
    @Column(name = "jours_rtt_annuel", nullable = false)
    private Integer joursRttAnnuel = 10;

    /** Droit de télétravail activé globalement */
    @Column(name = "teletravail_actif", nullable = false)
    private Boolean teletravailActif = true;

    /** Validation automatique du télétravail si quota ok (false = toujours chef) */
    @Column(name = "validation_auto_teletravail", nullable = false)
    private Boolean validationAutoTeletravail = false;

    // ---- Constructeurs ----
    public ConfigurationApp() {}

    // ---- Getters & Setters ----
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getMaxJoursTeletravailSemaine() { return maxJoursTeletravailSemaine; }
    public void setMaxJoursTeletravailSemaine(Integer maxJoursTeletravailSemaine) {
        this.maxJoursTeletravailSemaine = maxJoursTeletravailSemaine;
    }

    public Integer getNbPlacesPresentiel() { return nbPlacesPresentiel; }
    public void setNbPlacesPresentiel(Integer nbPlacesPresentiel) {
        this.nbPlacesPresentiel = nbPlacesPresentiel;
    }

    public Double getJoursAcquisParMoisCP() { return joursAcquisParMoisCP; }
    public void setJoursAcquisParMoisCP(Double joursAcquisParMoisCP) {
        this.joursAcquisParMoisCP = joursAcquisParMoisCP;
    }

    public Integer getJoursRttAnnuel() { return joursRttAnnuel; }
    public void setJoursRttAnnuel(Integer joursRttAnnuel) {
        this.joursRttAnnuel = joursRttAnnuel;
    }

    public Boolean getTeletravailActif() { return teletravailActif; }
    public void setTeletravailActif(Boolean teletravailActif) {
        this.teletravailActif = teletravailActif;
    }

    public Boolean getValidationAutoTeletravail() { return validationAutoTeletravail; }
    public void setValidationAutoTeletravail(Boolean validationAutoTeletravail) {
        this.validationAutoTeletravail = validationAutoTeletravail;
    }
}
