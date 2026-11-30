package com.promptup.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "comparisons")
public class Comparison {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 5000)
    private String prompt;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String resultsJson;

    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getPrompt() { return prompt; }
    public void setPrompt(String prompt) { this.prompt = prompt; }
    public String getResultsJson() { return resultsJson; }
    public void setResultsJson(String resultsJson) { this.resultsJson = resultsJson; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
