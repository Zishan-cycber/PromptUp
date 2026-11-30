// package com.promptup.service;

// import com.fasterxml.jackson.databind.JsonNode;
// import com.fasterxml.jackson.databind.ObjectMapper;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.stereotype.Service;
// import org.springframework.web.reactive.function.client.WebClient;
// import java.util.LinkedHashMap;
// import java.util.Map;

// @Service
// public class AiProviderService {
//     private final WebClient client = WebClient.builder().build();
//     private final ObjectMapper mapper = new ObjectMapper();

//     @Value("${promptup.gemini.api-key}") private String geminiKey;
//     @Value("${promptup.gemini.model}") private String geminiModel;
//     @Value("${promptup.groq.api-key}") private String groqKey;
//     @Value("${promptup.groq.model}") private String groqModel;

//     public Map<String, Object> configuredProviders() {
//         Map<String, Object> providers = new LinkedHashMap<>();
//         providers.put("gemini", Map.of("name", "Google Gemini", "model", geminiModel, "configured", hasKey(geminiKey)));
//         providers.put("groq", Map.of("name", "Groq", "model", groqModel, "configured", hasKey(groqKey)));
//         return providers;
//     }

//     public String generate(String provider, String prompt) {
//         return switch (provider.toLowerCase()) {
//             case "gemini" -> callGemini(prompt);
//             case "groq" -> callGroq(prompt);
//             default -> throw new IllegalArgumentException("Unsupported provider: " + provider);
//         };
//     }

//     private String callGemini(String prompt) {
//         if (!hasKey(geminiKey)) throw new IllegalStateException("Gemini API key is not configured.");
//         String url = "https://generativelanguage.googleapis.com/v1beta/models/" + geminiModel
//                 + ":generateContent?key=" + geminiKey;

//         Map<String, Object> body = Map.of("contents", new Object[]{
//                 Map.of("parts", new Object[]{Map.of("text", prompt)})
//         });

//         String response = client.post().uri(url).bodyValue(body).retrieve()
//                 .bodyToMono(String.class).block();
//         try {
//             JsonNode root = mapper.readTree(response);
//             JsonNode text = root.at("/candidates/0/content/parts/0/text");
//             if (text.isMissingNode()) throw new IllegalStateException("Gemini returned no text. Check model access and quota.");
//             return text.asText();
//         } catch (Exception e) {
//             throw new IllegalStateException("Could not read Gemini response: " + e.getMessage(), e);
//         }
//     }

//     private String callGroq(String prompt) {
//         if (!hasKey(groqKey)) throw new IllegalStateException("Groq API key is not configured.");
//         Map<String, Object> body = Map.of(
//                 "model", groqModel,
//                 "messages", new Object[]{Map.of("role", "user", "content", prompt)},
//                 "temperature", 0.7
//         );

//         String response = client.post()
//                 .uri("https://api.groq.com/openai/v1/chat/completions")
//                 .header("Authorization", "Bearer " + groqKey)
//                 .bodyValue(body)
//                 .retrieve().bodyToMono(String.class).block();
//         try {
//             JsonNode root = mapper.readTree(response);
//             JsonNode text = root.at("/choices/0/message/content");
//             if (text.isMissingNode()) throw new IllegalStateException("Groq returned no text.");
//             return text.asText();
//         } catch (Exception e) {
//             throw new IllegalStateException("Could not read Groq response: " + e.getMessage(), e);
//         }
//     }

//     private boolean hasKey(String key) {
//         return key != null && !key.isBlank();
//     }
// }



















































