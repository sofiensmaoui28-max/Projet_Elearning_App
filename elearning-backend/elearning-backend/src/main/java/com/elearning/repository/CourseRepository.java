package com.elearning.repository;

import com.elearning.model.Course;
import com.elearning.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Integer> {

    Page<Course> findByIsPublishedTrue(Pageable pageable);

    Page<Course> findByIsPublishedTrueAndCategoryId(Integer categoryId, Pageable pageable);

    List<Course> findByInstructor(User instructor);

    @Query("SELECT c FROM Course c WHERE c.isPublished = true " +
           "AND (LOWER(c.title) LIKE LOWER(CONCAT('%',:q,'%')) " +
           "OR LOWER(c.description) LIKE LOWER(CONCAT('%',:q,'%')))")
    Page<Course> search(@Param("q") String query, Pageable pageable);

    @Query("SELECT COUNT(e) FROM Enrollment e WHERE e.course.id = :courseId")
    long countEnrollments(@Param("courseId") Integer courseId);
}
