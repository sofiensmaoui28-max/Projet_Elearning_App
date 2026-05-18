package com.elearning.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ModuleResponse {
    private Integer id;
    private Integer courseId;
    private String  courseTitle;
    private String  title;
    private String  description;
    private String  contentUrl;
    private String  contentType;
    private Integer durationMinutes;
    private Integer orderIndex;
    private Boolean isFreePreview;
    private LocalDateTime createdAt;
}