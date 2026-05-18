package com.elearning.controller;

import com.elearning.dto.request.CourseRequest;
import com.elearning.dto.response.ApiResponse;
import com.elearning.dto.response.CourseResponse;
import com.elearning.model.User;
import com.elearning.service.impl.CourseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    /** GET /api/courses?page=0&size=10&sort=createdAt */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<CourseResponse>>> getCourses(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort) {
        return ResponseEntity.ok(
            ApiResponse.ok("Cours récupérés", courseService.getPublishedCourses(page, size, sort)));
    }

    /** GET /api/courses/search?q=spring */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<CourseResponse>>> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(
            ApiResponse.ok("Résultats", courseService.searchCourses(q, page, size)));
    }

    /** GET /api/courses/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CourseResponse>> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok("Cours trouvé", courseService.getCourseById(id)));
    }

    /** GET /api/courses/instructor/my — mes cours (instructeur connecté) */
    @GetMapping("/instructor/my")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CourseResponse>>> getMyCourses(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(
            ApiResponse.ok("Vos cours", courseService.getCoursesByInstructor(currentUser.getId())));
    }

    /** POST /api/courses */
    @PostMapping
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CourseResponse>> create(
            @Valid @RequestBody CourseRequest request,
            @AuthenticationPrincipal User currentUser) {
        CourseResponse created = courseService.createCourse(request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Cours créé", created));
    }

    /** PUT /api/courses/{id} */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CourseResponse>> update(
            @PathVariable Integer id,
            @Valid @RequestBody CourseRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(
            ApiResponse.ok("Cours mis à jour", courseService.updateCourse(id, request, currentUser.getId())));
    }

    /** DELETE /api/courses/{id} */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Integer id,
            @AuthenticationPrincipal User currentUser) {
        courseService.deleteCourse(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Cours supprimé", null));
    }
}
