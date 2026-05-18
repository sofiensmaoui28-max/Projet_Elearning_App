package com.elearning.controller;

import com.elearning.dto.response.ApiResponse;
import com.elearning.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    /** GET /api/users/me — profil de l'utilisateur connecté */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile(
            @AuthenticationPrincipal User currentUser) {
        Map<String, Object> profile = Map.of(
            "id",        currentUser.getId(),
            "username",  currentUser.getUsername(),
            "email",     currentUser.getEmail(),
            "firstName", currentUser.getFirstName(),
            "lastName",  currentUser.getLastName(),
            "role",      currentUser.getRole().name(),
            "avatarUrl", currentUser.getAvatarUrl() != null ? currentUser.getAvatarUrl() : ""
        );
        return ResponseEntity.ok(ApiResponse.ok("Profil récupéré", profile));
    }
}
