package com.elearning.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProgressResponse {
    private Integer id;
    private Integer enrollmentId;
    private Integer moduleId;
    private String  moduleTitle;
    private String  contentType;
    private Integer orderIndex;
    private Boolean isCompleted;
    private LocalDateTime completedAt;
    private Integer watchTimeSec;
}