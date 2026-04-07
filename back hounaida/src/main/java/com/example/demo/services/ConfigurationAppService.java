package com.example.demo.services;

import com.example.demo.Entity.ConfigurationApp;
import com.example.demo.Repositories.ConfigurationAppRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ConfigurationAppService {

    @Autowired
    private ConfigurationAppRepository configurationAppRepository;

    /** Récupérer la configuration (singleton - crée si inexistante) */
    public ConfigurationApp getConfiguration() {
        return configurationAppRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> {
                    ConfigurationApp defaultConfig = new ConfigurationApp();
                    defaultConfig.setTeletravailActif(true); // Toujours activé par défaut
                    return configurationAppRepository.save(defaultConfig);
                });
    }

    /** Forcer l'activation du télétravail (Méthode de secours) */
    public void enableTeletravailForce() {
        ConfigurationApp config = getConfiguration();
        if (Boolean.FALSE.equals(config.getTeletravailActif())) {
            config.setTeletravailActif(true);
            configurationAppRepository.save(config);
        }
    }

    /** Mettre à jour la configuration */
    public ConfigurationApp updateConfiguration(ConfigurationApp update) {
        ConfigurationApp config = getConfiguration();

        if (update.getMaxJoursTeletravailSemaine() != null) {
            config.setMaxJoursTeletravailSemaine(update.getMaxJoursTeletravailSemaine());
        }
        if (update.getNbPlacesPresentiel() != null) {
            config.setNbPlacesPresentiel(update.getNbPlacesPresentiel());
        }
        if (update.getJoursAcquisParMoisCP() != null) {
            config.setJoursAcquisParMoisCP(update.getJoursAcquisParMoisCP());
        }
        if (update.getJoursRttAnnuel() != null) {
            config.setJoursRttAnnuel(update.getJoursRttAnnuel());
        }
        if (update.getTeletravailActif() != null) {
            config.setTeletravailActif(update.getTeletravailActif());
        }
        if (update.getValidationAutoTeletravail() != null) {
            config.setValidationAutoTeletravail(update.getValidationAutoTeletravail());
        }

        return configurationAppRepository.save(config);
    }
}
