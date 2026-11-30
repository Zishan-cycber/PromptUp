package com.promptup.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptup.dto.CompareRequest;
import com.promptup.model.Comparison;
import com.promptup.repository.ComparisonRepository;
import com.promptup.service.AiProviderService;
import com.promptup.service.ComparisonService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final AiProviderService providers;
    private final ComparisonService comparisons;
    private final ComparisonRepository repository;
    private final ObjectMapper mapper = new ObjectMapper();

    public ApiController(AiProviderService providers, ComparisonService comparisons, ComparisonRepository repository) {
        this.providers = providers;
        this.comparisons = comparisons;
        this.repository = repository;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "application", "PromptUp API");
    }

    @GetMapping("/providers")
    public Map<String, Object> getProviders() {
        return providers.configuredProviders();
    }

    @PostMapping("/compare")
    public ResponseEntity<?> compare(@Valid @RequestBody CompareRequest request) {
        if (request.providers().size() > 4) {
            return ResponseEntity.badRequest().body(Map.of("error", "Select no more than four providers."));
        }
        return ResponseEntity.ok(comparisons.compare(request));
    }

    @GetMapping("/history")
    public List<Map<String, Object>> history() {
        return repository.findTop30ByOrderByCreatedAtDesc().stream().map(this::toSummary).toList();
    }

    @GetMapping("/history/{id}")
    public ResponseEntity<?> getHistory(@PathVariable Long id) {
        return repository.findById(id)
                .<ResponseEntity<?>>map(item -> ResponseEntity.ok(toDetail(item)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<Void> deleteHistory(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toSummary(Comparison item) {
        return Map.of("id", item.getId(), "prompt", item.getPrompt(),
                "createdAt", item.getCreatedAt().toString());
    }

    private Map<String, Object> toDetail(Comparison item) {
        try {
            return Map.of("id", item.getId(), "prompt", item.getPrompt(),
                    "createdAt", item.getCreatedAt().toString(),
                    "results", mapper.readValue(item.getResultsJson(), List.class));
        } catch (Exception e) {
            return Map.of("id", item.getId(), "prompt", item.getPrompt(),
                    "createdAt", item.getCreatedAt().toString(), "results", List.of());
        }
    }
}
