package com.promptup.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CompareRequest(
        @NotBlank @Size(max = 5000) String prompt,
        @NotEmpty List<String> providers
) {}
