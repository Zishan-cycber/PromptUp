package com.promptup.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.promptup.dto.CompareRequest;
import com.promptup.model.Comparison;
import com.promptup.repository.ComparisonRepository;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.CompletableFuture;

@Service
public class ComparisonService {
    private final AiProviderService aiProviderService;
    private final ComparisonRepository repository;
    private final ObjectMapper mapper = new ObjectMapper();

    public ComparisonService(AiProviderService aiProviderService, ComparisonRepository repository) {
        this.aiProviderService = aiProviderService;
        this.repository = repository;
    }

    public Map<String, Object> compare(CompareRequest request) {
        List<CompletableFuture<Map<String, Object>>> futures = request.providers().stream()
                .map(String::toLowerCase)
                .distinct()
                .map(provider -> CompletableFuture.supplyAsync(() -> runProvider(provider, request.prompt())))
                .toList();

        List<Map<String, Object>> results = futures.stream().map(CompletableFuture::join).toList();

        try {
            Comparison comparison = new Comparison();
            comparison.setPrompt(request.prompt());
            comparison.setResultsJson(mapper.writeValueAsString(results));
            repository.save(comparison);
        } catch (Exception ignored) {
            // The comparison response should still be returned if history persistence fails.
        }

        return Map.of("prompt", request.prompt(), "results", results);
    }

    private Map<String, Object> runProvider(String provider, String prompt) {
        long start = System.currentTimeMillis();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("provider", provider);
        try {
            String answer = aiProviderService.generate(provider, prompt);
            result.put("answer", answer);
            result.put("status", "success");
        } catch (Exception e) {
            result.put("answer", "");
            result.put("status", "error");
            result.put("error", friendlyMessage(e));
        }
        result.put("durationMs", System.currentTimeMillis() - start);
        return result;
    }

    private String friendlyMessage(Exception e) {
        String message = e.getMessage();
        if (message == null || message.isBlank()) return "The provider request failed.";
        return message.length() > 300 ? message.substring(0, 300) : message;
    }
}
