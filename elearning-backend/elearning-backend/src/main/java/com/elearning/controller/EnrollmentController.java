package com.elearning.controller;

import com.elearning.dto.response.ApiResponse;
import com.elearning.dto.response.EnrollmentResponse;
import com.elearning.dto.response.ProgressResponse;
import com.elearning.model.User;
import com.elearning.service.impl.EnrollmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    /**
     * POST /api/enrollments/{courseId}
     * S'inscrire à un cours
     */
    @PostMapping("/{courseId}")
    public ResponseEntity<ApiResponse<EnrollmentResponse>> enroll(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal User currentUser) {
        EnrollmentResponse resp = enrollmentService.enroll(currentUser.getId(), courseId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Inscription réussie !", resp));
    }

    /**
     * DELETE /api/enrollments/{courseId}
     * Se désinscrire
     */
    @DeleteMapping("/{courseId}")
    public ResponseEntity<ApiResponse<Void>> unenroll(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal User currentUser) {
        enrollmentService.unenroll(currentUser.getId(), courseId);
        return ResponseEntity.ok(ApiResponse.ok("Désinscription effectuée", null));
    }

    /**
     * GET /api/enrollments/my
     * Mes inscriptions (étudiant connecté)
     */
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> getMyEnrollments(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Mes inscriptions",
                enrollmentService.getMyEnrollments(currentUser.getId())));
    }

    /**
     * GET /api/enrollments/check/{courseId}
     * Vérifier si l'utilisateur est inscrit
     */
    @GetMapping("/check/{courseId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkEnrollment(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal User currentUser) {
        boolean enrolled = enrollmentService.isEnrolled(currentUser.getId(), courseId);
        return ResponseEntity.ok(ApiResponse.ok("Statut vérifié",
                Map.of("enrolled", enrolled, "courseId", courseId)));
    }

    /**
     * GET /api/enrollments/{enrollmentId}/progress
     * Progression détaillée par module
     */
    @GetMapping("/{enrollmentId}/progress")
    public ResponseEntity<ApiResponse<List<ProgressResponse>>> getProgress(
            @PathVariable Integer enrollmentId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Progression récupérée",
                enrollmentService.getProgress(enrollmentId, currentUser.getId())));
    }

    /**
     * PATCH /api/enrollments/{enrollmentId}/progress/{moduleId}/complete
     * Marquer un module comme complété
     */
    @PatchMapping("/{enrollmentId}/progress/{moduleId}/complete")
    public ResponseEntity<ApiResponse<ProgressResponse>> markComplete(
            @PathVariable Integer enrollmentId,
            @PathVariable Integer moduleId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Module complété !",
                enrollmentService.markModuleComplete(enrollmentId, moduleId, currentUser.getId())));
    }

    /**
     * PATCH /api/enrollments/{enrollmentId}/progress/{moduleId}/watch-time
     * Mettre à jour le temps de visionnage
     */
    @PatchMapping("/{enrollmentId}/progress/{moduleId}/watch-time")
    public ResponseEntity<ApiResponse<ProgressResponse>> updateWatchTime(
            @PathVariable Integer enrollmentId,
            @PathVariable Integer moduleId,
            @RequestBody Map<String, Integer> body,
            @AuthenticationPrincipal User currentUser) {
        Integer seconds = body.getOrDefault("seconds", 0);
        return ResponseEntity.ok(ApiResponse.ok("Temps mis à jour",
                enrollmentService.updateWatchTime(enrollmentId, moduleId,
                        currentUser.getId(), seconds)));
    }

    /**
     * GET /api/enrollments/course/{courseId}/students
     * Étudiants d'un cours (instructeur seulement)
     */
    @GetMapping("/course/{courseId}/students")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> getCourseStudents(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Étudiants du cours",
                enrollmentService.getEnrollmentsByCourse(courseId, currentUser.getId())));
    }
}