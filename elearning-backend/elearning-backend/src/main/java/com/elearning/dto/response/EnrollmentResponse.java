package com.elearning.dto.response;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class EnrollmentResponse {
    private Integer id;
    private Integer userId;
    private String  userFullName;
    private Integer courseId;
    private String  courseTitle;
    private String  courseThumbnail;
    private String  instructorName;
    private LocalDateTime enrolledAt;
    private String  status;
    private LocalDateTime completedAt;
    private Integer totalModules;
    private Integer completedModules;
    private Double  progressPercent;
}