package com.elearning.repository;

import com.elearning.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {

    Optional<Enrollment> findByUserIdAndCourseId(Integer userId, Integer courseId);

    boolean existsByUserIdAndCourseId(Integer userId, Integer courseId);

    List<Enrollment> findByUserId(Integer userId);

    List<Enrollment> findByCourseId(Integer courseId);

    @Query("SELECT e FROM Enrollment e WHERE e.user.id = :userId AND e.status = 'ACTIVE'")
    List<Enrollment> findActiveByUserId(@Param("userId") Integer userId);
}
