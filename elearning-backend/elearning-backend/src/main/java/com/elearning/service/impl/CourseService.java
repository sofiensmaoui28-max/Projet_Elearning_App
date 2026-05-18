package com.elearning.service.impl;

import com.elearning.dto.request.CourseRequest;
import com.elearning.dto.response.CourseResponse;
import com.elearning.exception.BadRequestException;
import com.elearning.exception.ResourceNotFoundException;
import com.elearning.model.*;
import com.elearning.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final ModuleRepository moduleRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;

    // ---- Lecture (publique) ----

    @Transactional(readOnly = true)
    public Page<CourseResponse> getPublishedCourses(int page, int size, String sort) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sort).descending());
        return courseRepository.findByIsPublishedTrue(pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<CourseResponse> searchCourses(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return courseRepository.search(query, pageable).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Integer id) {
        Course course = findCourseById(id);
        return toResponse(course);
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getCoursesByInstructor(Integer instructorId) {
        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new ResourceNotFoundException("Instructeur introuvable"));
        return courseRepository.findByInstructor(instructor)
                .stream().map(this::toResponse).toList();
    }

    // ---- Écriture (instructeur / admin) ----

    public CourseResponse createCourse(CourseRequest req, Integer instructorId) {
        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new ResourceNotFoundException("Instructeur introuvable"));

        Course.Level level = parseLevelOrDefault(req.getLevel());

        Category category = null;
        if (req.getCategoryId() != null) {
            category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable"));
        }

        Course course = Course.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .instructor(instructor)
                .category(category)
                .thumbnailUrl(req.getThumbnailUrl())
                .price(req.getPrice())
                .level(level)
                .language(req.getLanguage() != null ? req.getLanguage() : "Français")
                .isPublished(Boolean.TRUE.equals(req.getIsPublished()))
                .build();

        return toResponse(courseRepository.save(course));
    }

    public CourseResponse updateCourse(Integer courseId, CourseRequest req, Integer requesterId) {
        Course course = findCourseById(courseId);

        if (!course.getInstructor().getId().equals(requesterId)) {
            throw new BadRequestException("Vous n'êtes pas l'auteur de ce cours");
        }

        if (req.getTitle()        != null) course.setTitle(req.getTitle());
        if (req.getDescription()  != null) course.setDescription(req.getDescription());
        if (req.getThumbnailUrl() != null) course.setThumbnailUrl(req.getThumbnailUrl());
        if (req.getPrice()        != null) course.setPrice(req.getPrice());
        if (req.getLevel()        != null) course.setLevel(parseLevelOrDefault(req.getLevel()));
        if (req.getLanguage()     != null) course.setLanguage(req.getLanguage());
        if (req.getIsPublished()  != null) course.setIsPublished(req.getIsPublished());

        if (req.getCategoryId() != null) {
            Category cat = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable"));
            course.setCategory(cat);
        }

        return toResponse(courseRepository.save(course));
    }

    public void deleteCourse(Integer courseId, Integer requesterId) {
        Course course = findCourseById(courseId);
        if (!course.getInstructor().getId().equals(requesterId)) {
            throw new BadRequestException("Vous n'êtes pas l'auteur de ce cours");
        }
        courseRepository.delete(course);
    }

    // ---- Helpers ----

    private Course findCourseById(Integer id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cours introuvable avec l'id : " + id));
    }

    private Course.Level parseLevelOrDefault(String level) {
        try { return Course.Level.valueOf(level.toUpperCase()); }
        catch (Exception e) { return Course.Level.BEGINNER; }
    }

    public CourseResponse toResponse(Course c) {
        return CourseResponse.builder()
                .id(c.getId())
                .title(c.getTitle())
                .description(c.getDescription())
                .instructorName(c.getInstructor().getFirstName() + " " + c.getInstructor().getLastName())
                .categoryName(c.getCategory() != null ? c.getCategory().getName() : null)
                .thumbnailUrl(c.getThumbnailUrl())
                .price(c.getPrice())
                .level(c.getLevel().name())
                .language(c.getLanguage())
                .isPublished(c.getIsPublished())
                .totalDuration(c.getTotalDuration())
                .totalModules(moduleRepository.countByCourseId(c.getId()))
                .totalEnrollments(courseRepository.countEnrollments(c.getId()))
                .createdAt(c.getCreatedAt())
                .build();
    }
}
