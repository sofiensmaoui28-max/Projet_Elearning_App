package com.elearning.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CourseRequest {

    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 200)
    private String title;

    private String description;

    private Integer categoryId;

    private String thumbnailUrl;

    @DecimalMin(value = "0.0")
    private BigDecimal price = BigDecimal.ZERO;

    private String level; // BEGINNER | INTERMEDIATE | ADVANCED

    private String language;

    private Boolean isPublished = false;
}
