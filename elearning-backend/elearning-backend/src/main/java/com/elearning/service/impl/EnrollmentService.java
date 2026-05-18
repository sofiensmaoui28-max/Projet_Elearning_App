package com.elearning.service.impl;

import com.elearning.dto.response.EnrollmentResponse;
import com.elearning.dto.response.ProgressResponse;
import com.elearning.exception.BadRequestException;
import com.elearning.exception.ResourceNotFoundException;
import com.elearning.model.*;
import com.elearning.model.Module;
import com.elearning.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository     courseRepository;
    private final UserRepository       userRepository;
    private final ModuleRepository     moduleRepository;
    private final ProgressRepository   progressRepository;

    // ---- S'inscrire à un cours ----
    public EnrollmentResponse enroll(Integer userId, Integer courseId) {
        if (enrollmentRepository.existsByUserIdAndCourseId(userId, courseId))
            throw new BadRequestException("Vous êtes déjà inscrit à ce cours");

        User   user   = findUser(userId);
        Course course = findCourse(courseId);

        if (!course.getIsPublished())
            throw new BadRequestException("Ce cours n'est pas encore disponible");

        Enrollment enrollment = Enrollment.builder()
                .user(user)
                .course(course)
                .status(Enrollment.Status.ACTIVE)
                .build();

        Enrollment saved = enrollmentRepository.save(enrollment);

        // Initialiser la progression pour chaque module
        List<Module> modules = moduleRepository.findByCourseIdOrderByOrderIndex(courseId);
        modules.forEach(module -> {
            Progress p = Progress.builder()
                    .enrollment(saved)
                    .module(module)
                    .isCompleted(false)
                    .watchTimeSec(0)
                    .build();
            progressRepository.save(p);
        });

        return toResponse(saved);
    }

    // ---- Se désinscrire ----
    public void unenroll(Integer userId, Integer courseId) {
        Enrollment enrollment = enrollmentRepository.findByUserIdAndCourseId(userId, courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription introuvable"));
        enrollment.setStatus(Enrollment.Status.CANCELLED);
        enrollmentRepository.save(enrollment);
    }

    // ---- Mes inscriptions ----
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getMyEnrollments(Integer userId) {
        return enrollmentRepository.findActiveByUserId(userId)
                .stream().map(this::toResponse).toList();
    }

    // ---- Vérifier si inscrit ----
    @Transactional(readOnly = true)
    public boolean isEnrolled(Integer userId, Integer courseId) {
        return enrollmentRepository.existsByUserIdAndCourseId(userId, courseId);
    }

    // ---- Progression d'un enrollment ----
    @Transactional(readOnly = true)
    public List<ProgressResponse> getProgress(Integer enrollmentId, Integer userId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription introuvable"));

        if (!enrollment.getUser().getId().equals(userId))
            throw new BadRequestException("Accès refusé");

        return progressRepository.findByEnrollmentId(enrollmentId)
                .stream().map(this::toProgressResponse).toList();
    }

    // ---- Marquer un module comme complété ----
    public ProgressResponse markModuleComplete(Integer enrollmentId, Integer moduleId, Integer userId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription introuvable"));

        if (!enrollment.getUser().getId().equals(userId))
            throw new BadRequestException("Accès refusé");

        Progress progress = progressRepository
                .findByEnrollmentIdAndModuleId(enrollmentId, moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Progression introuvable"));

        progress.setIsCompleted(true);
        progress.setCompletedAt(LocalDateTime.now());
        Progress saved = progressRepository.save(progress);

        // Vérifier si le cours est 100% complété
        checkCourseCompletion(enrollment);

        return toProgressResponse(saved);
    }

    // ---- Mettre à jour le watch time ----
    public ProgressResponse updateWatchTime(Integer enrollmentId, Integer moduleId,
                                            Integer userId, Integer seconds) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription introuvable"));

        if (!enrollment.getUser().getId().equals(userId))
            throw new BadRequestException("Accès refusé");

        Progress progress = progressRepository
                .findByEnrollmentIdAndModuleId(enrollmentId, moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Progression introuvable"));

        progress.setWatchTimeSec(seconds);
        return toProgressResponse(progressRepository.save(progress));
    }

    // ---- Étudiants d'un cours (pour instructeur) ----
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getEnrollmentsByCourse(Integer courseId, Integer instructorId) {
        Course course = findCourse(courseId);
        if (!course.getInstructor().getId().equals(instructorId))
            throw new BadRequestException("Accès refusé");

        return enrollmentRepository.findByCourseId(courseId)
                .stream().map(this::toResponse).toList();
    }

    // ---- Helpers ----

    private void checkCourseCompletion(Enrollment enrollment) {
        long total     = moduleRepository.countByCourseId(enrollment.getCourse().getId());
        long completed = progressRepository.countCompleted(enrollment.getId());
        if (total > 0 && completed >= total) {
            enrollment.setStatus(Enrollment.Status.COMPLETED);
            enrollment.setCompletedAt(LocalDateTime.now());
            enrollmentRepository.save(enrollment);
        }
    }

    private User findUser(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
    }

    private Course findCourse(Integer id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cours introuvable"));
    }

    public EnrollmentResponse toResponse(Enrollment e) {
        long total     = moduleRepository.countByCourseId(e.getCourse().getId());
        long completed = progressRepository.countCompleted(e.getId());
        double percent = total > 0 ? Math.round((completed * 100.0 / total) * 10) / 10.0 : 0.0;

        return EnrollmentResponse.builder()
                .id(e.getId())
                .userId(e.getUser().getId())
                .userFullName(e.getUser().getFirstName() + " " + e.getUser().getLastName())
                .courseId(e.getCourse().getId())
                .courseTitle(e.getCourse().getTitle())
                .courseThumbnail(e.getCourse().getThumbnailUrl())
                .instructorName(e.getCourse().getInstructor().getFirstName()
                        + " " + e.getCourse().getInstructor().getLastName())
                .enrolledAt(e.getEnrolledAt())
                .status(e.getStatus().name())
                .completedAt(e.getCompletedAt())
                .totalModules((int) total)
                .completedModules((int) completed)
                .progressPercent(percent)
                .build();
    }

    public ProgressResponse toProgressResponse(Progress p) {
        return ProgressResponse.builder()
                .id(p.getId())
                .enrollmentId(p.getEnrollment().getId())
                .moduleId(p.getModule().getId())
                .moduleTitle(p.getModule().getTitle())
                .contentType(p.getModule().getContentType().name())
                .orderIndex(p.getModule().getOrderIndex())
                .isCompleted(p.getIsCompleted())
                .completedAt(p.getCompletedAt())
                .watchTimeSec(p.getWatchTimeSec())
                .build();
    }
}