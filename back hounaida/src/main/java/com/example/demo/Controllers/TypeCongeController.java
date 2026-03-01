package com.example.demo.Controllers;

import com.example.demo.Entity.TypeConge;
import com.example.demo.services.TypeCongeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
    @RestController
    @RequestMapping("/api/types-conge")
    @CrossOrigin(origins = "*")
    public class TypeCongeController {

        @Autowired
        private TypeCongeService typeCongeService;

        // Get all leave types
        @GetMapping
        public ResponseEntity<List<TypeConge>> getAllTypeConges() {
            List<TypeConge> types = typeCongeService.getAllTypeConges();
            return new ResponseEntity<>(types, HttpStatus.OK);
        }

        // Get active leave types
        @GetMapping("/active")
        public ResponseEntity<List<TypeConge>> getActiveTypeConges() {
            List<TypeConge> types = typeCongeService.getActiveTypeConges();
            return new ResponseEntity<>(types, HttpStatus.OK);
        }

        // Get available leave types
        @GetMapping("/available")
        public ResponseEntity<List<TypeConge>> getAvailableLeaveTypes() {
            List<TypeConge> types = typeCongeService.getAvailableLeaveTypes();
            return new ResponseEntity<>(types, HttpStatus.OK);
        }

        // Get leave type by ID
        @GetMapping("/{id}")
        public ResponseEntity<TypeConge> getTypeCongeById(@PathVariable Long id) {
            Optional<TypeConge> type = typeCongeService.getTypeCongeById(id);
            return type.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                    .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
        }

        // Get leave type by code
        @GetMapping("/code/{code}")
        public ResponseEntity<TypeConge> getTypeCongeByCode(@PathVariable String code) {
            Optional<TypeConge> type = typeCongeService.getTypeCongeByCode(code);
            return type.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                    .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
        }

        // Get leave type by libelle
        @GetMapping("/libelle/{libelle}")
        public ResponseEntity<TypeConge> getTypeCongeByLibelle(@PathVariable String libelle) {
            Optional<TypeConge> type = typeCongeService.getTypeCongeByLibelle(libelle);
            return type.map(value -> new ResponseEntity<>(value, HttpStatus.OK))
                    .orElseGet(() -> new ResponseEntity<>(HttpStatus.NOT_FOUND));
        }

        // Search leave types
        @GetMapping("/search")
        public ResponseEntity<List<TypeConge>> searchTypeConges(@RequestParam String keyword) {
            List<TypeConge> types = typeCongeService.searchTypeConges(keyword);
            return new ResponseEntity<>(types, HttpStatus.OK);
        }

        // Get types by max duration
        @GetMapping("/by-duration/max/{maxDuration}")
        public ResponseEntity<List<TypeConge>> getTypesByMaxDuration(@PathVariable int maxDuration) {
            List<TypeConge> types = typeCongeService.getTypesByMaxDuration(maxDuration);
            return new ResponseEntity<>(types, HttpStatus.OK);
        }

        // Get types by duration range
        @GetMapping("/by-duration/range")
        public ResponseEntity<List<TypeConge>> getTypesByDurationRange(
                @RequestParam int min,
                @RequestParam int max) {
            List<TypeConge> types = typeCongeService.getTypesByDurationRange(min, max);
            return new ResponseEntity<>(types, HttpStatus.OK);
        }

        // Create new leave type
        @PostMapping
        public ResponseEntity<?> createTypeConge(@RequestBody TypeConge typeConge) {
            try {
                TypeConge created = typeCongeService.saveTypeConge(typeConge);
                return new ResponseEntity<>(created, HttpStatus.CREATED);
            } catch (RuntimeException e) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", e.getMessage());
                return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
            }
        }

        // Update leave type
        @PutMapping("/{id}")
        public ResponseEntity<?> updateTypeConge(
                @PathVariable Long id,
                @RequestBody TypeConge typeConge) {
            try {
                TypeConge updated = typeCongeService.updateTypeConge(id, typeConge);
                return new ResponseEntity<>(updated, HttpStatus.OK);
            } catch (RuntimeException e) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", e.getMessage());
                return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
            }
        }

        // Delete leave type
        @DeleteMapping("/{id}")
        public ResponseEntity<?> deleteTypeConge(@PathVariable Long id) {
            try {
                typeCongeService.deleteTypeConge(id);
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Leave type deleted successfully");
                return new ResponseEntity<>(response, HttpStatus.OK);
            } catch (RuntimeException e) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", e.getMessage());
                return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
            }
        }

        // Activate leave type
        @PutMapping("/{id}/activate")
        public ResponseEntity<?> activateTypeConge(@PathVariable Long id) {
            try {
                TypeConge type = typeCongeService.setTypeCongeActive(id, true);
                return new ResponseEntity<>(type, HttpStatus.OK);
            } catch (RuntimeException e) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", e.getMessage());
                return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
            }
        }

        // Deactivate leave type
        @PutMapping("/{id}/deactivate")
        public ResponseEntity<?> deactivateTypeConge(@PathVariable Long id) {
            try {
                TypeConge type = typeCongeService.setTypeCongeActive(id, false);
                return new ResponseEntity<>(type, HttpStatus.OK);
            } catch (RuntimeException e) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", e.getMessage());
                return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
            }
        }

        // Validate leave duration
        @GetMapping("/{id}/validate-duration")
        public ResponseEntity<Map<String, Object>> validateLeaveDuration(
                @PathVariable Long id,
                @RequestParam int requestedDays) {
            try {
                boolean isValid = typeCongeService.validateLeaveDuration(id, requestedDays);
                Map<String, Object> response = new HashMap<>();
                response.put("typeId", id);
                response.put("requestedDays", requestedDays);
                response.put("valid", isValid);
                response.put("message", isValid ? "Duration is valid" : "Duration exceeds maximum allowed");
                return new ResponseEntity<>(response, HttpStatus.OK);
            } catch (RuntimeException e) {
                Map<String, Object> error = new HashMap<>();
                error.put("error", e.getMessage());
                return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
            }
        }

        // Get most used leave types
        @GetMapping("/statistics/most-used")
        public ResponseEntity<List<Object[]>> getMostUsedLeaveTypes() {
            List<Object[]> statistics = typeCongeService.getMostUsedLeaveTypes();
            return new ResponseEntity<>(statistics, HttpStatus.OK);
        }
    }
