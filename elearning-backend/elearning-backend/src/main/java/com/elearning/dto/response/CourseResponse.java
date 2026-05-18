package com.elearning.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CourseResponse {
    private Integer id;
    private String title;
    private String description;
    private String instructorName;
    private String categoryName;
    private String thumbnailUrl;
    private BigDecimal price;
    private String level;
    private String language;
    private Boolean isPublished;
    private Integer totalDuration;
    private long totalModules;
    private long totalEnrollments;
    private LocalDateTime createdAt;
}
