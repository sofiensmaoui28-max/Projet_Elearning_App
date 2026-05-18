package com.elearning.controller;

import com.elearning.dto.response.ApiResponse;
import com.elearning.model.Category;
import com.elearning.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;

    /** GET /api/categories — toutes les catégories (public) */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Category>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Catégories", categoryRepository.findAll()));
    }
}