package com.promptup.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class AiProviderService {

    private final WebClient client = WebClient.builder().build();
    private final ObjectMapper mapper = new ObjectMapper();

    @Value("${promptup.gemini.api-key}")
    private String geminiKey;

    @Value("${promptup.gemini.model}")
    private String geminiModel;

    @Value("${promptup.groq.api-key}")
    private String groqKey;

    @Value("${promptup.groq.model}")
    private String groqModel;

    @Value("${OPENAI_API_KEY:}")
    private String openaiKey;

    @Value("${OPENAI_MODEL:gpt-4.1-mini}")
    private String openaiModel;

    @Value("${ANTHROPIC_API_KEY:}")
    private String claudeKey;

    @Value("${CLAUDE_MODEL:claude-haiku-4-5-20251001}")
    private String claudeModel;

    @Value("${OPENROUTER_API_KEY:}")
    private String openrouterKey;

    @Value("${OPENROUTER_MODEL:openrouter/free}")
    private String openrouterModel;

    public Map<String, Object> configuredProviders() {

        Map<String, Object> providers = new LinkedHashMap<>();

        providers.put("gemini", Map.of(
                "name", "Google Gemini",
                "model", geminiModel,
                "configured", hasKey(geminiKey)
        ));

        providers.put("groq", Map.of(
                "name", "Groq",
                "model", groqModel,
                "configured", hasKey(groqKey)
        ));

        providers.put("openai", Map.of(
                "name", "ChatGPT",
                "model", openaiModel,
                "configured", hasKey(openaiKey)
        ));

        providers.put("claude", Map.of(
                "name", "Claude",
                "model", claudeModel,
                "configured", hasKey(claudeKey)
        ));

        providers.put("openrouter", Map.of(
                "name", "OpenRouter",
                "model", openrouterModel,
                "configured", hasKey(openrouterKey)
        ));

        return providers;
    }

    public String generate(String provider, String prompt) {

        return switch (provider.toLowerCase()) {
            case "gemini" -> callGemini(prompt);
            case "groq" -> callGroq(prompt);
            case "openai" -> callOpenAI(prompt);
            case "claude" -> callClaude(prompt);
            case "openrouter" -> callOpenRouter(prompt);
            default -> throw new IllegalArgumentException(
                    "Unsupported provider: " + provider
            );
        };
    }

    private String callGemini(String prompt) {

        if (!hasKey(geminiKey)) {
            throw new IllegalStateException(
                    "Gemini API key is not configured."
            );
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel + ":generateContent?key=" + geminiKey;

        Map<String, Object> body = Map.of(
                "contents", new Object[]{
                        Map.of("parts", new Object[]{
                                Map.of("text", prompt)
                        })
                }
        );

        String response = client.post()
                .uri(url)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = mapper.readTree(response);
            JsonNode text = root.at(
                    "/candidates/0/content/parts/0/text"
            );

            if (text.isMissingNode()) {
                throw new IllegalStateException(
                        "Gemini returned no text."
                );
            }

            return text.asText();

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Could not read Gemini response: " + e.getMessage(), e
            );
        }
    }

    private String callGroq(String prompt) {

        if (!hasKey(groqKey)) {
            throw new IllegalStateException(
                    "Groq API key is not configured."
            );
        }

        Map<String, Object> body = Map.of(
                "model", groqModel,
                "messages", new Object[]{
                        Map.of("role", "user", "content", prompt)
                },
                "temperature", 0.7
        );

        String response = client.post()
                .uri("https://api.groq.com/openai/v1/chat/completions")
                .header("Authorization", "Bearer " + groqKey)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = mapper.readTree(response);
            JsonNode text = root.at("/choices/0/message/content");

            if (text.isMissingNode()) {
                throw new IllegalStateException(
                        "Groq returned no text."
                );
            }

            return text.asText();

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Could not read Groq response: " + e.getMessage(), e
            );
        }
    }

    private String callOpenAI(String prompt) {

        if (!hasKey(openaiKey)) {
            throw new IllegalStateException(
                    "OpenAI API key is not configured."
            );
        }

        Map<String, Object> body = Map.of(
                "model", openaiModel,
                "messages", new Object[]{
                        Map.of("role", "user", "content", prompt)
                }
        );

        String response = client.post()
                .uri("https://api.openai.com/v1/chat/completions")
                .header("Authorization", "Bearer " + openaiKey)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = mapper.readTree(response);
            JsonNode text = root.at("/choices/0/message/content");

            if (text.isMissingNode() || text.isNull()) {
                throw new IllegalStateException(
                        "OpenAI returned no text."
                );
            }

            return text.asText();

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Could not read OpenAI response: " + e.getMessage(), e
            );
        }
    }

    private String callClaude(String prompt) {

        if (!hasKey(claudeKey)) {
            throw new IllegalStateException(
                    "Claude API key is not configured."
            );
        }

        Map<String, Object> body = Map.of(
                "model", claudeModel,
                "max_tokens", 2048,
                "messages", new Object[]{
                        Map.of("role", "user", "content", prompt)
                }
        );

        String response = client.post()
                .uri("https://api.anthropic.com/v1/messages")
                .header("x-api-key", claudeKey)
                .header("anthropic-version", "2023-06-01")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = mapper.readTree(response);
            JsonNode text = root.at("/content/0/text");

            if (text.isMissingNode()) {
                throw new IllegalStateException(
                        "Claude returned no text."
                );
            }

            return text.asText();

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Could not read Claude response: " + e.getMessage(), e
            );
        }
    }

    private String callOpenRouter(String prompt) {

        if (!hasKey(openrouterKey)) {
            throw new IllegalStateException(
                    "OpenRouter API key is not configured."
            );
        }

        Map<String, Object> body = Map.of(
                "model", openrouterModel,
                "messages", new Object[]{
                        Map.of("role", "user", "content", prompt)
                },
                "temperature", 0.7
        );

        String response = client.post()
                .uri("https://openrouter.ai/api/v1/chat/completions")
                .header("Authorization", "Bearer " + openrouterKey)
                .header("Content-Type", "application/json")
                .header("HTTP-Referer", "http://localhost:5173")
                .header("X-Title", "PromptUp")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = mapper.readTree(response);
            JsonNode text = root.at("/choices/0/message/content");

            if (text.isMissingNode() || text.isNull()) {
                throw new IllegalStateException(
                        "OpenRouter returned no text."
                );
            }

            return text.asText();

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Could not read OpenRouter response: " + e.getMessage(), e
            );
        }
    }

    private boolean hasKey(String key) {
        return key != null && !key.isBlank();
    }
}