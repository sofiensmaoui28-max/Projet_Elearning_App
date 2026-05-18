package com.elearning.service.impl;

import com.elearning.dto.request.ModuleRequest;
import com.elearning.dto.response.ModuleResponse;
import com.elearning.exception.BadRequestException;
import com.elearning.exception.ResourceNotFoundException;
import com.elearning.model.Course;
import com.elearning.model.Module;
import com.elearning.repository.CourseRepository;
import com.elearning.repository.ModuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ModuleService {

    private final ModuleRepository moduleRepository;
    private final CourseRepository courseRepository;

    @Transactional(readOnly = true)
    public List<ModuleResponse> getModulesByCourse(Integer courseId) {
        return moduleRepository.findByCourseIdOrderByOrderIndex(courseId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ModuleResponse getModuleById(Integer moduleId) {
        return toResponse(findById(moduleId));
    }

    public ModuleResponse createModule(Integer courseId, ModuleRequest req, Integer requesterId) {
        Course course = findCourse(courseId);
        checkOwner(course, requesterId);

        Module module = Module.builder()
                .course(course)
                .title(req.getTitle())
                .description(req.getDescription())
                .contentUrl(req.getContentUrl())
                .contentType(parseContentType(req.getContentType()))
                .durationMinutes(req.getDurationMinutes() != null ? req.getDurationMinutes() : 0)
                .orderIndex(req.getOrderIndex()       != null ? req.getOrderIndex()       : 1)
                .isFreePreview(req.getIsFreePreview() != null ? req.getIsFreePreview()    : false)
                .build();

        ModuleResponse resp = toResponse(moduleRepository.save(module));
        updateCourseDuration(course);
        return resp;
    }

    public ModuleResponse updateModule(Integer moduleId, ModuleRequest req, Integer requesterId) {
        Module module = findById(moduleId);
        checkOwner(module.getCourse(), requesterId);

        if (req.getTitle()         != null) module.setTitle(req.getTitle());
        if (req.getDescription()   != null) module.setDescription(req.getDescription());
        if (req.getContentUrl()    != null) module.setContentUrl(req.getContentUrl());
        if (req.getContentType()   != null) module.setContentType(parseContentType(req.getContentType()));
        if (req.getDurationMinutes()!= null) module.setDurationMinutes(req.getDurationMinutes());
        if (req.getOrderIndex()    != null) module.setOrderIndex(req.getOrderIndex());
        if (req.getIsFreePreview() != null) module.setIsFreePreview(req.getIsFreePreview());

        ModuleResponse resp = toResponse(moduleRepository.save(module));
        updateCourseDuration(module.getCourse());
        return resp;
    }

    public void deleteModule(Integer moduleId, Integer requesterId) {
        Module module = findById(moduleId);
        checkOwner(module.getCourse(), requesterId);
        Course course = module.getCourse();
        moduleRepository.delete(module);
        updateCourseDuration(course);
    }

    // ---- Helpers ----

    private Module findById(Integer id) {
        return moduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Module introuvable : " + id));
    }

    private Course findCourse(Integer courseId) {
        return courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Cours introuvable : " + courseId));
    }

    private void checkOwner(Course course, Integer userId) {
        if (!course.getInstructor().getId().equals(userId))
            throw new BadRequestException("Vous n'êtes pas l'auteur de ce cours");
    }

    private void updateCourseDuration(Course course) {
        int total = moduleRepository.findByCourseIdOrderByOrderIndex(course.getId())
                .stream().mapToInt(m -> m.getDurationMinutes() != null ? m.getDurationMinutes() : 0).sum();
        course.setTotalDuration(total);
        courseRepository.save(course);
    }

    private Module.ContentType parseContentType(String ct) {
        try { return Module.ContentType.valueOf(ct.toUpperCase()); }
        catch (Exception e) { return Module.ContentType.VIDEO; }
    }

    public ModuleResponse toResponse(Module m) {
        return ModuleResponse.builder()
                .id(m.getId())
                .courseId(m.getCourse().getId())
                .courseTitle(m.getCourse().getTitle())
                .title(m.getTitle())
                .description(m.getDescription())
                .contentUrl(m.getContentUrl())
                .contentType(m.getContentType().name())
                .durationMinutes(m.getDurationMinutes())
                .orderIndex(m.getOrderIndex())
                .isFreePreview(m.getIsFreePreview())
                .createdAt(m.getCreatedAt())
                .build();
    }
}