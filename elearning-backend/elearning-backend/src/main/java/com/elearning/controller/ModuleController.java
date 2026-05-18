package com.elearning.controller;

import com.elearning.dto.request.ModuleRequest;
import com.elearning.dto.response.ApiResponse;
import com.elearning.dto.response.ModuleResponse;
import com.elearning.model.User;
import com.elearning.service.impl.ModuleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ModuleController {

    private final ModuleService moduleService;

    /**
     * GET /api/courses/{courseId}/modules
     * Public — liste des modules d'un cours
     */
    @GetMapping("/courses/{courseId}/modules")
    public ResponseEntity<ApiResponse<List<ModuleResponse>>> getByCourse(
            @PathVariable Integer courseId) {
        return ResponseEntity.ok(
                ApiResponse.ok("Modules récupérés",
                        moduleService.getModulesByCourse(courseId)));
    }

    /**
     * GET /api/modules/{id}
     */
    @GetMapping("/modules/{id}")
    public ResponseEntity<ApiResponse<ModuleResponse>> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(ApiResponse.ok("Module trouvé", moduleService.getModuleById(id)));
    }

    /**
     * POST /api/courses/{courseId}/modules
     * Instructeur/Admin seulement
     */
    @PostMapping("/courses/{courseId}/modules")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ModuleResponse>> create(
            @PathVariable Integer courseId,
            @Valid @RequestBody ModuleRequest request,
            @AuthenticationPrincipal User currentUser) {
        ModuleResponse created = moduleService.createModule(courseId, request, currentUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Module créé", created));
    }

    /**
     * PUT /api/modules/{id}
     */
    @PutMapping("/modules/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ModuleResponse>> update(
            @PathVariable Integer id,
            @Valid @RequestBody ModuleRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Module mis à jour",
                moduleService.updateModule(id, request, currentUser.getId())));
    }

    /**
     * DELETE /api/modules/{id}
     */
    @DeleteMapping("/modules/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Integer id,
            @AuthenticationPrincipal User currentUser) {
        moduleService.deleteModule(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Module supprimé", null));
    }
}