package com.elearning.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ModuleRequest {

    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 200)
    private String title;

    private String description;

    private String contentUrl;

    private String contentType; // VIDEO | PDF | ARTICLE | QUIZ

    private Integer durationMinutes = 0;

    private Integer orderIndex = 1;

    private Boolean isFreePreview = false;
}