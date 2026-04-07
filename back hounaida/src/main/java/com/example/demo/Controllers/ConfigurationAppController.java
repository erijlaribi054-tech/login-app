package com.example.demo.Controllers;

import com.example.demo.Entity.ConfigurationApp;
import com.example.demo.services.ConfigurationAppService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/configuration")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
public class ConfigurationAppController {

    @Autowired
    private ConfigurationAppService configurationAppService;

    /** GET /api/configuration — Récupérer la configuration actuelle */
    @GetMapping
    public ResponseEntity<ConfigurationApp> getConfiguration() {
        return ResponseEntity.ok(configurationAppService.getConfiguration());
    }

    /** PUT /api/configuration — Mettre à jour la configuration (admin seulement) */
    @PutMapping
    public ResponseEntity<ConfigurationApp> updateConfiguration(@RequestBody ConfigurationApp update) {
        ConfigurationApp updated = configurationAppService.updateConfiguration(update);
        return ResponseEntity.ok(updated);
    }
}
